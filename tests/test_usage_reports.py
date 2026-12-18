"""Tes patch 0030: log pemakaian LLM, retry Tutor, laporan pengguna. Jalankan: python -m pytest tests -q"""
import os
import time
import types

import pytest

os.environ.setdefault("NEBIUS_API_KEY", "test-key")

from fastapi.testclient import TestClient  # noqa: E402

from app import baseline as B  # noqa: E402
from app import clients, usage  # noqa: E402
from app.db import conn  # noqa: E402
from app.main import app  # noqa: E402
from app.ratelimit import limiter  # noqa: E402

client = TestClient(app)


@pytest.fixture(autouse=True)
def _clean(monkeypatch):
    monkeypatch.setattr(time, "sleep", lambda s: None)
    cur = conn.cursor()
    cur.execute("DELETE FROM llm_usage")
    cur.execute("DELETE FROM rate_windows")
    cur.execute("DELETE FROM reports")
    conn.commit()
    limiter.reset()
    client.cookies.clear()
    yield


def _resp(text="Halo", pt=1000, ct=500, cached=0):
    det = types.SimpleNamespace(cached_tokens=cached)
    return types.SimpleNamespace(
        choices=[types.SimpleNamespace(message=types.SimpleNamespace(content=text, tool_calls=None))],
        usage=types.SimpleNamespace(prompt_tokens=pt, completion_tokens=ct, prompt_tokens_details=det))


class _FakeClient:
    """Gagal untuk model tertentu; selain itu menjawab. Mencatat urutan panggilan."""

    def __init__(self, fail=()):
        self.calls, self.fail = [], list(fail)
        self.chat = types.SimpleNamespace(completions=types.SimpleNamespace(create=self._create))

    def _create(self, model, messages, **k):
        self.calls.append((model, k.get("max_tokens")))
        if self.fail and self.fail[0] == model:
            self.fail.pop(0)
            raise RuntimeError("boom")
        return _resp()


def _rows():
    cur = conn.cursor()
    cur.execute("SELECT feature, model, ok, prompt_tokens, completion_tokens, cost_usd FROM llm_usage ORDER BY id")
    return cur.fetchall()


# ---------- biaya ----------
def test_biaya_nemotron_dari_token():
    # 1000 token masuk x $0,30/M + 500 keluar x $0,90/M = 0,00075
    assert usage.cost_of("nvidia/nemotron-3-super-120b-a12b", 1000, 500) == pytest.approx(0.00075)


def test_biaya_token_cache_lebih_murah():
    full = usage.cost_of("nvidia/nemotron-3-super-120b-a12b", 1000, 0)
    half = usage.cost_of("nvidia/nemotron-3-super-120b-a12b", 1000, 0, cached_tokens=800)
    assert half < full
    assert half == pytest.approx((200 * 0.30 + 800 * 0.06) / 1e6)


def test_harga_bisa_diganti_lewat_env(monkeypatch):
    monkeypatch.setenv("LLM_PRICES", '{"x/y": [1.0, 2.0]}')
    assert usage.cost_of("x/y", 1_000_000, 1_000_000) == pytest.approx(3.0)


def test_record_tidak_pernah_melempar_error(monkeypatch):
    monkeypatch.setattr(usage, "conn", None)  # sengaja rusak
    assert usage.record("s", "tutor", "m", _resp()) == 0.0


def test_record_menyimpan_baris():
    usage.record("s1", "tutor", "nvidia/nemotron-3-super-120b-a12b", _resp(pt=1000, ct=500), ms=420)
    r = _rows()
    assert len(r) == 1 and r[0][0] == "tutor" and r[0][3] == 1000 and r[0][5] == pytest.approx(0.00075)


def test_jawaban_dari_cache_gratis():
    usage.record("s1", "tutor", "m", None, from_cache=True)
    assert _rows()[0][5] == 0


