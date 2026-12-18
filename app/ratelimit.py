"""Pembatas pemakaian berbasis ANGGARAN DOLAR (patch 0031).

Satuan bukan lagi "poin" tetapi biaya asli (USD) yang dicatat di tabel llm_usage oleh app/usage.py.
Setiap pengguna punya dua "kantong" terpisah, jadi Tutor yang ramai tidak menghabiskan jatah Navigator:
  tutor      : Tutor dan pelajaran yang dibuat LLM
  navigator  : Navigator

Tiap kantong punya dua batas (semua bisa diubah lewat environment variable, tanpa ubah kode):
  - jendela 5 jam yang dimulai sejak pesan berbiaya pertama (disimpan di tabel rate_windows). Habis =
    diblok sampai (awal jendela + 5 jam), seperti Claude. Lewat itu, hitungan kembali nol dan jendela
    baru mulai di pesan berikutnya.
  - batas harian (hari UTC, ganti hari pukul 07.00 WIB)

                      jendela 5 jam            harian
  Tutor      akun   RL_TUTOR_5H   = 0.020    RL_TUTOR_DAY = 0.050
  Navigator  akun   RL_NAV_5H     = 0.018    RL_NAV_DAY   = 0.036
  Tamu = akun x RL_GUEST_FACTOR (default 0.6; rencana turun ke 0.4 setelah masa penilaian)

Plafon seluruh app (jumlah biaya semua pengguna):
  RL_GLOBAL_DAY_USD   = 0.17   per hari (UTC)        ($5 / 30 hari)
  RL_GLOBAL_MONTH_USD = 5.0    per bulan (UTC)       rem terakhir
  RL_GUEST_POOL       = 0.5    bagian plafon harian yang boleh dipakai tamu (sisanya cadangan akun)
  RL_BOOST            = 1      pengali sementara untuk ketiganya, mis. 3 selama masa penilaian

Pagar tambahan (hitung permintaan, bukan biaya), disimpan di tabel rate_counters:
  RL_BURST_PER_MIN = 8     per pengguna per menit (mencegah banjir permintaan bersamaan sebelum biaya tercatat)
  RL_IP_PER_HOUR   = 150   per IP per jam (wifi sekolah berbagi IP, jadi longgar)

Pesan yang ditolak TIDAK memakan kuota apa pun: cek anggaran hanya membaca, dan penghitung
permintaan dikembalikan lagi kalau ditolak. Biaya baru tercatat setelah LLM menjawab, jadi satu
pesan terakhir boleh melewati batas sedikit.

IP klien: TRUSTED_PROXY_HOPS (default 1) = berapa lapis proxy tepercaya di depan app. Alamat
diambil dari kanan header X-Forwarded-For, karena bagian kiri bisa dipalsukan oleh client.
"""
import os
import time

from fastapi import APIRouter, Depends, Request
from fastapi.responses import JSONResponse

from app.auth import is_guest, owner, student_of
from app.db import conn

MINUTE, HOUR, DAY = 60, 3600, 86400
WINDOW = 5 * HOUR

POCKETS = ("tutor", "navigator")
_DEFAULT = {"tutor": (0.020, 0.050), "navigator": (0.018, 0.036)}
_ENV = {"tutor": ("RL_TUTOR_5H", "RL_TUTOR_DAY"), "navigator": ("RL_NAV_5H", "RL_NAV_DAY")}
WARN_PCT = 80


def _int_env(name, default):
    try:
        return max(0, int(os.environ.get(name, default)))
    except (TypeError, ValueError):
        return default


def _float_env(name, default):
    try:
        return max(0.0, float(os.environ.get(name, default)))
    except (TypeError, ValueError):
        return default


def pocket_of(feature):
    return "navigator" if feature == "navigator" else "tutor"


def budgets(pocket, guest):
    """(anggaran jendela 5 jam, anggaran harian) dalam USD."""
    d5, dd = _DEFAULT[pocket]
    e5, ed = _ENV[pocket]
    f = _float_env("RL_GUEST_FACTOR", 0.6) if guest else 1.0
    return _float_env(e5, d5) * f, _float_env(ed, dd) * f


