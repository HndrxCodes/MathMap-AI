"""Pencatatan pemakaian LLM: satu baris per panggilan (tabel llm_usage).

Dipakai untuk tiga hal:
  1. Tahu biaya asli per fitur (tutor / navigator / lesson) dan per pengguna.
  2. Dasar anggaran dolar per pengguna (patch berikutnya).
  3. Memantau kegagalan model (kolom ok dan error).

Harga: USD per 1 juta token (input, output, input-cache). Angka awal diambil dari katalog
publik dan BELUM dicocokkan dengan halaman model di Nebius, jadi cek ulang. Bisa diganti
tanpa ubah kode lewat environment variable LLM_PRICES, contoh:
  LLM_PRICES='{"nvidia/nemotron-3-super-120b-a12b": [0.30, 0.90, 0.06]}'

Mencatat TIDAK PERNAH boleh membuat permintaan pengguna gagal: semua error ditelan.
"""
import json
import os
import time

from app.db import conn

PRICES = {
    "nvidia/nemotron-3.5-super-vl": (0.30, 0.90, 0.06),
    "nvidia/nemotron-3-super-120b-a12b": (0.30, 0.90, 0.06),
    "qwen/qwen3-30b-a3b-instruct-2507": (0.10, 0.30, None),
}
DEFAULT_PRICE = (0.30, 0.90, None)


def _prices():
    p = dict(PRICES)
    try:
        extra = json.loads(os.environ.get("LLM_PRICES", "") or "{}")
        for k, v in extra.items():
            p[str(k).lower()] = tuple(v) + (None,) * (3 - len(v))
    except Exception:
        pass
    return p


def price_of(model):
    return _prices().get(str(model or "").lower(), DEFAULT_PRICE)


def cost_of(model, prompt_tokens, completion_tokens, cached_tokens=0):
    """Biaya dalam USD. Token input yang kena cache memakai harga cache kalau ada."""
    pin, pout, pc = price_of(model)
    cached = min(max(0, cached_tokens or 0), max(0, prompt_tokens or 0)) if pc is not None else 0
    fresh = max(0, (prompt_tokens or 0) - cached)
    return (fresh * pin + cached * (pc or 0) + (completion_tokens or 0) * pout) / 1_000_000


def _tokens(resp):
    u = getattr(resp, "usage", None)
    if u is None:
        return 0, 0, 0
    pt = int(getattr(u, "prompt_tokens", 0) or 0)
    ct = int(getattr(u, "completion_tokens", 0) or 0)
    det = getattr(u, "prompt_tokens_details", None)
    cached = int(getattr(det, "cached_tokens", 0) or 0) if det is not None else 0
    return pt, ct, cached


def record(student_id, feature, model, resp=None, *, ok=True, error="", ms=None, from_cache=False):
    """Simpan satu panggilan. `resp` = objek jawaban dari API (untuk membaca `usage`)."""
    try:
        pt, ct, cached = _tokens(resp)
        cost = 0.0 if from_cache else cost_of(model, pt, ct, cached)
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO llm_usage (student_id, feature, model, prompt_tokens, completion_tokens, cached_tokens,"
            " cost_usd, from_cache, ok, latency_ms, error) VALUES (?,?,?,?,?,?,?,?,?,?,?)",
            (str(student_id or "")[:64], feature, str(model or "")[:80], pt, ct, cached, cost,
             1 if from_cache else 0, 1 if ok else 0, int(ms) if ms is not None else None, str(error or "")[:200]))
        conn.commit()
        if cost > 0 and student_id:
            from app import ratelimit
            ratelimit.touch_window(str(student_id)[:64], ratelimit.pocket_of(feature))
        return cost
    except Exception as e:  # pencatatan tidak boleh mengganggu jawaban
        print("usage: record failed", repr(e)[:120])
        try:
            conn.rollback()
        except Exception:
            pass
        return 0.0


class Timer:
    """with Timer() as t: ... ; t.ms"""

    def __enter__(self):
        self.t0 = time.time()
        self.ms = 0
        return self

    def __exit__(self, *a):
        self.ms = int((time.time() - self.t0) * 1000)
        return False
