"""Tes login: sesi tamu, akun Google, pemindahan data, dan pemeriksaan pemilik data."""
import time

import jwt
import pytest
from cryptography.hazmat.primitives.asymmetric import rsa
from fastapi.testclient import TestClient

from app import auth, baseline as B
from app.main import app
from app.ratelimit import limiter

CID = "test-client.apps.googleusercontent.com"
KEY = rsa.generate_private_key(public_exponent=65537, key_size=2048)


@pytest.fixture(autouse=True)
def _env(monkeypatch):
    monkeypatch.setenv("GOOGLE_CLIENT_ID", CID)
    monkeypatch.setattr(auth, "_signing_key", lambda token: KEY.public_key())
    monkeypatch.delenv("RL_GUEST_FACTOR", raising=False)
    limiter.reset()
    B.conn.cursor().execute("DELETE FROM llm_usage")
    B.conn.cursor().execute("DELETE FROM rate_windows")
    B.conn.commit()


def idtoken(sub="g-1", email="a@b.com", **over):
    c = {"iss": "https://accounts.google.com", "aud": CID, "sub": sub, "email": email,
         "email_verified": True, "name": "Ana B", "iat": int(time.time()), "exp": int(time.time()) + 600}
    c.update(over)
    return jwt.encode({k: v for k, v in c.items() if v is not None}, KEY, algorithm="RS256")


def fresh():
    return TestClient(app)


def practice(c, sid):
    st = c.post("/api/practice/start", json={"student_id": sid, "concept": "Aljabar Dasar"}).json()
    from tests.test_db_flows import answer_all
    c.post("/api/practice/submit", json={"session_id": st["session_id"], "answers": answer_all(st["questions"])})


def test_me_membuat_tamu_dan_cookie_aman():
    c = fresh()
    r = c.get("/api/me")
    sid = r.json()["student_id"]
    assert sid.startswith("g_") and r.json()["logged_in"] is False and r.json()["google_client_id"] == CID
    sc = r.headers["set-cookie"].lower()
    assert "httponly" in sc and "samesite=lax" in sc and "secure" not in sc
    assert c.get("/api/me").json()["student_id"] == sid  # sama
    assert "secure" in fresh().get("/api/me", headers={"x-forwarded-proto": "https"}).headers["set-cookie"].lower()


def test_tidak_bisa_memakai_student_id_orang_lain():
    a, b = fresh(), fresh()
    sa, sb = a.get("/api/me").json()["student_id"], b.get("/api/me").json()["student_id"]
    practice(a, sa)
    assert a.get(f"/api/mastery/{sa}").json()["mastery"]
    assert b.get(f"/api/mastery/{sa}").status_code == 403  # path
    assert b.get(f"/api/history/{sa}").status_code == 403
    assert b.get(f"/api/nav/chat/x?student_id={sa}").status_code == 403  # query
    assert b.post("/api/profile/reset", json={"student_id": sa}).status_code == 403  # body
    assert b.post("/api/tutor", json={"message": "x", "student_id": sa}).status_code == 403
    assert fresh().get(f"/api/mastery/{sa}").status_code == 401  # tanpa cookie
    assert a.get(f"/api/mastery/{sa}").json()["mastery"]  # data korban utuh
    assert b.get(f"/api/mastery/{sb}").status_code == 200


def test_cookie_dipalsukan_ditolak():
    c = fresh()
    sid = c.get("/api/me").json()["student_id"]
    tok = c.cookies.get("mm_session")
    body, mac = tok.split(".")
    forged = auth.sign({"s": "g_victim", "exp": int(time.time()) + 100}).split(".")[0] + "." + mac
    c.cookies.clear()
    c.cookies.set("mm_session", forged)
    assert c.get("/api/mastery/g_victim").status_code == 401
    c.cookies.clear()
    c.cookies.set("mm_session", auth.sign({"s": sid, "exp": int(time.time()) - 5}))  # kedaluwarsa
    assert c.get(f"/api/mastery/{sid}").status_code == 401


def test_submit_sesi_orang_lain_ditolak():
    a, b = fresh(), fresh()
    sa = a.get("/api/me").json()["student_id"]
    b.get("/api/me")
    st = a.post("/api/practice/start", json={"student_id": sa, "concept": "Faktorisasi"}).json()
    assert b.post("/api/practice/submit", json={"session_id": st["session_id"], "answers": {}}).status_code == 404
    assert b.get(f"/api/history/session/{st['session_id']}").status_code in (404,)
    assert a.post("/api/practice/submit", json={"session_id": st["session_id"], "answers": {}}).status_code == 200


