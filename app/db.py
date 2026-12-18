"""Lapisan database MathMap.

Dua mode, dipilih otomatis:
  * DATABASE_URL diisi  -> PostgreSQL (Neon). Dipakai di Vercel / produksi.
  * DATABASE_URL kosong -> file SQLite (MATHMAP_DB, default mathmap.db). Untuk laptop dan tes.

Kode lain cukup memakai `conn.cursor()`, `cur.execute("... ? ...", (..))`, `conn.commit()`
seperti sebelumnya. Di mode Postgres, tanda `?` dan beberapa kebiasaan SQLite
(INSERT OR IGNORE, rowid, CURRENT_TIMESTAMP) diterjemahkan otomatis.

Di Postgres, satu koneksi dipinjam per request (lewat ScopeMiddleware) dan dikembalikan
di akhir request. Di Vercel tiap instance hanya memegang beberapa koneksi.
"""
import contextlib
import contextvars
import os
import re
import sqlite3
import threading

DATABASE_URL = os.environ.get("DATABASE_URL", "").strip()
PG = bool(DATABASE_URL)
SQLITE_PATH = os.environ.get("MATHMAP_DB", "mathmap.db")
SCHEMA_VERSION = 7

# ---------------------------------------------------------------- skema

_SQLITE_SCHEMA = [
    """CREATE TABLE IF NOT EXISTS students (
        student_id TEXT PRIMARY KEY, name TEXT, baseline_completed INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, level TEXT)""",
    """CREATE TABLE IF NOT EXISTS mastery_records (
        student_id TEXT, concept TEXT, score REAL, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (student_id, concept))""",
    """CREATE TABLE IF NOT EXISTS attempt_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT, student_id TEXT, concept TEXT, is_correct INTEGER,
        misconception_code TEXT, score_before REAL, score_after REAL, is_baseline_test INTEGER DEFAULT 0,
        timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP, soal_id TEXT)""",
    """CREATE TABLE IF NOT EXISTS goals (
        student_id TEXT PRIMARY KEY, target_concept TEXT, description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, goal_type TEXT, study_minutes INTEGER,
        exam TEXT, study_days INTEGER, plan_start TEXT)""",
    """CREATE TABLE IF NOT EXISTS baseline_sessions (
        session_id TEXT PRIMARY KEY, student_id TEXT, plan TEXT, result TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, submitted_at TIMESTAMP)""",
    """CREATE TABLE IF NOT EXISTS nav_chats (
        chat_id TEXT PRIMARY KEY, student_id TEXT, title TEXT, messages TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        pinned INTEGER DEFAULT 0)""",
    """CREATE TABLE IF NOT EXISTS lessons (
        concept TEXT PRIMARY KEY, body TEXT NOT NULL, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)""",
    """CREATE TABLE IF NOT EXISTS rate_counters (
        bucket TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0, expires INTEGER NOT NULL)""",
    """CREATE TABLE IF NOT EXISTS accounts (
        account_id TEXT PRIMARY KEY, google_sub TEXT UNIQUE, email TEXT, name TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, picture TEXT)""",
    """CREATE TABLE IF NOT EXISTS llm_usage (
        id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        student_id TEXT, feature TEXT, model TEXT, prompt_tokens INTEGER DEFAULT 0,
        completion_tokens INTEGER DEFAULT 0, cached_tokens INTEGER DEFAULT 0, cost_usd REAL DEFAULT 0,
        from_cache INTEGER DEFAULT 0, ok INTEGER DEFAULT 1, latency_ms INTEGER, error TEXT)""",
    "CREATE INDEX IF NOT EXISTS llm_usage_time ON llm_usage (created_at)",
    "CREATE INDEX IF NOT EXISTS llm_usage_student ON llm_usage (student_id, created_at)",
    """CREATE TABLE IF NOT EXISTS reports (
        id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        student_id TEXT, kind TEXT, reason TEXT, message TEXT, ref TEXT, ctx TEXT, status TEXT DEFAULT 'new')""",
    "CREATE INDEX IF NOT EXISTS reports_time ON reports (created_at)",
    """CREATE TABLE IF NOT EXISTS tutor_cache (
        ckey TEXT PRIMARY KEY, reply TEXT NOT NULL, followups TEXT, model TEXT,
        hits INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP)""",
    """CREATE TABLE IF NOT EXISTS rate_windows (
        student_id TEXT, pocket TEXT, start_at INTEGER NOT NULL, PRIMARY KEY (student_id, pocket))""",
]

