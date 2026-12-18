"""Tes pembatas pemakaian. Jalankan dari folder utama repo:  python -m pytest tests -q"""
import json
import os
import time
import types

import pytest

os.environ.setdefault("NEBIUS_API_KEY", "test-key")  # klien LLM tidak benar-benar dipanggil

from fastapi.testclient import TestClient  # noqa: E402

from app import baseline as B  # noqa: E402
from app import db  # noqa: E402
from app import navigator as N  # noqa: E402
from app.main import app  # noqa: E402
from app import ratelimit as RL  # noqa: E402
from app import usage as U  # noqa: E402
from app.ratelimit import HOUR, DAY, RateLimiter, client_ip, limiter  # noqa: E402

client = TestClient(app)

BASE = 1_800_000_000 - (1_800_000_000 % 86400) + 3600  # 01:00 UTC pada suatu hari


def _wipe_usage():
    cur = B.conn.cursor()
    cur.execute("DELETE FROM llm_usage")
    cur.execute("DELETE FROM rate_windows")
    B.conn.commit()


def _spend(student, feature, cost, when):
    """Tulis satu baris biaya pada waktu tertentu (epoch)."""
    cur = B.conn.cursor()
    cur.execute("INSERT INTO llm_usage (student_id, feature, model, cost_usd, created_at) VALUES (?,?,?,?,?)",
                (student, feature, "m", cost, time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime(when))))
    B.conn.commit()
    if cost > 0:
        RL.touch_window(student, RL.pocket_of(feature), when)


def _resp(pt, ct):
    return types.SimpleNamespace(usage=types.SimpleNamespace(prompt_tokens=pt, completion_tokens=ct,
                                                              prompt_tokens_details=None))


@pytest.fixture(autouse=True)
def _clean(monkeypatch):
    for k in ("RL_TUTOR_5H", "RL_TUTOR_DAY", "RL_NAV_5H", "RL_NAV_DAY", "RL_IP_PER_HOUR", "RL_BURST_PER_MIN",
              "RL_GLOBAL_DAY_USD", "RL_GLOBAL_MONTH_USD", "RL_GUEST_POOL", "RL_BOOST", "TRUSTED_PROXY_HOPS"):
        monkeypatch.delenv(k, raising=False)
    monkeypatch.setenv("RL_GUEST_FACTOR", "1")
    _jar.clear()
    limiter.reset()
    _wipe_usage()
    yield
    limiter.reset()
    _wipe_usage()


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


# ---------- Pagar hitung permintaan ----------
def test_burst_per_menit(monkeypatch):
    monkeypatch.setenv("RL_BURST_PER_MIN", "3")
    rl = RateLimiter()
    for _ in range(3):
        assert rl.check("ip1", "s1", now=1000)[0]
    ok, reason, wait = rl.check("ip1", "s1", now=1001)
    assert (ok, reason) == (False, "burst") and 0 < wait <= 60
    assert rl.check("ip1", "s2", now=1001)[0]  # pengguna lain tidak terpengaruh
    assert rl.check("ip1", "s1", now=1000 + 61)[0]  # menit berikutnya boleh lagi


def test_batas_per_ip_walau_ganti_siswa(monkeypatch):
    monkeypatch.setenv("RL_IP_PER_HOUR", "3")
    rl = RateLimiter()
    for i in range(3):
        assert rl.check("ipA", f"akun-baru-{i}", now=500)[0]
    ok, reason, _ = rl.check("ipA", "akun-baru-99", now=501)
    assert (ok, reason) == (False, "ip")  # ganti akun tidak mengatur ulang kuota IP
    assert rl.check("ipB", "x", now=501)[0]