def test_origin_asing_ditolak():
    c = fresh()
    sid = c.get("/api/me").json()["student_id"]
    r = c.post("/api/goal", json={"student_id": sid, "goal_type": "find_gaps"}, headers={"Origin": "https://evil.example"})
    assert r.status_code == 403
    r = c.post("/api/goal", json={"student_id": sid, "goal_type": "find_gaps"}, headers={"Origin": "http://testserver"})
    assert r.status_code == 200


def test_login_memindahkan_data_tamu_ke_akun():
    c = fresh()
    g = c.get("/api/me").json()["student_id"]
    practice(c, g)
    before = c.get(f"/api/mastery/{g}").json()["mastery"]
    me = c.post("/api/auth/google", json={"credential": idtoken(sub="sub-A", email="ana@x.com")}).json()
    assert me["logged_in"] and me["student_id"].startswith("u_") and me["email"] == "ana@x.com"
    assert c.get(f"/api/mastery/{me['student_id']}").json()["mastery"] == before
    assert fresh().get("/api/me")  # tamu lama sudah kosong:
    cur = B.conn.cursor()
    cur.execute("SELECT COUNT(*) FROM mastery_records WHERE student_id=?", (g,))
    assert cur.fetchone()[0] == 0
    cur.execute("SELECT COUNT(*) FROM baseline_sessions WHERE student_id IN (?,?)", (g, g + "~p"))
    assert cur.fetchone()[0] == 0
    assert c.get("/api/me").json()["student_id"] == me["student_id"]  # cookie ikut berganti


def test_login_di_perangkat_lain_data_akun_menang_dan_tamu_dibuang():
    a = fresh()
    ga = a.get("/api/me").json()["student_id"]
    practice(a, ga)
    acc = a.post("/api/auth/google", json={"credential": idtoken(sub="sub-B")}).json()["student_id"]
    saved = a.get(f"/api/mastery/{acc}").json()["mastery"]
    n_hist = len(a.get(f"/api/history/{acc}").json())
    b = fresh()  # perangkat kedua, tamu dengan data sendiri
    gb = b.get("/api/me").json()["student_id"]
    st = b.post("/api/practice/start", json={"student_id": gb, "concept": "Faktorisasi"}).json()
    assert st["questions"]
    again = b.post("/api/auth/google", json={"credential": idtoken(sub="sub-B")}).json()["student_id"]
    assert again == acc
    assert b.get(f"/api/mastery/{acc}").json()["mastery"] == saved
    assert len(b.get(f"/api/history/{acc}").json()) == n_hist > 0  # sesi tamu tidak ikut masuk
    cur = B.conn.cursor()
    cur.execute("SELECT COUNT(*) FROM baseline_sessions WHERE student_id IN (?,?)", (gb, gb + "~p"))
    assert cur.fetchone()[0] == 0


def test_logout_lalu_login_lagi_dan_hapus_akun():
    c = fresh()
    c.get("/api/me")
    acc = c.post("/api/auth/google", json={"credential": idtoken(sub="sub-C")}).json()["student_id"]
    practice(c, acc)
    out = c.post("/api/auth/logout").json()
    assert out["student_id"].startswith("g_") and c.get(f"/api/mastery/{acc}").status_code == 403
    assert c.post("/api/auth/google", json={"credential": idtoken(sub="sub-C")}).json()["student_id"] == acc
    assert c.get(f"/api/mastery/{acc}").json()["mastery"]
    assert c.post("/api/auth/delete").json()["logged_in"] is False
    cur = B.conn.cursor()
    cur.execute("SELECT COUNT(*) FROM accounts WHERE account_id=?", (acc[2:],))
    assert cur.fetchone()[0] == 0
    cur.execute("SELECT COUNT(*) FROM mastery_records WHERE student_id=?", (acc,))
    assert cur.fetchone()[0] == 0
    assert fresh().post("/api/auth/delete").status_code == 401


@pytest.mark.parametrize("over", [
    {"aud": "orang-lain"}, {"exp": int(time.time()) - 10}, {"email_verified": False},
    {"iss": "https://evil.example"}, {"sub": None}])
def test_token_google_tidak_sah_ditolak(over):
    c = fresh()
    c.get("/api/me")
    assert c.post("/api/auth/google", json={"credential": idtoken(**over)}).status_code == 401


def test_token_dengan_kunci_lain_ditolak():
    other = rsa.generate_private_key(public_exponent=65537, key_size=2048)
    tok = jwt.encode({"iss": "accounts.google.com", "aud": CID, "sub": "x", "email_verified": True,
                      "iat": int(time.time()), "exp": int(time.time()) + 60}, other, algorithm="RS256")
    assert fresh().post("/api/auth/google", json={"credential": tok}).status_code == 401


