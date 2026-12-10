"""Tes putaran 2 (auth + D1) tanpa runtime Cloudflare.  Jalankan dari folder cloudflare-spike:
    python -m pytest tests -q
D1 ditiru dengan sqlite3 di memori, dengan bentuk antarmuka yang sama dengan yang dipakai kode:
prepare(sql).bind(...).run() / .first(), semuanya async, hasil dibaca lewat atribut."""
import os
import sqlite3
import sys
import types
from types import SimpleNamespace

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "src"))

if "workers" not in sys.modules:  # modul khusus Cloudflare, ditiru
    fake = types.ModuleType("workers")
    fake.asgi = types.SimpleNamespace(entrypoint=lambda app: app)
    sys.modules["workers"] = fake

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

import main  # noqa: E402
import spike_auth as A  # noqa: E402
import spike_db  # noqa: E402
import token_data as T  # noqa: E402

SECRET = main.SESSION_SECRET


# ---------- D1 tiruan ----------
class FakeStmt:
    def __init__(self, conn, sql):
        self.conn, self.sql, self.args = conn, sql, ()

    def bind(self, *args):
        for a in args:
            assert isinstance(a, (int, str, float)) or a is None  # hanya tipe yang bisa dikirim ke D1
        self.args = args
        return self

    async def run(self):
        cur = self.conn.execute(self.sql, self.args)
        self.conn.commit()
        return SimpleNamespace(results=[SimpleNamespace(**dict(r)) for r in cur.fetchall()], success=True)

    async def first(self):
        row = self.conn.execute(self.sql, self.args).fetchone()
        return SimpleNamespace(**dict(row)) if row else None


class FakeD1:
    def __init__(self):
        self.conn = sqlite3.connect(":memory:", check_same_thread=False)
        self.conn.row_factory = sqlite3.Row

    def prepare(self, sql):
        return FakeStmt(self.conn, sql)


class InjectEnv:
    """ASGI pembungkus: menaruh env (berisi DB) di scope, seperti yang dilakukan Cloudflare."""
    def __init__(self, app, env):
        self.app, self.env = app, env

    async def __call__(self, scope, receive, send):
        scope["env"] = self.env
        await self.app(scope, receive, send)


@pytest.fixture()
def client():
    spike_db._ready = False
    return TestClient(InjectEnv(main.app, SimpleNamespace(DB=FakeD1())))


def _login(c):
    r = c.post("/api/spike/login")
    assert r.status_code == 200
    return {"Authorization": "Bearer " + r.json()["token"]}


# ---------- Token sesi (HS256) ----------
def test_hs256_bolak_balik():
    tok = A.hs256_sign({"sub": "u1", "exp": 2_000_000_000}, SECRET)
    assert A.hs256_verify(tok, SECRET, now=1_000_000_000)["sub"] == "u1"


def test_hs256_ditolak_jika_dirusak():
    tok = A.hs256_sign({"sub": "u1", "exp": 2_000_000_000}, SECRET)
    head, body, sig = tok.split(".")
    palsu = A.b64u_encode(b'{"sub":"admin","exp":2000000000}')
    assert A.hs256_verify(f"{head}.{palsu}.{sig}", SECRET, now=1) is None   # isi diganti
    assert A.hs256_verify(tok, b"rahasia-lain", now=1) is None               # rahasia salah
    assert A.hs256_verify(tok, SECRET, now=2_000_000_001) is None            # kedaluwarsa
    assert A.hs256_verify("bukan-token", SECRET) is None


def test_hs256_menolak_alg_none():
    head = A.b64u_encode(b'{"alg":"none","typ":"JWT"}')
    body = A.b64u_encode(b'{"sub":"admin","exp":2000000000}')
    assert A.hs256_verify(f"{head}.{body}.", SECRET, now=1) is None


# ---------- ID token (RS256 ala Google) ----------
def test_rs256_token_uji_valid():
    claims = A.rs256_verify_jwt(T.ID_TOKEN, T.N, T.E, now=1_800_000_000)
    assert claims and claims["sub"] == "spike-user-1"


def test_rs256_ditolak_jika_dirusak():
    head, body, sig = T.ID_TOKEN.split(".")
    isi_palsu = A.b64u_encode(b'{"sub":"admin","exp":4102444800}')
    assert A.rs256_verify_jwt(f"{head}.{isi_palsu}.{sig}", T.N, T.E) is None          # isi diganti
    sig_rusak = A.b64u_encode(bytes([A.b64u_decode(sig)[0] ^ 1]) + A.b64u_decode(sig)[1:])
    assert A.rs256_verify_jwt(f"{head}.{body}.{sig_rusak}", T.N, T.E) is None          # tanda tangan rusak
    assert A.rs256_verify_jwt(T.ID_TOKEN, T.N + 2, T.E) is None                        # kunci publik lain
    assert A.rs256_verify_jwt(T.ID_TOKEN, T.N, T.E, now=4_200_000_000) is None         # kedaluwarsa
    hs_head = A.b64u_encode(b'{"alg":"HS256","typ":"JWT"}')
    assert A.rs256_verify_jwt(f"{hs_head}.{body}.{sig}", T.N, T.E) is None             # alg salah


# ---------- Endpoint ----------
def test_login_lalu_auth(client):
    h = _login(client)
    assert client.get("/api/spike/auth", headers=h).json() == {"uid": "spike-user-1"}


def test_tanpa_token_ditolak(client):
    assert client.get("/api/spike/auth").status_code == 401
    assert client.get("/api/spike/db", headers={"Authorization": "Bearer palsu"}).status_code == 401
    assert client.post("/api/spike/real").status_code == 401


def test_db_menambah_dan_menghitung(client):
    h = _login(client)
    a = client.get("/api/spike/db", headers=h).json()
    b = client.get("/api/spike/db", headers=h).json()
    assert (a["attempts"], b["attempts"]) == (1, 2)
    assert b["correct"] == 2


def test_real_membaca_riwayat_lalu_menyimpan(client):
    h = _login(client)
    r1 = client.post("/api/spike/real", headers=h).json()
    r2 = client.post("/api/spike/real", headers=h).json()
    assert (r1["history"], r2["history"]) == (0, 1)
    assert r1["questions"] == 10


def test_error_d1_terlihat_jelas():
    spike_db._ready = False
    c = TestClient(InjectEnv(main.app, SimpleNamespace()), raise_server_exceptions=False)  # env tanpa DB
    h = _login(c)
    r = c.get("/api/spike/db", headers=h)
    assert r.status_code == 500 and r.json()["error"] == "AttributeError"