# ---------- Tutor: retry 2x lalu cadangan ----------
def test_tutor_berhasil_dicatat():
    fc = _FakeClient()
    msgs = [{"role": "user", "content": "hi"}]
    used = []
    assert B._tutor_call(types.SimpleNamespace(nebius_client=fc, FALLBACK_MODEL=None), "A", msgs, used, sid="s") == "Halo"
    assert used == ["A"] and [(f, ok) for f, _, ok, *_ in _rows()] == [("tutor", 1)]
    assert fc.calls[0][1] == 2000  # batas panjang jawaban terpasang


def test_tutor_retry_sekali_lalu_berhasil():
    fc = _FakeClient(fail=["A"])
    used = []
    B._tutor_call(types.SimpleNamespace(nebius_client=fc, FALLBACK_MODEL="B"), "A", [], used, sid="s")
    assert [c[0] for c in fc.calls] == ["A", "A"] and used == ["A"]
    assert [r[2] for r in _rows()] == [0, 1]  # gagal tercatat, lalu berhasil


def test_tutor_pindah_ke_cadangan_setelah_dua_gagal():
    fc = _FakeClient(fail=["A", "A"])
    used = []
    B._tutor_call(types.SimpleNamespace(nebius_client=fc, FALLBACK_MODEL="B"), "A", [], used, sid="s")
    assert [c[0] for c in fc.calls] == ["A", "A", "B"] and used == ["B"]


def test_tutor_tanpa_cadangan_menyerah_dengan_pesan_ramah():
    fc = _FakeClient(fail=["A", "A", "A"])
    out = B._tutor_call(types.SimpleNamespace(nebius_client=fc, FALLBACK_MODEL=None), "A", [], [], sid="s")
    assert "unavailable" in out and [c[0] for c in fc.calls] == ["A", "A"]


def test_model_tutor_default_adalah_nemotron():
    assert clients.TUTOR_MODEL == "nvidia/nemotron-3-super-120b-a12b"
    assert clients.MICROLESSON_MODEL == clients.ORCHESTRATOR_MODEL


# ---------- Laporan ----------
def _guest():
    client.cookies.clear()
    return client.get("/api/me").json()["student_id"]


def test_laporan_tersimpan():
    sid = _guest()
    r = client.post("/api/report", json={"kind": "question", "reason": "Wrong answer key", "ref": "q-1",
                                         "ctx": {"stem": "2+2"}})
    assert r.json()["ok"] is True
    cur = conn.cursor()
    cur.execute("SELECT student_id, kind, reason, ref, ctx, status FROM reports")
    row = cur.fetchall()[0]
    assert row[0] == sid and row[1] == "question" and row[3] == "q-1" and "2+2" in row[4] and row[5] == "new"


def test_laporan_bug_wajib_ada_isi():
    _guest()
    r = client.post("/api/report", json={"kind": "bug", "message": " "}).json()
    assert r["ok"] is False and r["error"] == "empty"


def test_jenis_aneh_menjadi_bug():
    _guest()
    client.post("/api/report", json={"kind": "<script>", "message": "halo dunia"})
    cur = conn.cursor()
    cur.execute("SELECT kind FROM reports")
    assert cur.fetchall()[0][0] == "bug"


def test_laporan_dibatasi_per_jam():
    _guest()
    for i in range(10):
        assert client.post("/api/report", json={"kind": "idea", "message": f"ide {i}"}).json()["ok"]
    r = client.post("/api/report", json={"kind": "idea", "message": "ide 11"}).json()
    assert r["ok"] is False and r["error"] == "too_many"


def test_laporan_tidak_memakan_kuota_ai():
    sid = _guest()
    for i in range(3):
        client.post("/api/report", json={"kind": "idea", "message": f"ide {i}"})
    cur = conn.cursor()
    cur.execute("SELECT COUNT(*) FROM rate_counters")
    assert cur.fetchone()[0] == 0
    assert sid