def test_pembersihan_kunci_kosong():
    rl = RateLimiter()
    for i in range(50):
        rl.check(f"ip{i}", f"s{i}", now=0)
    cur = B.conn.cursor()
    cur.execute("SELECT COUNT(*) FROM rate_counters")
    assert cur.fetchone()[0] == 50 * 2
    rl._cleanup(now=3 * DAY)
    cur.execute("SELECT COUNT(*) FROM rate_counters")
    assert cur.fetchone()[0] == 0


def test_hitungan_dibagi_antar_instance_dan_penolakan_tidak_memakan_kuota(monkeypatch):
    monkeypatch.setenv("RL_BURST_PER_MIN", "3")
    a, b = RateLimiter(), RateLimiter()  # dua "server" berbeda, satu database
    assert a.check("ip", "s", now=10)[0] and a.check("ip", "s", now=10)[0] and b.check("ip", "s", now=10)[0]
    assert not b.check("ip", "s", now=11)[0] and not a.check("ip", "s", now=12)[0]
    cur = B.conn.cursor()
    cur.execute("SELECT n FROM rate_counters WHERE bucket LIKE 'rb:%'")
    assert cur.fetchone()[0] == 3  # dua penolakan tadi dikembalikan


def test_banyak_thread_bersamaan_tidak_melewati_batas(monkeypatch):
    from concurrent.futures import ThreadPoolExecutor
    monkeypatch.setenv("RL_BURST_PER_MIN", "7")
    rl = RateLimiter()

    def one(_):
        with db.scope():
            return rl.check("ip", "s", now=5)[0]

    with ThreadPoolExecutor(8) as ex:
        res = list(ex.map(one, range(40)))
    assert sum(res) == 7


# ---------- Anggaran dolar ----------
def test_harga_default_dan_tamu(monkeypatch):
    assert RL.budgets("tutor", False) == (0.020, 0.050)
    assert RL.budgets("navigator", False) == (0.018, 0.036)
    monkeypatch.setenv("RL_GUEST_FACTOR", "0.6")
    b5, bd = RL.budgets("navigator", True)
    assert (round(b5, 4), round(bd, 4)) == (0.0108, 0.0216)
    monkeypatch.setenv("RL_GUEST_FACTOR", "0.4")  # rencana Januari 2027
    assert round(RL.budgets("tutor", True)[0], 4) == 0.008


def test_jendela_5_jam_mulai_dari_pesan_pertama():
    _spend("u_a", "tutor", 0.012, BASE)
    _spend("u_a", "tutor", 0.010, BASE + HOUR)
    e = RL.evaluate("u_a", "tutor", now=BASE + 2 * HOUR)
    assert e["blocked"] and e["reason"] == "student_window" and e["pct"] == 100
    assert e["reset_at"] == BASE + 5 * HOUR  # 5 jam sejak pesan PERTAMA, bukan sejak pesan terakhir
    e2 = RL.evaluate("u_a", "tutor", now=BASE + 5 * HOUR + 5)
    assert not e2["blocked"]  # jendela berakhir, jendela baru mulai
    assert e2["pct"] == 44  # tapi batas harian masih mencatat 0,022 dari 0,05


def test_batas_harian_reset_pukul_0700_wib():
    _spend("u_b", "tutor", 0.030, BASE)
    _spend("u_b", "tutor", 0.020, BASE + 6 * HOUR)  # beda jendela, tapi satu hari
    e = RL.evaluate("u_b", "tutor", now=BASE + 12 * HOUR)
    assert e["blocked"] and e["reason"] == "student_day"
    assert e["reset_at"] == BASE - 3600 + DAY  # tengah malam UTC = 07.00 WIB
    assert RL.evaluate("u_b", "tutor", now=BASE + DAY + 60)["pct"] == 0


def test_tutor_dan_navigator_kantong_terpisah():
    _spend("u_c", "navigator", 0.5, BASE)
    assert RL.evaluate("u_c", "navigator", now=BASE + 60)["blocked"]
    assert not RL.evaluate("u_c", "tutor", now=BASE + 60)["blocked"]
    assert RL.evaluate("u_c", "tutor", now=BASE + 60)["pct"] == 0