_SQLITE_ADD = [("students", "level TEXT"), ("attempt_log", "soal_id TEXT"), ("goals", "goal_type TEXT"),
               ("goals", "study_minutes INTEGER"), ("goals", "exam TEXT"), ("goals", "study_days INTEGER"),
               ("goals", "plan_start TEXT"), ("accounts", "picture TEXT"), ("nav_chats", "pinned INTEGER DEFAULT 0")]

# Di Postgres kolom waktu dibuat TEXT "YYYY-MM-DD HH:MM:SS" (UTC) agar hasilnya persis
# sama dengan SQLite; kode aplikasi (mis. _ts) tidak perlu diubah.
_NOW = "to_char(now() AT TIME ZONE 'UTC','YYYY-MM-DD HH24:MI:SS')"
_PG_SCHEMA = [
    f"""CREATE TABLE IF NOT EXISTS students (
        student_id TEXT PRIMARY KEY, name TEXT, baseline_completed INTEGER DEFAULT 0,
        created_at TEXT DEFAULT ({_NOW}), level TEXT)""",
    f"""CREATE TABLE IF NOT EXISTS mastery_records (
        student_id TEXT, concept TEXT, score DOUBLE PRECISION, updated_at TEXT DEFAULT ({_NOW}),
        PRIMARY KEY (student_id, concept))""",
    f"""CREATE TABLE IF NOT EXISTS attempt_log (
        id BIGSERIAL PRIMARY KEY, student_id TEXT, concept TEXT, is_correct INTEGER,
        misconception_code TEXT, score_before DOUBLE PRECISION, score_after DOUBLE PRECISION,
        is_baseline_test INTEGER DEFAULT 0, timestamp TEXT DEFAULT ({_NOW}), soal_id TEXT)""",
    "CREATE INDEX IF NOT EXISTS attempt_log_student ON attempt_log (student_id)",
    f"""CREATE TABLE IF NOT EXISTS goals (
        student_id TEXT PRIMARY KEY, target_concept TEXT, description TEXT,
        created_at TEXT DEFAULT ({_NOW}), goal_type TEXT, study_minutes INTEGER,
        exam TEXT, study_days INTEGER, plan_start TEXT)""",
    f"""CREATE TABLE IF NOT EXISTS baseline_sessions (
        seq BIGSERIAL, session_id TEXT PRIMARY KEY, student_id TEXT, plan TEXT, result TEXT,
        created_at TEXT DEFAULT ({_NOW}), submitted_at TEXT)""",
    "CREATE INDEX IF NOT EXISTS baseline_sessions_student ON baseline_sessions (student_id)",
    f"""CREATE TABLE IF NOT EXISTS nav_chats (
        seq BIGSERIAL, chat_id TEXT PRIMARY KEY, student_id TEXT, title TEXT, messages TEXT,
        created_at TEXT DEFAULT ({_NOW}), updated_at TEXT DEFAULT ({_NOW}))""",
    "CREATE INDEX IF NOT EXISTS nav_chats_student ON nav_chats (student_id)",
    f"""CREATE TABLE IF NOT EXISTS lessons (
        concept TEXT PRIMARY KEY, body TEXT NOT NULL, created_at TEXT DEFAULT ({_NOW}))""",
    """CREATE TABLE IF NOT EXISTS rate_counters (
        bucket TEXT PRIMARY KEY, n INTEGER NOT NULL DEFAULT 0, expires BIGINT NOT NULL)""",
    f"""CREATE TABLE IF NOT EXISTS accounts (
        account_id TEXT PRIMARY KEY, google_sub TEXT UNIQUE, email TEXT, name TEXT,
        created_at TEXT DEFAULT ({_NOW}), picture TEXT)""",
    f"""CREATE TABLE IF NOT EXISTS llm_usage (
        id BIGSERIAL PRIMARY KEY, created_at TEXT DEFAULT ({_NOW}),
        student_id TEXT, feature TEXT, model TEXT, prompt_tokens INTEGER DEFAULT 0,
        completion_tokens INTEGER DEFAULT 0, cached_tokens INTEGER DEFAULT 0, cost_usd DOUBLE PRECISION DEFAULT 0,
        from_cache INTEGER DEFAULT 0, ok INTEGER DEFAULT 1, latency_ms INTEGER, error TEXT)""",
    "CREATE INDEX IF NOT EXISTS llm_usage_time ON llm_usage (created_at)",
    "CREATE INDEX IF NOT EXISTS llm_usage_student ON llm_usage (student_id, created_at)",
    f"""CREATE TABLE IF NOT EXISTS reports (
        id BIGSERIAL PRIMARY KEY, created_at TEXT DEFAULT ({_NOW}),
        student_id TEXT, kind TEXT, reason TEXT, message TEXT, ref TEXT, ctx TEXT, status TEXT DEFAULT 'new')""",
    "CREATE INDEX IF NOT EXISTS reports_time ON reports (created_at)",
    """CREATE TABLE IF NOT EXISTS tutor_cache (
        ckey TEXT PRIMARY KEY, reply TEXT NOT NULL, followups TEXT, model TEXT,
        hits INTEGER DEFAULT 0, created_at TEXT DEFAULT CURRENT_TIMESTAMP)""",
    """CREATE TABLE IF NOT EXISTS rate_windows (
        student_id TEXT, pocket TEXT, start_at BIGINT NOT NULL, PRIMARY KEY (student_id, pocket))""",
    "ALTER TABLE accounts ADD COLUMN IF NOT EXISTS picture TEXT",
    "ALTER TABLE nav_chats ADD COLUMN IF NOT EXISTS pinned INTEGER DEFAULT 0",
]

