"""Tes pembatas pemakaian. Jalankan dari folder utama repo:  python -m pytest tests -q"""
import json
import os

import pytest

os.environ.setdefault("NEBIUS_API_KEY", "test-key")  # klien LLM tidak benar-benar dipanggil

from fastapi.testclient import TestClient  # noqa: E402

from app import baseline as B  # noqa: E402
from app import db  # noqa: E402
from app import navigator as N  # noqa: E402
from app.main import app  # noqa: E402
from app.ratelimit import HOUR, DAY, RateLimiter, client_ip, limiter  # noqa: E402

client = TestClient(app)


@pytest.fixture(autouse=True)
def _clean(monkeypatch):
    for k in ("RL_STUDENT_PER_HOUR", "RL_STUDENT_PER_DAY", "RL_IP_PER_HOUR", "RL_GLOBAL_PER_DAY",
              "TRUSTED_PROXY_HOPS"):
        monkeypatch.delenv(k, raising=False)
    monkeypatch.setenv("RL_GUEST_FACTOR", "1")
    _jar.clear()
    limiter.reset()
    yield
    limiter.reset()


_jar = {}


def _as(name):
    """Masuk sebagai tamu bernama `name` (satu sesi per nama); mengembalikan student_id asli."""
    client.cookies.clear()
    if name not in _jar:
        sid = client.get("/api/me").json()["student_id"]
        _jar[name] = (sid, client.cookies.get("mm_session"))
    sid, tok = _jar[name]
    client.cookies.clear()
    client.cookies.set("mm_session", tok)
    return sid


class _Req:  # tiruan sederhana dari Request
    def __init__(self, xff=None, peer="10.0.0.1"):
        self.headers = {"x-forwarded-for": xff} if xff is not None else {}
        self.client = type("C", (), {"host": peer})()


# ---------- IP klien ----------
def test_ip_dari_kanan_bukan_kiri():
    assert client_ip(_Req("6.6.6.6, 1.2.3.4")) == "1.2.3.4"  # kiri = palsu, kanan = dari proxy


def test_ip_dua_proxy(monkeypatch):
    monkeypatch.setenv("TRUSTED_PROXY_HOPS", "2")
    assert client_ip(_Req("6.6.6.6, 1.2.3.4, 172.16.0.9")) == "1.2.3.4"


def test_ip_tanpa_header_atau_header_kurang(monkeypatch):
    assert client_ip(_Req(None, "10.0.0.7")) == "10.0.0.7"
    monkeypatch.setenv("TRUSTED_PROXY_HOPS", "3")
    assert client_ip(_Req("1.1.1.1", "10.0.0.7")) == "10.0.0.7"


# ---------- Aturan pembatas ----------
def test_batas_per_siswa_per_jam(monkeypatch):
    monkeypatch.setenv("RL_STUDENT_PER_HOUR", "3")
    rl = RateLimiter()
    for _ in range(3):
        assert rl.check("ip1", "s1", 1, now=1000)[0]
    ok, reason, wait = rl.check("ip1", "s1", 1, now=1001)
    assert (ok, reason) == (False, "student_hour") and 0 < wait <= HOUR
    assert rl.check("ip1", "s2", 1, now=1001)[0]  # siswa lain tidak terpengaruh
    assert rl.check("ip1", "s1", 1, now=1000 + HOUR + 1)[0]  # setelah 1 jam boleh lagi


def test_batas_per_siswa_per_hari(monkeypatch):
    monkeypatch.setenv("RL_STUDENT_PER_HOUR", "100")
    monkeypatch.setenv("RL_STUDENT_PER_DAY", "4")
    rl = RateLimiter()
    for i in range(4):
        assert rl.check("ip1", "s1", 1, now=1000 + i * 4000)[0]  # tersebar, tiap kali < 1 jam penuh
    ok, reason, _ = rl.check("ip1", "s1", 1, now=1000 + 4 * 4000)
    assert (ok, reason) == (False, "student_day")
    assert rl.check("ip1", "s1", 1, now=1000 + DAY + 10)[0]


def test_batas_per_ip_walau_ganti_siswa(monkeypatch):
    monkeypatch.setenv("RL_IP_PER_HOUR", "3")
    rl = RateLimiter()
    for i in range(3):
        assert rl.check("ipA", f"akun-baru-{i}", 1, now=500)[0]
    ok, reason, _ = rl.check("ipA", "akun-baru-99", 1, now=501)
    assert (ok, reason) == (False, "ip")  # ganti akun tidak mengatur ulang kuota IP
    assert rl.check("ipB", "x", 1, now=501)[0]