def test_lesson_masuk_kantong_tutor():
    _spend("u_d", "lesson", 0.5, BASE)
    assert RL.evaluate("u_d", "tutor", now=BASE + 60)["blocked"]
    assert not RL.evaluate("u_d", "navigator", now=BASE + 60)["blocked"]


def test_panggilan_gagal_atau_cache_tidak_memulai_jendela():
    _spend("u_e", "tutor", 0.0, BASE)  # gagal / dari cache: biaya 0
    e = RL.evaluate("u_e", "tutor", now=BASE + 60)
    assert e["pct"] == 0 and e["reset_at"] is None


def test_persen_naik_dan_peringatan_di_80():
    _spend("u_f", "tutor", 0.015, BASE)  # 75% dari 0,020
    assert RL.snapshot("u_f", "tutor", now=BASE + 60)["warn"] is False
    _spend("u_f", "tutor", 0.002, BASE + 30)  # 85%
    s = RL.snapshot("u_f", "tutor", now=BASE + 60)
    assert s["pct"] == 85 and s["warn"] and not s["blocked"] and s["reset_at"] == BASE + 5 * HOUR
    _spend("u_f", "tutor", 0.01, BASE + 40)
    s = RL.snapshot("u_f", "tutor", now=BASE + 60)
    assert s["pct"] == 100 and s["blocked"]


def test_tamu_memakai_anggaran_lebih_kecil(monkeypatch):
    monkeypatch.setenv("RL_GUEST_FACTOR", "0.5")
    _spend("g_x", "tutor", 0.011, BASE)
    _spend("u_x", "tutor", 0.011, BASE)
    assert RL.evaluate("g_x", "tutor", now=BASE + 60)["blocked"]  # 0,011 > 0,010
    assert not RL.evaluate("u_x", "tutor", now=BASE + 60)["blocked"]


# ---------- Plafon seluruh app ----------
def test_global_state_memisahkan_tamu_dan_bulan():
    _spend("u_1", "tutor", 0.01, BASE)
    _spend("g_1", "tutor", 0.02, BASE)
    _spend("g_2", "navigator", 0.03, BASE - 3 * DAY)  # hari lain, bulan sama
    d, g, m = RL.global_state(BASE + 60)
    assert (round(d, 3), round(g, 3), round(m, 3)) == (0.03, 0.02, 0.06)


def test_boost_mengalikan_plafon(monkeypatch):
    assert RL.global_limits() == (0.17, 5.0, 0.5)
    monkeypatch.setenv("RL_BOOST", "3")
    d, m, p = RL.global_limits()
    assert (round(d, 2), round(m, 2), p) == (0.51, 15.0, 0.5)


def test_human_format():
    assert RL.human(45 * 60) == "45 minutes"
    assert RL.human(3 * 3600 + 12 * 60) == "3 hours 12 minutes"
    assert RL.human(20) == "1 minute"
    assert RL.human(7 * 3600 + 20 * 60) == "7 hours"


# ---------- Lewat endpoint sungguhan ----------
def _post_tutor(student, xff=None):
    h = {"X-Forwarded-For": xff} if xff else {}
    sid = _as(student)
    return client.post("/api/tutor", json={"message": "hi", "student_id": sid}, headers=h)


def _now():
    return time.time()


def test_endpoint_tutor_diblok_saat_anggaran_habis_dan_bentuk_jawaban_kompatibel(monkeypatch):
    monkeypatch.setattr(B, "_tutor_call", lambda *a, **k: "jawaban")
    sid = _as("s1")
    _spend(sid, "tutor", 0.021, _now() - 60)
    r = _post_tutor("s1")
    body = r.json()
    assert r.status_code == 200  # sengaja 200 agar frontend menampilkan pesannya
    assert body["error"] == "rate_limited" and body["reason"] in ("student_window", "student_day")
    assert body["trace"] == [] and body["actions"] == [] and body["lesson"] == ""
    assert "resets in about" in body["reply"] and int(r.headers["Retry-After"]) > 0
    assert body["usage"]["pct"] == 100 and body["usage"]["blocked"] and body["reset_at"] > _now()
    assert body["wait_text"] in body["reply"]
    assert _post_tutor("s2").json()["reply"] == "jawaban"  # pengguna lain tidak terpengaruh