def global_limits():
    boost = _float_env("RL_BOOST", 1.0) or 1.0
    return (_float_env("RL_GLOBAL_DAY_USD", 0.17) * boost,
            _float_env("RL_GLOBAL_MONTH_USD", 5.0) * boost,
            _float_env("RL_GUEST_POOL", 0.5))


def client_ip(request: Request) -> str:
    """IP asli klien. Pakai entri X-Forwarded-For dari KANAN (ditambahkan proxy kita)."""
    hops = _int_env("TRUSTED_PROXY_HOPS", 1)
    parts = [p.strip() for p in request.headers.get("x-forwarded-for", "").split(",") if p.strip()]
    if hops > 0 and len(parts) >= hops:
        return parts[-hops]
    return request.client.host if request.client else "unknown"


# ---------------------------------------------------------------- waktu

def _ts(epoch):
    return time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime(epoch))


def _epoch(ts):
    import calendar
    return calendar.timegm(time.strptime(str(ts)[:19], "%Y-%m-%d %H:%M:%S"))


def _month_start(now):
    return time.strftime("%Y-%m-01 00:00:00", time.gmtime(now))


def _next_month(now):
    t = time.gmtime(now)
    y, m = (t.tm_year + 1, 1) if t.tm_mon == 12 else (t.tm_year, t.tm_mon + 1)
    import calendar
    return calendar.timegm((y, m, 1, 0, 0, 0))