# ---------------------------------------------------------------- penerjemah SQL (SQLite -> Postgres)

_RE_OR_IGNORE = re.compile(r"^\s*INSERT\s+OR\s+IGNORE\s+INTO", re.I)
_RE_ROWID = re.compile(r"\browid\b", re.I)
_RE_NOW = re.compile(r"\bCURRENT_TIMESTAMP\b", re.I)
_cache = {}


def to_pg(sql):
    out = _cache.get(sql)
    if out is None:
        out = sql.replace("%", "%%").replace("?", "%s")
        out = _RE_ROWID.sub("seq", out)
        out = _RE_NOW.sub(_NOW, out)
        if _RE_OR_IGNORE.match(out):
            out = _RE_OR_IGNORE.sub("INSERT INTO", out, count=1).rstrip().rstrip(";") + " ON CONFLICT DO NOTHING"
        _cache[sql] = out
    return out


# ---------------------------------------------------------------- Postgres: pool + koneksi per request

_pool = None
_pool_lock = threading.Lock()
_schema_ready = False
_holder = contextvars.ContextVar("mm_db_holder", default=None)
_local = threading.local()  # untuk skrip / tes di luar request


def _get_pool():
    global _pool
    if _pool is None:
        with _pool_lock:
            if _pool is None:
                from psycopg_pool import ConnectionPool
                p = ConnectionPool(
                    DATABASE_URL, min_size=0, max_size=int(os.environ.get("DB_POOL_MAX", "3")),
                    kwargs={"prepare_threshold": None},  # wajib untuk pooler Neon (pgbouncer)
                    check=ConnectionPool.check_connection,  # buang koneksi basi (Neon tidur setelah 5 menit)
                    max_lifetime=300, timeout=15, open=False)
                p.open()
                _pool = p
    return _pool


def _ensure_schema(c):
    global _schema_ready
    if _schema_ready:
        return
    cur = c.cursor()
    cur.execute("SELECT to_regclass('public.schema_meta')")
    ok = False
    if cur.fetchone()[0]:
        cur.execute("SELECT version FROM schema_meta")
        r = cur.fetchone()
        ok = bool(r) and r[0] >= SCHEMA_VERSION
    c.commit()
    if not ok:
        try:
            cur.execute("SELECT pg_advisory_xact_lock(727001)")  # dua instance baru tidak saling tabrakan
            for s in _PG_SCHEMA:
                cur.execute(s)
            cur.execute("CREATE TABLE IF NOT EXISTS schema_meta (version INTEGER)")
            cur.execute("DELETE FROM schema_meta")
            cur.execute("INSERT INTO schema_meta VALUES (%s)", (SCHEMA_VERSION,))
            c.commit()
        except Exception:
            c.rollback()
            raise
    _schema_ready = True