def test_endpoint_mengirim_persen_pemakaian(monkeypatch):
    def fake(c, m, msgs, used=None, sid=None):
        U.record(sid, "tutor", "nvidia/nemotron-3-super-120b-a12b", _resp(40000, 4000))  # 0,012 + 0,0036
        return "jawaban"

    monkeypatch.setattr(B, "_tutor_call", fake)
    body = _post_tutor("s3").json()
    assert body["usage"]["pct"] == 78 and body["usage"]["warn"] is False
    body = _post_tutor("s3").json()
    assert body["usage"]["pct"] == 100 and body["usage"]["blocked"]  # persen ikut naik setelah tiap jawaban
    assert _post_tutor("s3").json()["error"] == "rate_limited"  # dan pesan berikutnya diblok


def test_penolakan_anggaran_tidak_menyentuh_pagar_ip(monkeypatch):
    monkeypatch.setattr(B, "_tutor_call", lambda *a, **k: "jawaban")
    sid = _as("s4")
    _spend(sid, "tutor", 0.03, _now() - 60)
    for _ in range(5):
        assert _post_tutor("s4").json()["error"] == "rate_limited"
    cur = B.conn.cursor()
    cur.execute("SELECT COUNT(*) FROM rate_counters")
    assert cur.fetchone()[0] == 0  # pengguna yang diblok tidak menghabiskan jatah IP teman satu wifi


def test_endpoint_burst(monkeypatch):
    monkeypatch.setattr(B, "_tutor_call", lambda *a, **k: "jawaban")
    monkeypatch.setenv("RL_BURST_PER_MIN", "2")
    assert _post_tutor("s5").json()["reply"] == "jawaban"
    assert _post_tutor("s5").json()["reply"] == "jawaban"
    body = _post_tutor("s5").json()
    assert body["error"] == "rate_limited" and body["reason"] == "burst"


def test_endpoint_xff_palsu_tidak_melewati_batas_ip(monkeypatch):
    monkeypatch.setattr(B, "_tutor_call", lambda *a, **k: "jawaban")
    monkeypatch.setenv("RL_IP_PER_HOUR", "2")
    for i in range(2):
        assert _post_tutor(f"s{i}", xff=f"{i}.{i}.{i}.{i}, 9.9.9.9").json()["reply"] == "jawaban"
    body = _post_tutor("s99", xff="5.5.5.5, 9.9.9.9").json()  # kiri diganti-ganti, kanan tetap
    assert body["error"] == "rate_limited" and body["reason"] == "ip"


def test_endpoint_plafon_global_harian_dan_kolam_tamu(monkeypatch):
    monkeypatch.setattr(B, "_tutor_call", lambda *a, **k: "jawaban")
    monkeypatch.setenv("RL_GLOBAL_DAY_USD", "0.10")
    _spend("u_orang_lain", "tutor", 0.02, _now() - 30)  # akun lain memakai 0,02
    assert _post_tutor("s6").json()["reply"] == "jawaban"  # tamu masih boleh (kolam tamu 0,05)
    _spend("g_lain", "tutor", 0.005, _now() - 20)
    _spend("g_lain2", "tutor", 0.05, _now() - 10)  # total tamu 0,055 >= 0,05, total app 0,075 < 0,10
    body = _post_tutor("s6").json()
    assert body["error"] == "rate_limited" and body["reason"] == "guest_pool"
    _spend("u_orang_lain", "tutor", 0.05, _now() - 5)  # total 0,125 >= 0,10 -> semua diblok
    assert _post_tutor("s6").json()["reason"] == "global"