def human(seconds):
    """'3 hours 12 minutes' / '45 minutes'."""
    m = max(1, (int(seconds) + 59) // 60)
    h, m = divmod(m, 60)
    parts = []
    if h:
        parts.append(f"{h} hour" + ("" if h == 1 else "s"))
    if m and (h < 6):
        parts.append(f"{m} minute" + ("" if m == 1 else "s"))
    return " ".join(parts) or "1 minute"


# ---------------------------------------------------------------- anggaran per pengguna

_FEATURE_SQL = {"navigator": "feature = 'navigator'", "tutor": "feature <> 'navigator'"}


def evaluate(student, pocket, now=None, guest=None):
    """Keadaan anggaran satu pengguna di satu kantong. Hanya membaca database.

    Mengembalikan dict: pct (0-100), blocked, reason, reset_at (epoch detik, atau None),
    spent5, spentd, b5, bd."""
    now = time.time() if now is None else now
    guest = is_guest(student) if guest is None else guest
    b5, bd = budgets(pocket, guest)
    flt = _FEATURE_SQL[pocket]
    cur = conn.cursor()
    cur.execute("SELECT start_at FROM rate_windows WHERE student_id=? AND pocket=?", (student, pocket))
    r = cur.fetchone()
    start = int(r[0]) if r and now < int(r[0]) + WINDOW else None  # jendela masih berjalan?
    day0 = _ts(now - now % DAY)
    far = "9999-12-31 00:00:00"
    w0 = _ts(start) if start is not None else far
    cur.execute(f"SELECT COALESCE(SUM(CASE WHEN created_at>=? THEN cost_usd ELSE 0 END),0), "
                f"COALESCE(SUM(CASE WHEN created_at>=? THEN cost_usd ELSE 0 END),0) "
                f"FROM llm_usage WHERE student_id=? AND {flt} AND created_at>=?",
                (w0, day0, student, min(day0, w0)))
    s5, sd = cur.fetchone()
    s5, sd = float(s5 or 0), float(sd or 0)
    win_end = (start + WINDOW) if start is not None else None
    day_end = int(now - now % DAY) + DAY
    r5 = s5 / b5 if b5 > 0 else 1.0
    rd = sd / bd if bd > 0 else 1.0
    pct = int(min(100, round(100 * max(r5, rd))))
    reason, reset = None, win_end
    hit5, hitd = r5 >= 1.0, rd >= 1.0
    if hit5 or hitd:
        reason = "student_day" if hitd and (not hit5 or day_end > (win_end or 0)) else "student_window"
        reset = max([t for t in ((win_end if hit5 else None), (day_end if hitd else None)) if t])
        pct = 100
    elif rd > r5:
        reset = day_end
    return {"pct": pct, "blocked": reason is not None, "reason": reason, "reset_at": reset,
            "spent5": s5, "spentd": sd, "b5": b5, "bd": bd}


def touch_window(student, pocket, now=None):
    """Dipanggil setiap ada pemakaian berbiaya: kalau belum ada jendela 5 jam yang berjalan, jendela baru
    dimulai sekarang (seperti Claude: sejak pesan pertama). Jendela yang berjalan tidak diubah."""
    now = int(time.time() if now is None else now)
    cur = conn.cursor()
    cur.execute("INSERT INTO rate_windows (student_id, pocket, start_at) VALUES (?,?,?) "
                "ON CONFLICT(student_id, pocket) DO UPDATE SET start_at = "
                "CASE WHEN rate_windows.start_at + ? <= ? THEN ? ELSE rate_windows.start_at END",
                (student, pocket, now, WINDOW, now, now))
    conn.commit()


def snapshot(student, pocket, now=None):
    """Bentuk ringkas untuk klien (meter persentase)."""
    try:
        e = evaluate(student, pocket, now)
    except Exception as ex:  # meter tidak boleh merusak jawaban
        print("ratelimit: snapshot failed", repr(ex)[:120])
        return None
    return {"pocket": pocket, "pct": e["pct"], "warn": e["pct"] >= WARN_PCT, "blocked": e["blocked"],
            "reset_at": e["reset_at"] if e["pct"] >= WARN_PCT else None}


def global_state(now=None):
    """(biaya hari ini, biaya tamu hari ini, biaya bulan ini) seluruh app, dalam USD."""
    now = time.time() if now is None else now
    cur = conn.cursor()
    day0 = _ts(now - now % DAY)
    cur.execute("SELECT COALESCE(SUM(CASE WHEN created_at>=? THEN cost_usd ELSE 0 END),0), "
                "COALESCE(SUM(CASE WHEN created_at>=? AND substr(student_id,1,2)<>'u_' THEN cost_usd ELSE 0 END),0), "
                "COALESCE(SUM(cost_usd),0) FROM llm_usage WHERE created_at>=?", (day0, day0, _month_start(now)))
    d, g, m = cur.fetchone()
    return float(d or 0), float(g or 0), float(m or 0)


# ---------------------------------------------------------------- pagar hitung permintaan

class RateLimiter:
    """Pagar murah berbasis hitungan (bukan biaya), disimpan di database sehingga sama untuk semua
    instance server dan tahan restart: burst per pengguna per menit dan per IP per jam."""

    def __init__(self):
        self._calls = 0

    @staticmethod
    def _buckets(ip, student, now):
        mi, h = int(now // MINUTE), int(now // HOUR)
        return [
            (f"rb:{student}:{mi}", _int_env("RL_BURST_PER_MIN", 8), "burst", (mi + 1) * MINUTE),
            (f"ip:{ip}:{h}", _int_env("RL_IP_PER_HOUR", 150), "ip", (h + 1) * HOUR),
        ]

    def check(self, ip, student, now=None):
        """(True, None, 0) kalau boleh, atau (False, alasan, detik_tunggu). Penolakan tidak memakan kuota."""
        now = time.time() if now is None else now
        bs = sorted(self._buckets(ip, student, now))
        self._calls += 1
        cur = conn.cursor()
        if self._calls % 200 == 0:
            self._cleanup(now)
        vals = ",".join(["(?,?,?)"] * len(bs))
        params = []
        for key, _lim, _why, end in bs:
            params += [key, 1, int(end) + 3600]
        cur.execute(f"INSERT INTO rate_counters (bucket, n, expires) VALUES {vals} "
                    f"ON CONFLICT(bucket) DO UPDATE SET n = rate_counters.n + 1 RETURNING bucket, n", params)
        now_n = dict(cur.fetchall())
        over = {why: end for key, lim, why, end in bs if now_n[key] > lim}
        if not over:
            conn.commit()
            return True, None, 0
        cur.execute("UPDATE rate_counters SET n = n - 1 WHERE bucket IN (%s)" % ",".join("?" * len(bs)),
                    [b[0] for b in bs])
        conn.commit()
        for why in ("burst", "ip"):
            if why in over:
                return False, why, max(1, int(over[why] - now) + 1)

    def _cleanup(self, now=None):
        now = time.time() if now is None else now
        cur = conn.cursor()
        cur.execute("DELETE FROM rate_counters WHERE expires < ?", (int(now),))
        conn.commit()

    def reset(self):
        cur = conn.cursor()
        cur.execute("DELETE FROM rate_counters")
        conn.commit()
        self._calls = 0


limiter = RateLimiter()

_POCKET_NAME = {"tutor": "tutor help", "navigator": "Navigator messages"}


def _message(reason, pocket, wait):
    w = human(wait)
    if reason in ("student_window", "student_day"):
        return f"You've used all of your {_POCKET_NAME[pocket]} for now. It resets in about {w}."
    return {
        "burst": "You're sending messages very quickly. Wait a few seconds and try again.",
        "ip": f"There are a lot of requests from your network right now. Please try again in {w}.",
        "guest_pool": f"Guest AI help has reached today's limit. It resets in about {w}.",
        "global": f"MathMap's AI helpers have reached today's limit. It resets in about {w}.",
        "global_month": "MathMap's AI helpers have reached this month's limit. Please come back next month.",
    }[reason]


def _refuse(reason, pocket, reset_at, now, student=None):
    wait = max(1, int(reset_at - now))
    msg = _message(reason, pocket, wait)
    snap = {"pocket": pocket, "pct": 100, "warn": True, "blocked": True, "reset_at": int(reset_at)}
    return JSONResponse(
        {"reply": msg, "lesson": "", "trace": [], "actions": [], "error": "rate_limited", "reason": reason,
         "retry_after": wait, "reset_at": int(reset_at), "wait_text": human(wait), "usage": snap},
        headers={"Retry-After": str(wait)})


def guard(request: Request, student_id, pocket="tutor", now=None):
    """Panggil di awal endpoint LLM. None = lanjut. Selain itu = kembalikan hasilnya.

    Bentuk jawaban sengaja berstatus 200 dengan kunci `reply`, `trace`, `actions` dan `error`,
    supaya tampilan (frontend) tetap menampilkan pesannya dan tidak error. Header Retry-After ikut
    dikirim untuk klien lain."""
    pocket = pocket if pocket in POCKETS else "tutor"
    now = time.time() if now is None else now
    ip = client_ip(request)
    mine = student_of(request)  # identitas dari cookie menang atas apa yang dikirim browser
    sid = mine or (student_id or "").strip()[:64] or f"anon:{ip}"
    guest = is_guest(sid)
    # 1. anggaran pengguna (hanya membaca)
    e = evaluate(sid, pocket, now, guest)
    if e["blocked"]:
        return _refuse(e["reason"], pocket, e["reset_at"], now)
    # 2. plafon seluruh app
    day_cap, month_cap, pool = global_limits()
    day_s, guest_s, month_s = global_state(now)
    day_end = int(now - now % DAY) + DAY
    if month_s >= month_cap:
        return _refuse("global_month", pocket, _next_month(now), now)
    if day_s >= day_cap:
        return _refuse("global", pocket, day_end, now)
    if guest and guest_s >= day_cap * pool:
        return _refuse("guest_pool", pocket, day_end, now)
    # 3. pagar hitung permintaan (satu-satunya langkah yang menulis, jadi dilakukan terakhir)
    ok, reason, wait = limiter.check(ip, sid, now)
    if not ok:
        return _refuse(reason, pocket, now + wait, now)
    return None


# ---------------------------------------------------------------- endpoint meter

router = APIRouter(prefix="/api", dependencies=[Depends(owner)])


@router.get("/usage")
def usage_meter(request: Request, pocket: str = "tutor"):
    """Persentase pemakaian pengguna saat ini, untuk meter di sheet Tutor dan layar Navigator."""
    pocket = pocket if pocket in POCKETS else "tutor"
    sid = student_of(request)
    if not sid:
        return {"usage": None}
    return {"usage": snapshot(sid, pocket)}