def _checkout():
    c = _get_pool().getconn()
    try:
        _ensure_schema(c)
    except Exception:
        _get_pool().putconn(c)
        raise
    return c


def _current():
    h = _holder.get()
    if h is not None:
        if h["c"] is None:
            h["c"] = _checkout()
        return h["c"]
    c = getattr(_local, "c", None)  # di luar request: satu koneksi per thread
    if c is None or c.closed:
        c = _local.c = _checkout()
    return c


def release(h):
    c = h["c"]
    h["c"] = None
    if c is not None:
        _get_pool().putconn(c)  # pool otomatis rollback kalau transaksi masih terbuka


@contextlib.contextmanager
def scope():
    """Seperti satu request: koneksi dipinjam saat dibutuhkan dan dikembalikan di akhir.
    Dipakai oleh tes dan skrip yang berjalan bersamaan (thread)."""
    if not PG:
        yield
        return
    h = {"c": None}
    tok = _holder.set(h)
    try:
        yield
    finally:
        _holder.reset(tok)
        release(h)


class ScopeMiddleware:
    """Pure ASGI: membuka 'wadah' koneksi per request dan mengembalikannya di akhir."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if not PG or scope["type"] != "http":
            return await self.app(scope, receive, send)
        h = {"c": None}
        tok = _holder.set(h)
        try:
            await self.app(scope, receive, send)
        finally:
            _holder.reset(tok)
            if h["c"] is not None:
                from starlette.concurrency import run_in_threadpool
                await run_in_threadpool(release, h)


# ---------------------------------------------------------------- antarmuka yang dipakai kode lain

class _PgCursor:
    def __init__(self, raw):
        self._c = raw

    def execute(self, sql, params=()):
        self._c.execute(to_pg(sql), params)
        return self

    def executemany(self, sql, seq):
        self._c.executemany(to_pg(sql), seq)
        return self

    def __iter__(self):
        return iter(self._c)

    def __getattr__(self, name):
        return getattr(self._c, name)


class _PgConn:
    def cursor(self):
        return _PgCursor(_current().cursor())

    def commit(self):
        _current().commit()

    def rollback(self):
        _current().rollback()


_sq = threading.local()  # satu koneksi SQLite per thread: aman untuk request bersamaan
_sqlite_ready = False
_sqlite_lock = threading.Lock()


def _get_sqlite():
    global _sqlite_ready
    c = getattr(_sq, "c", None)
    if c is None:
        c = _sq.c = sqlite3.connect(SQLITE_PATH, timeout=10)
    if not _sqlite_ready:
        with _sqlite_lock:
            if not _sqlite_ready:
                cur = c.cursor()
                for s in _SQLITE_SCHEMA:
                    cur.execute(s)
                for t, col in _SQLITE_ADD:  # file lama dari versi sebelumnya
                    try:
                        cur.execute(f"ALTER TABLE {t} ADD COLUMN {col}")
                    except sqlite3.OperationalError:
                        pass
                c.commit()
                _sqlite_ready = True
    return c


class _SqliteConn:
    def cursor(self):
        return _get_sqlite().cursor()

    def commit(self):
        _get_sqlite().commit()

    def rollback(self):
        _get_sqlite().rollback()


conn = _PgConn() if PG else _SqliteConn()


def get_or_create_student(student_id):
    cur = conn.cursor()
    cur.execute("INSERT OR IGNORE INTO students (student_id) VALUES (?)", (student_id,))
    conn.commit()


def init():
    """Buat tabel sekarang (dipakai `python -m app.db` saat deploy pertama)."""
    conn.cursor().execute("SELECT 1")
    conn.commit()


if __name__ == "__main__":
    init()
    print("Database siap:", "PostgreSQL" if PG else SQLITE_PATH)
