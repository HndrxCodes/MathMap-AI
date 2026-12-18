"""Tes patch 0033: halaman Terms/Privacy dan model cadangan bawaan. Jalankan: python -m pytest tests -q"""
import importlib
import os
import time
import types

import pytest

os.environ.setdefault("NEBIUS_API_KEY", "test-key")

from fastapi.testclient import TestClient  # noqa: E402

from app import baseline as B  # noqa: E402
from app import clients  # noqa: E402
from app.db import conn  # noqa: E402
from app.main import app  # noqa: E402
from app.ratelimit import limiter  # noqa: E402

client = TestClient(app)
QWEN = "Qwen/Qwen3-30B-A3B-Instruct-2507"


def test_halaman_legal_ada_dan_memuat_kontak():
    for path, title in (("/privacy.html", "Privacy Policy"), ("/terms.html", "Terms of Service")):
        r = client.get(path)
        assert r.status_code == 200 and title in r.text and "enigma.office.id@gmail.com" in r.text


def test_index_memuat_skrip_legal():
    html = open("public/index.html", encoding="utf-8").read()
    assert "app21.js" in html


def _reload(monkeypatch, value):
    if value is None:
        monkeypatch.delenv("FALLBACK_MODEL", raising=False)
    else:
        monkeypatch.setenv("FALLBACK_MODEL", value)
    return importlib.reload(clients).FALLBACK_MODEL


def test_cadangan_bawaan_qwen_dan_bisa_dimatikan(monkeypatch):
    try:
        assert _reload(monkeypatch, None) == QWEN
        assert _reload(monkeypatch, "off") is None
        assert _reload(monkeypatch, "other/model") == "other/model"
    finally:
        monkeypatch.delenv("FALLBACK_MODEL", raising=False)
        importlib.reload(clients)


def test_tutor_pakai_cadangan_setelah_dua_kali_gagal_dan_tercatat(monkeypatch):
    monkeypatch.setattr(time, "sleep", lambda s: None)
    cur = conn.cursor()
    cur.execute("DELETE FROM llm_usage")
    conn.commit()
    limiter.reset()
    seen = []

    def create(model, messages, max_tokens):
        seen.append(model)
        if model != QWEN:
            raise RuntimeError("down")
        det = types.SimpleNamespace(cached_tokens=0)
        return types.SimpleNamespace(
            choices=[types.SimpleNamespace(message=types.SimpleNamespace(content="Halo dari cadangan", tool_calls=None))],
            usage=types.SimpleNamespace(prompt_tokens=100, completion_tokens=50, prompt_tokens_details=det))

    fake = types.SimpleNamespace(
        nebius_client=types.SimpleNamespace(chat=types.SimpleNamespace(completions=types.SimpleNamespace(create=create))),
        FALLBACK_MODEL=QWEN)
    used = []
    out = B._tutor_call(fake, "nvidia/main", [{"role": "user", "content": "x"}], used, sid="s1")
    assert out == "Halo dari cadangan" and seen == ["nvidia/main", "nvidia/main", QWEN] and used == [QWEN]
    cur.execute("SELECT model, ok FROM llm_usage ORDER BY id")
    rows = [tuple(r) for r in cur.fetchall()]
    assert rows == [("nvidia/main", 0), ("nvidia/main", 0), (QWEN, 1)]