def test_endpoint_boost_membuka_kembali_plafon(monkeypatch):
    monkeypatch.setattr(B, "_tutor_call", lambda *a, **k: "jawaban")
    monkeypatch.setenv("RL_GLOBAL_DAY_USD", "0.10")
    _spend("u_orang_lain", "tutor", 0.12, _now() - 30)
    assert _post_tutor("s7").json()["reason"] == "global"
    monkeypatch.setenv("RL_BOOST", "3")  # plafon jadi 0,30
    assert _post_tutor("s7").json()["reply"] == "jawaban"


def test_endpoint_plafon_bulanan(monkeypatch):
    monkeypatch.setattr(B, "_tutor_call", lambda *a, **k: "jawaban")
    monkeypatch.setenv("RL_GLOBAL_MONTH_USD", "1.0")
    monkeypatch.setenv("RL_GLOBAL_DAY_USD", "100")
    _spend("u_orang_lain", "tutor", 1.2, _now() - 30)
    body = _post_tutor("s8").json()
    assert body["error"] == "rate_limited" and body["reason"] == "global_month"
    assert "next month" in body["reply"]


def test_endpoint_usage_meter():
    sid = _as("m1")
    _spend(sid, "tutor", 0.017, _now() - 60)
    u = client.get("/api/usage?pocket=tutor").json()["usage"]
    assert u["pct"] == 85 and u["warn"] and u["pocket"] == "tutor" and u["reset_at"]
    n = client.get("/api/usage?pocket=navigator").json()["usage"]
    assert n["pct"] == 0 and n["warn"] is False and n["reset_at"] is None
    client.cookies.clear()
    assert client.get("/api/usage?pocket=tutor").json()["usage"] is None  # tanpa cookie


def test_endpoint_navigator_send_kantong_sendiri(monkeypatch):
    monkeypatch.setattr(N, "_run", lambda sid, msg, hist: ("halo", [], [], "m"))
    me = _as("navtest")
    cid = client.post("/api/nav/new", json={"student_id": me}).json()["chat_id"]
    ok = client.post("/api/navigator/send", json={"student_id": me, "chat_id": cid, "message": "a"}).json()
    assert ok["reply"] == "halo" and ok["usage"]["pocket"] == "navigator"
    _spend(me, "navigator", 0.02, _now() - 60)
    blocked = client.post("/api/navigator/send", json={"student_id": me, "chat_id": cid, "message": "b"}).json()
    assert blocked["error"] == "rate_limited" and "Navigator" in blocked["reply"]
    assert _post_tutor("navtest").json().get("error") != "rate_limited"  # Tutor tetap jalan
    client.post("/api/nav/delete", json={"student_id": me, "chat_id": cid})


def test_endpoint_navigator_chat_dibatasi(monkeypatch):
    monkeypatch.setattr(N, "_run", lambda sid, msg, hist: ("halo", [], [], "m"))
    me = _as("nav2")
    body = {"student_id": me, "message": "hi", "history": []}
    assert client.post("/api/navigator/chat", json=body).json()["reply"] == "halo"
    _spend(me, "navigator", 0.02, _now() - 60)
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
    assert client.get(f"/api/lesson/{concepts[0]}").json()["lesson"]  # dibuat: memakai 1 hitungan IP
    assert client.get(f"/api/lesson/{concepts[0]}").json()["lesson"]  # sudah tersimpan: gratis, tanpa batas
    blocked = client.get(f"/api/lesson/{concepts[1]}").json()  # perlu dibuat lagi: kena batas
    assert blocked["error"] == "rate_limited" and blocked["lesson"] == ""


def test_whoami_tidak_terbuka_secara_default():
    assert client.get("/api/_whoami").status_code == 404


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
