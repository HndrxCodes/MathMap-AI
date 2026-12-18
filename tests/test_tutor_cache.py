"""Tes patch 0032: cache jawaban Tutor dan ringkasan konteks. Jalankan: python -m pytest tests -q"""
import os
import time

import pytest

os.environ.setdefault("NEBIUS_API_KEY", "test-key")

from fastapi.testclient import TestClient  # noqa: E402

from app import baseline as B  # noqa: E402
from app.db import conn  # noqa: E402
from app.main import app  # noqa: E402
from app.ratelimit import limiter  # noqa: E402

client = TestClient(app)
D = {"id": "q1", "stem": "2+2?", "math": "", "options": ["3", "4", "5", "6"], "chosen": 0, "correct_index": 1,
     "reason": "", "solution": "4"}


@pytest.fixture(autouse=True)
def _clean(monkeypatch):
    monkeypatch.setattr(time, "sleep", lambda s: None)
    cur = conn.cursor()
    for t in ("llm_usage", "rate_windows", "tutor_cache"):
        cur.execute(f"DELETE FROM {t}")
    conn.commit()
    limiter.reset()
    client.cookies.clear()
    yield


def _fake(monkeypatch, calls):
    def f(clients, model, msgs, used=None, sid=None):
        calls.append(msgs)
        if used is not None:
            used.append(model)
        return "Jawaban %d" % len(calls)
    monkeypatch.setattr(B, "_tutor_call", f)


def _ask(sid, msg="Why is my answer wrong?", data=D, **kw):
    body = {"kind": "question", "message": msg, "data": data, "student_id": sid, **kw}
    return client.post("/api/tutor", json=body).json()


def _me():
    return client.get("/api/me").json()["student_id"]


def test_chip_pertama_dicache_dan_hit_tidak_memanggil_llm(monkeypatch):
    calls = []
    _fake(monkeypatch, calls)
    a = _ask(_me())
    assert a["reply"] == "Jawaban 1" and not a.get("cached")
    client.cookies.clear()
    b = _ask(_me())  # murid lain, soal dan jawaban sama
    assert b["reply"] == "Jawaban 1" and b["cached"] is True and len(calls) == 1
    cur = conn.cursor()
    cur.execute("SELECT COUNT(*), SUM(from_cache) FROM llm_usage")
    assert tuple(cur.fetchone()) == (1, 1)  # hanya satu baris yang berasal dari cache, biayanya 0


def test_hit_cache_ikut_membawa_followup(monkeypatch):
    calls = []
    _fake(monkeypatch, calls)
    a = _ask(_me())
    client.cookies.clear()
    b = _ask(_me())
    assert b["followups"] == a["followups"] and b["followups"]


def test_regen_melewati_cache_dan_tidak_menimpa(monkeypatch):
    calls = []
    _fake(monkeypatch, calls)
    _ask(_me())
    r = _ask(_me(), regen=True)
    assert r["reply"] == "Jawaban 2" and not r.get("cached")
    assert _ask(_me())["reply"] == "Jawaban 1"  # isi cache lama tetap


def test_pilihan_berbeda_atau_pesan_bebas_tidak_dicache(monkeypatch):
    calls = []
    _fake(monkeypatch, calls)
    s = _me()
    _ask(s)
    other = dict(D, chosen=2)  # memilih opsi lain -> kunci lain
    assert not _ask(s, data=other).get("cached")
    _ask(s, msg="tolong jelaskan lagi dong")
    assert not _ask(s, msg="tolong jelaskan lagi dong").get("cached")
    assert not _ask(s, history=[{"role": "user", "content": "x"}]).get("cached")  # bukan giliran pertama


def test_urutan_opsi_diacak_tetap_satu_kunci(monkeypatch):
    calls = []
    _fake(monkeypatch, calls)
    _ask(_me())
    client.cookies.clear()
    shuffled = dict(D, options=["5", "6", "4", "3"], chosen=3, correct_index=2)
    assert _ask(_me(), data=shuffled)["cached"] is True


def test_ringkasan_tidak_dicache_dan_cache_tanpa_nama(monkeypatch):
    calls = []
    _fake(monkeypatch, calls)
    s = _me()
    client.post("/api/profile", json={"student_id": s, "name": "Budi", "level": "sma"})
    _ask(s)
    assert "STUDENT NICKNAME" not in calls[0][0]["content"]
    r = client.post("/api/tutor", json={"kind": "summary", "message": "Explain my mistakes in one paragraph",
                                         "data": {"a": 1}, "student_id": s}).json()
    r2 = client.post("/api/tutor", json={"kind": "summary", "message": "Explain my mistakes in one paragraph",
                                          "data": {"a": 1}, "student_id": s}).json()
    assert not r.get("cached") and not r2.get("cached")


def test_gagal_tidak_disimpan(monkeypatch):
    monkeypatch.setattr(B, "_tutor_call", lambda c, m, msgs, used=None, sid=None: "Sorry, the tutor is unavailable right now.")
    _ask(_me())
    cur = conn.cursor()
    cur.execute("SELECT COUNT(*) FROM tutor_cache")
    assert cur.fetchone()[0] == 0


def test_pengguna_yang_diblok_tetap_diblok_walau_ada_cache(monkeypatch):
    calls = []
    _fake(monkeypatch, calls)
    s = _me()
    _ask(s)
    cur = conn.cursor()
    cur.execute("INSERT INTO llm_usage (student_id, feature, model, cost_usd, created_at) VALUES (?,?,?,?,?)",
                (s, "tutor", "m", 0.5, time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime(time.time() - 30))))
    conn.commit()
    from app import ratelimit
    ratelimit.touch_window(s, "tutor", time.time() - 30)
    assert _ask(s)["error"] == "rate_limited"


def test_condense_dan_konteks_lama_masuk_prompt(monkeypatch):
    calls = []
    _fake(monkeypatch, calls)
    hist = [{"role": "user" if i % 2 == 0 else "assistant", "content": f"pesan nomor {i} " + "x" * 300}
            for i in range(10)]
    _ask(_me(), msg="lanjutkan", history=hist)
    sysm = calls[0][0]["content"]
    assert "EARLIER IN THIS CHAT" in sysm and "pesan nomor 0" in sysm and "pesan nomor 3" in sysm
    assert "pesan nomor 4" not in sysm  # 6 terakhir dikirim utuh sebagai pesan biasa
    assert len(calls[0]) == 1 + 6 + 1
    assert len(B.condense(hist)) < 1100
    assert B.condense([]) == ""