def test_bobot_navigator(monkeypatch):
    monkeypatch.setenv("RL_STUDENT_PER_HOUR", "20")
    rl = RateLimiter()
    for _ in range(6):
        assert rl.check("ip", "s", 3, now=10)[0]  # 18 poin
    assert rl.check("ip", "s", 3, now=11)[1] == "student_hour"  # 21 > 20


def test_plafon_global(monkeypatch):
    monkeypatch.setenv("RL_GLOBAL_PER_DAY", "3")
    rl = RateLimiter()
    for i in range(3):
        assert rl.check(f"ip{i}", f"s{i}", 1, now=100)[0]
    assert rl.check("ipX", "sX", 1, now=101)[1] == "global"


def test_satu_pelaku_tidak_bisa_menghabiskan_plafon_global(monkeypatch):
    monkeypatch.setenv("RL_GLOBAL_PER_DAY", "10")
    monkeypatch.setenv("RL_STUDENT_PER_HOUR", "2")
    rl = RateLimiter()
    results = [rl.check("ipJahat", "jahat", 1, now=50)[0] for _ in range(100)]
    assert sum(results) == 2  # hanya 2 yang lolos, sisanya ditolak sebelum menyentuh plafon global
    assert rl.check("ipBaik", "baik", 1, now=51)[0]  # user lain tetap bisa


def test_pembersihan_kunci_kosong(monkeypatch):
    rl = RateLimiter()
    for i in range(50):
        rl.check(f"ip{i}", f"s{i}", 1, now=0)
    cur = B.conn.cursor()
    cur.execute("SELECT COUNT(*) FROM rate_counters")
    assert cur.fetchone()[0] == 50 * 3 + 1
    rl._cleanup(now=3 * DAY)
    cur.execute("SELECT COUNT(*) FROM rate_counters")
    assert cur.fetchone()[0] == 0


# ---------- Lewat endpoint sungguhan ----------
def _post_tutor(student, xff=None):
    h = {"X-Forwarded-For": xff} if xff else {}
    sid = _as(student)
    return client.post("/api/tutor", json={"message": "hi", "student_id": sid}, headers=h)


def test_endpoint_tutor_dibatasi_dan_bentuk_jawaban_kompatibel(monkeypatch):
    monkeypatch.setattr(B, "_tutor_call", lambda *a, **k: "jawaban")
    monkeypatch.setenv("RL_STUDENT_PER_HOUR", "2")
    assert _post_tutor("s1").json()["reply"] == "jawaban"
    assert _post_tutor("s1").json()["reply"] == "jawaban"
    r = _post_tutor("s1")
    body = r.json()
    assert r.status_code == 200  # sengaja 200 agar frontend menampilkan pesannya
    assert body["error"] == "rate_limited" and body["reason"] == "student_hour"
    assert body["trace"] == [] and body["actions"] == [] and body["lesson"] == ""
    assert "minute" in body["reply"] and int(r.headers["Retry-After"]) > 0
    assert _post_tutor("s2").json()["reply"] == "jawaban"


def test_endpoint_xff_palsu_tidak_melewati_batas_ip(monkeypatch):
    monkeypatch.setattr(B, "_tutor_call", lambda *a, **k: "jawaban")
    monkeypatch.setenv("RL_IP_PER_HOUR", "2")
    for i in range(2):
        assert _post_tutor(f"s{i}", xff=f"{i}.{i}.{i}.{i}, 9.9.9.9").json()["reply"] == "jawaban"
    body = _post_tutor("s99", xff="5.5.5.5, 9.9.9.9").json()  # kiri diganti-ganti, kanan tetap
    assert body["error"] == "rate_limited" and body["reason"] == "ip"


def test_endpoint_navigator_send_pakai_bobot(monkeypatch):
    monkeypatch.setattr(N, "_run", lambda sid, msg, hist: ("halo", [], [], "m"))
    monkeypatch.setenv("RL_STUDENT_PER_HOUR", "5")
    me = _as("navtest")
    cid = client.post("/api/nav/new", json={"student_id": me}).json()["chat_id"]
    ok = client.post("/api/navigator/send", json={"student_id": me, "chat_id": cid, "message": "a"}).json()
    assert ok["reply"] == "halo"
    blocked = client.post("/api/navigator/send", json={"student_id": me, "chat_id": cid, "message": "b"}).json()
    assert blocked["error"] == "rate_limited"  # 3 + 3 > 5
    client.post("/api/nav/delete", json={"student_id": me, "chat_id": cid})


