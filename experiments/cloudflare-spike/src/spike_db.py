"""Akses database D1 untuk eksperimen.

D1 di Python Workers dipanggil lewat env.DB (JavaScript). Hasilnya dibaca lewat atribut
(row.n), bukan to_py(), supaya tidak bergantung pada cara konversi objek JavaScript.
Skema dibuat sekali per isolate saat request pertama; di aplikasi asli ini dikerjakan
oleh migrasi, bukan di dalam request.
"""
import time

SCHEMA = (
    "CREATE TABLE IF NOT EXISTS spike_attempts ("
    "id INTEGER PRIMARY KEY AUTOINCREMENT, uid TEXT NOT NULL, ts INTEGER NOT NULL, correct INTEGER NOT NULL)",
    "CREATE INDEX IF NOT EXISTS idx_spike_uid ON spike_attempts(uid)",
)
_ready = False


async def ensure_schema(db):
    global _ready
    if _ready:
        return
    for sql in SCHEMA:
        await db.prepare(sql).run()
    _ready = True


async def count_attempts(db, uid):
    """Satu SELECT: jumlah percobaan dan jumlah yang benar milik satu pengguna."""
    row = await db.prepare(
        "SELECT COUNT(*) AS n, COALESCE(SUM(correct), 0) AS ok FROM spike_attempts WHERE uid = ?"
    ).bind(uid).first()
    return int(row.n), int(row.ok)


async def add_attempt(db, uid, correct):
    """Satu INSERT."""
    await db.prepare(
        "INSERT INTO spike_attempts (uid, ts, correct) VALUES (?, ?, ?)"
    ).bind(uid, int(time.time()), int(correct)).run()
