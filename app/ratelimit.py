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

CATATAN: penghitung disimpan di memori, jadi ikut hilang saat server restart.
Nanti saat database sudah persisten, bagian `RateLimiter` ini diganti agar
menyimpan hitungan di database.
"""
import os
import threading
import time
from collections import defaultdict, deque

from fastapi import Request
from fastapi.responses import JSONResponse

HOUR, DAY = 3600, 86400


def _int_env(name, default):
    try:
        return max(0, int(os.environ.get(name, default)))
    except (TypeError, ValueError):
        return default


def client_ip(request: Request) -> str:
    """IP asli klien. Pakai entri X-Forwarded-For dari KANAN (ditambahkan proxy kita)."""
    hops = _int_env("TRUSTED_PROXY_HOPS", 1)
    parts = [p.strip() for p in request.headers.get("x-forwarded-for", "").split(",") if p.strip()]
    if hops > 0 and len(parts) >= hops:
        return parts[-hops]
    return request.client.host if request.client else "unknown"


class _Window:
    """Jendela geser: mencatat (waktu, poin) dan menjumlahkan yang masih berlaku."""

    def __init__(self, seconds):
        self.seconds = seconds
        self.items = deque()
        self.total = 0

    def prune(self, now):
        while self.items and now - self.items[0][0] >= self.seconds:
            self.total -= self.items.popleft()[1]

    def would_exceed(self, cost, limit):
        return self.total + cost > limit

    def retry_after(self, now):
        # Perkiraan: sampai catatan tertua kedaluwarsa (minimal 1 detik).
        if not self.items:
            return 1
        return max(1, int(self.items[0][0] + self.seconds - now) + 1)

    def add(self, now, cost):
        self.items.append((now, cost))
        self.total += cost


class RateLimiter:
    def __init__(self):
        self._lock = threading.Lock()
        self._ip = defaultdict(lambda: _Window(HOUR))
        self._stu_h = defaultdict(lambda: _Window(HOUR))
        self._stu_d = defaultdict(lambda: _Window(DAY))
        self._glob = _Window(DAY)
        self._calls = 0

    def check(self, ip, student, cost=1, now=None):
        """Kembalikan (True, None, 0) jika boleh, atau (False, alasan, detik_tunggu)."""
        now = time.time() if now is None else now
        lim_ip = _int_env("RL_IP_PER_HOUR", 150)
        lim_sh = _int_env("RL_STUDENT_PER_HOUR", 20)
        lim_sd = _int_env("RL_STUDENT_PER_DAY", 60)
        lim_g = _int_env("RL_GLOBAL_PER_DAY", 3000)
        with self._lock:
            self._calls += 1
            if self._calls % 500 == 0:
                self._cleanup(now)
            w_ip, w_sh, w_sd = self._ip[ip], self._stu_h[student], self._stu_d[student]
            for w in (w_ip, w_sh, w_sd, self._glob):
                w.prune(now)
            # Urutan penting: siswa dan IP dicek dulu, global terakhir.
            if w_sh.would_exceed(cost, lim_sh):
                return False, "student_hour", w_sh.retry_after(now)
            if w_sd.would_exceed(cost, lim_sd):
                return False, "student_day", w_sd.retry_after(now)
            if w_ip.would_exceed(cost, lim_ip):
                return False, "ip", w_ip.retry_after(now)
            if self._glob.would_exceed(cost, lim_g):
                return False, "global", self._glob.retry_after(now)
            for w in (w_ip, w_sh, w_sd, self._glob):
                w.add(now, cost)
            return True, None, 0

    def _cleanup(self, now):
        """Buang kunci yang sudah kosong supaya memori tidak membengkak."""
        for table in (self._ip, self._stu_h, self._stu_d):
            for key in list(table.keys()):
                table[key].prune(now)
                if not table[key].items:
                    del table[key]

    def reset(self):
        self.__init__()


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
    sid = (student_id or "").strip()[:64] or f"anon:{ip}"
    ok, reason, wait = limiter.check(ip, sid, cost)
    if ok:
        return None
    msg = _MESSAGES[reason].format(wait=_wait_text(wait))
    return JSONResponse(
        {"reply": msg, "lesson": "", "trace": [], "actions": [],
         "error": "rate_limited", "reason": reason, "retry_after": wait},
        headers={"Retry-After": str(wait)},
    )