def test_login_mati_jika_client_id_kosong(monkeypatch):
    monkeypatch.setenv("GOOGLE_CLIENT_ID", "")
    assert fresh().post("/api/auth/google", json={"credential": "x"}).status_code == 503


def _spend(student, cost):
    cur = B.conn.cursor()
    cur.execute("INSERT INTO llm_usage (student_id, feature, model, cost_usd, created_at) VALUES (?,?,?,?,?)",
                (student, "tutor", "m", cost, time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime(time.time() - 60))))
    B.conn.commit()
    from app import ratelimit
    ratelimit.touch_window(student, "tutor", time.time() - 60)


def test_tamu_anggaran_lebih_kecil_dari_akun(monkeypatch):
    monkeypatch.setattr(B, "_tutor_call", lambda *a, **k: "ok")
    g = fresh()
    gs = g.get("/api/me").json()["student_id"]
    post = lambda c, s: c.post("/api/tutor", json={"message": "x", "student_id": s}).json()
    _spend(gs, 0.013)  # tamu: 60% x 0,020 = 0,012 -> habis
    assert post(g, gs)["error"] == "rate_limited"
    u = fresh()
    u.get("/api/me")
    us = u.post("/api/auth/google", json={"credential": idtoken(sub="sub-Q")}).json()["student_id"]
    _spend(us, 0.013)  # akun dengan pemakaian sama masih punya sisa (batas 0,020)
    assert post(u, us).get("error") is None
    _spend(us, 0.010)
    assert post(u, us)["error"] == "rate_limited"


def test_kuota_dihitung_dari_cookie_bukan_dari_student_id_kiriman(monkeypatch):
    monkeypatch.setattr(B, "_tutor_call", lambda *a, **k: "ok")
    c = fresh()
    s = c.get("/api/me").json()["student_id"]
    _spend(s, 0.03)
    r = c.post("/api/tutor", json={"message": "x", "student_id": "s-orang-lain"}).json()
    assert r.get("detail") == "wrong_session"  # identitas dari cookie; kiriman orang lain ditolak
    r = c.post("/api/tutor", json={"message": "x", "student_id": s}).json()
    assert r["error"] == "rate_limited"


def test_nickname_diisi_dari_nama_google_bukan_email():
    c = fresh()
    c.get("/api/me")
    me = c.post("/api/auth/google", json={"credential": idtoken(sub="sub-N", email="rahasia@x.com", name="Budi Santoso")}).json()
    prof = c.get(f"/api/profile/{me['student_id']}").json()
    assert prof["name"] == "Budi Santoso" and "@" not in prof["name"]


def test_nickname_yang_sudah_ada_tidak_ditimpa():
    c = fresh()
    g = c.get("/api/me").json()["student_id"]
    c.post("/api/profile", json={"student_id": g, "name": "Bud", "level": "high"})
    me = c.post("/api/auth/google", json={"credential": idtoken(sub="sub-M", name="Budi Santoso")}).json()
    assert c.get(f"/api/profile/{me['student_id']}").json() == {"name": "Bud", "level": "high"}  # nama tamu ikut pindah
    c2 = fresh()
    c2.get("/api/me")
    c2.post("/api/auth/google", json={"credential": idtoken(sub="sub-M", name="Nama Lain")})
    assert c2.get(f"/api/profile/{me['student_id']}").json()["name"] == "Bud"


def test_nama_google_dibersihkan_dan_dipotong():
    c = fresh()
    c.get("/api/me")
    me = c.post("/api/auth/google", json={"credential": idtoken(sub="sub-X", name="<b>Andi</b> " + "x" * 40)}).json()
    n = c.get(f"/api/profile/{me['student_id']}").json()["name"]
    assert "<" not in n and len(n) <= 24


def test_foto_google_disimpan_dan_dikirim_ke_tampilan():
    c = fresh()
    assert "picture" not in c.get("/api/me").json()  # tamu: tanpa foto
    url = "https://lh3.googleusercontent.com/a/abc123=s96-c"
    me = c.post("/api/auth/google", json={"credential": idtoken(sub="sub-P", picture=url)}).json()
    assert me["picture"] == url and c.get("/api/me").json()["picture"] == url
    c.post("/api/auth/logout")
    assert "picture" not in c.get("/api/me").json()


@pytest.mark.parametrize("bad", ["http://lh3.googleusercontent.com/a", "https://evil.example/a.png",
                                 "https://googleusercontent.com.evil.example/a", 'https://lh3.googleusercontent.com/a"onerror="x', "javascript:alert(1)"])
def test_foto_dari_sumber_lain_ditolak(bad):
    c = fresh()
    c.get("/api/me")
    me = c.post("/api/auth/google", json={"credential": idtoken(sub="sub-Z", picture=bad)}).json()
    assert me["logged_in"] and not me.get("picture")
