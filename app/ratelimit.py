"""Pembatas pemakaian (rate limit) untuk endpoint yang memanggil LLM.

Aturan (semua bisa diubah lewat environment variable, tanpa ubah kode):
  - Per siswa  : RL_STUDENT_PER_HOUR (20) dan RL_STUDENT_PER_DAY (60)  -> kuota utama
  - Per IP     : RL_IP_PER_HOUR (150)                                   -> pagar longgar
                 (wifi sekolah / jaringan seluler bisa berbagi satu IP)
  - Seluruh app: RL_GLOBAL_PER_DAY (3000)                               -> rem darurat biaya

Satuan = "poin". Tutor = 1 poin. Navigator = 3 poin (satu pesan bisa memanggil
LLM sampai beberapa kali). Cek per siswa dan per IP dilakukan lebih dulu, jadi
satu orang tidak bisa menghabiskan plafon global untuk semua orang.

IP klien: TRUSTED_PROXY_HOPS (default 1) = berapa lapis proxy tepercaya di depan
app. Alamat diambil dari kanan header X-Forwarded-For, karena bagian kiri bisa
dipalsukan oleh client. Cara memeriksanya ada di README (bagian "Rate limit").

Penghitung disimpan di database (tabel rate_counters) dengan jendela tetap per jam /
per hari (UTC), jadi berlaku untuk semua instance server dan tahan restart.
Percobaan yang ditolak tidak memakan kuota.
"""
import os
import time

from fastapi import Request
from fastapi.responses import JSONResponse

from app.auth import is_guest, student_of
from app.db import conn

HOUR, DAY = 3600, 86400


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


def client_ip(request: Request) -> str:
    """IP asli klien. Pakai entri X-Forwarded-For dari KANAN (ditambahkan proxy kita)."""
    hops = _int_env("TRUSTED_PROXY_HOPS", 1)
    parts = [p.strip() for p in request.headers.get("x-forwarded-for", "").split(",") if p.strip()]
    if hops > 0 and len(parts) >= hops:
        return parts[-hops]
    return request.client.host if request.client else "unknown"


class RateLimiter:
    """Penghitung disimpan di database (tabel rate_counters), jadi sama untuk semua
    instance server dan tidak hilang saat restart. Jendelanya tetap (per jam / per hari
    UTC): hitungan mulai dari nol di awal tiap jam / hari."""

    def __init__(self):
        self._calls = 0

    @staticmethod
    def _buckets(ip, student, now, guest=False):
        h, d = int(now // HOUR), int(now // DAY)
        f = _float_env("RL_GUEST_FACTOR", 0.5) if guest else 1.0  # tamu: kuota lebih kecil
        sh = max(1, int(_int_env("RL_STUDENT_PER_HOUR", 20) * f))
        sd = max(1, int(_int_env("RL_STUDENT_PER_DAY", 60) * f))
        # (kunci, batas, alasan, akhir_jendela)
        return [
            (f"sh:{student}:{h}", sh, "student_hour", (h + 1) * HOUR),
            (f"sd:{student}:{d}", sd, "student_day", (d + 1) * DAY),
            (f"ip:{ip}:{h}", _int_env("RL_IP_PER_HOUR", 150), "ip", (h + 1) * HOUR),
            (f"g:{d}", _int_env("RL_GLOBAL_PER_DAY", 3000), "global", (d + 1) * DAY),
        ]

    def check(self, ip, student, cost=1, now=None, guest=False):
        """Kembalikan (True, None, 0) jika boleh, atau (False, alasan, detik_tunggu).

        Satu pernyataan SQL menambah keempat penghitung sekaligus. Kalau salah satu melewati
        batas, tambahan dibatalkan lagi supaya percobaan yang ditolak tidak memakan kuota."""
        now = time.time() if now is None else now
        bs = sorted(self._buckets(ip, student, now, guest))  # urutan tetap -> tidak saling kunci
        self._calls += 1
        cur = conn.cursor()
        if self._calls % 200 == 0:
            self._cleanup(now)
        vals = ",".join(["(?,?,?)"] * len(bs))
        params = []
        for key, _lim, _why, end in bs:
            params += [key, cost, int(end) + 3600]
        cur.execute(f"INSERT INTO rate_counters (bucket, n, expires) VALUES {vals} "
                    f"ON CONFLICT(bucket) DO UPDATE SET n = rate_counters.n + {int(cost)} RETURNING bucket, n",
                    params)
        now_n = dict(cur.fetchall())
        over = {why: end for key, lim, why, end in bs if now_n[key] > lim}
        if not over:
            conn.commit()
            return True, None, 0
        cur.execute("UPDATE rate_counters SET n = n - ? WHERE bucket IN (%s)" % ",".join("?" * len(bs)),
                    [cost] + [b[0] for b in bs])
        conn.commit()
        # Urutan penting: siswa dan IP dilaporkan dulu, global terakhir.
        for why in ("student_hour", "student_day", "ip", "global"):
            if why in over:
                return False, why, max(1, int(over[why] - now) + 1)

    def _cleanup(self, now=None):
        """Hapus penghitung yang jendelanya sudah lewat."""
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

_MESSAGES = {
    "student_hour": "You've reached the hourly limit for the tutor and navigator. Please try again in {wait}.",
    "student_day": "You've reached today's limit for the tutor and navigator. Please come back tomorrow.",
    "ip": "There are a lot of requests from your network right now. Please try again in {wait}.",
    "global": "MathMap's AI helpers are very busy right now. Please try again a little later.",
}


def _wait_text(seconds):
    minutes = max(1, (seconds + 59) // 60)
    return f"{minutes} minute" + ("" if minutes == 1 else "s")


def guard(request: Request, student_id, cost=1):
    """Panggil di awal endpoint LLM. None = lanjut. Selain itu = kembalikan hasilnya.

    Bentuk jawaban sengaja berstatus 200 dengan kunci `reply`, `trace`, `actions`
    dan `error`, supaya tampilan (frontend) tetap menampilkan pesannya dan tidak
    error. Header Retry-After ikut dikirim untuk klien lain.
    """
    ip = client_ip(request)
    mine = student_of(request)  # identitas dari cookie menang atas apa yang dikirim browser
    sid = mine or (student_id or "").strip()[:64] or f"anon:{ip}"
    ok, reason, wait = limiter.check(ip, sid, cost, guest=bool(mine) and is_guest(mine))
    if ok:
        return None
    msg = _MESSAGES[reason].format(wait=_wait_text(wait))
    return JSONResponse(
        {"reply": msg, "lesson": "", "trace": [], "actions": [],
         "error": "rate_limited", "reason": reason, "retry_after": wait},
        headers={"Retry-After": str(wait)},
    )