def test_endpoint_navigator_chat_dibatasi(monkeypatch):
    monkeypatch.setattr(N, "_run", lambda sid, msg, hist: ("halo", [], [], "m"))
    monkeypatch.setenv("RL_STUDENT_PER_HOUR", "3")
    body = {"student_id": _as("nav2"), "message": "hi", "history": []}
    assert client.post("/api/navigator/chat", json=body).json()["reply"] == "halo"
    assert client.post("/api/navigator/chat", json=body).json()["error"] == "rate_limited"


def test_endpoint_lesson_hanya_dibatasi_saat_perlu_membuat(monkeypatch, tmp_path):
    monkeypatch.setattr(B, "_SEED", {})  # tanpa pelajaran bawaan
    monkeypatch.setattr(B, "_AUTHORED", {})
    cur = B.conn.cursor()
    cur.execute("DELETE FROM lessons")
    B.conn.commit()
    monkeypatch.setattr(B, "_make_lesson", lambda concept, info: "pelajaran " * 20)
    monkeypatch.setenv("RL_IP_PER_HOUR", "1")
    concepts = list(B._concepts().keys())
    assert len(concepts) >= 2
    client.cookies.clear()
    assert client.get(f"/api/lesson/{concepts[0]}").json()["lesson"]  # dibuat: memakai 1 poin
    assert client.get(f"/api/lesson/{concepts[0]}").json()["lesson"]  # sudah tersimpan: gratis, tanpa batas
    blocked = client.get(f"/api/lesson/{concepts[1]}").json()  # perlu dibuat lagi: kena batas
    assert blocked["error"] == "rate_limited" and blocked["lesson"] == ""


def test_whoami_tidak_terbuka_secara_default():
    assert client.get("/api/_whoami").status_code == 404


# ---------- Penyimpanan di database ----------
def test_hitungan_dibagi_antar_instance_dan_penolakan_tidak_memakan_kuota(monkeypatch):
    monkeypatch.setenv("RL_STUDENT_PER_HOUR", "3")
    a, b = RateLimiter(), RateLimiter()  # dua "server" berbeda, satu database
    assert a.check("ip", "s", 2, now=10)[0]
    assert not b.check("ip", "s", 2, now=11)[0]  # 2+2 > 3 ditolak
    assert not b.check("ip", "s", 2, now=12)[0]
    assert b.check("ip", "s", 1, now=13)[0]  # penolakan tadi tidak mengurangi sisa 1 poin
    cur = B.conn.cursor()
    cur.execute("SELECT n FROM rate_counters WHERE bucket LIKE 'g:%'")
    assert cur.fetchone()[0] == 3  # global ikut dikembalikan


def test_banyak_thread_bersamaan_tidak_melewati_batas(monkeypatch):
    from concurrent.futures import ThreadPoolExecutor
    monkeypatch.setenv("RL_STUDENT_PER_HOUR", "7")
    rl = RateLimiter()
    def one(_):
        with db.scope():
            return rl.check("ip", "s", 1, now=5)[0]

    with ThreadPoolExecutor(8) as ex:
        res = list(ex.map(one, range(40)))
    assert sum(res) == 7


def test_tutor_memisahkan_followup_dan_menyebut_model(monkeypatch):
    def fake(c, m, msgs, used=None, **k):
        if used is not None:
            used.append("deepseek-ai/DeepSeek-V4-Pro")
        return "Isi jawaban\n>> Contoh lain?\n>> Kenapa begitu?"
    monkeypatch.setattr(B, "_tutor_call", fake)
    r = _post_tutor("s9").json()
    assert r["reply"] == "Isi jawaban"
    assert r["followups"] == ["Contoh lain?", "Kenapa begitu?"]
    assert "DeepSeek" in r["model"]


def test_history_delete_hanya_milik_sendiri():
    sid = _as("hd1")
    other = _as("hd2")
    cur = B.conn.cursor()
    for s_, o in (("h-a", sid), ("h-b", sid), ("h-c", other)):
        cur.execute("INSERT INTO baseline_sessions (session_id, student_id, plan) VALUES (?,?,?)", (s_, o, "{}"))
    B.conn.commit()
    _as("hd1")
    r = client.post("/api/history/delete", json={"student_id": sid, "session_ids": ["h-a", "h-c"]})
    assert r.status_code == 200 and r.json()["deleted"] == 1
    cur.execute("SELECT session_id FROM baseline_sessions WHERE session_id LIKE 'h-%' ORDER BY session_id")
    assert [x[0] for x in cur.fetchall()] == ["h-b", "h-c"]
    r = client.post("/api/history/delete", json={"student_id": other})
    assert r.status_code in (401, 403, 404)
    assert client.post("/api/history/delete", json={"student_id": sid, "all": True}).json()["deleted"] == 1
