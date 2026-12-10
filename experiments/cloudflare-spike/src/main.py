"""Eksperimen: apakah MathMap muat di Cloudflare Workers paket gratis (CPU 10 ms per request)?

Putaran 1 (logika inti, tanpa database):
  GET  /                       minimal, hanya FastAPI (pembanding paling ringan)
  POST /api/spike/start        pilih 10 soal + acak opsi
  POST /api/spike/submit       nilai jawaban
  GET  /api/spike/full-cycle   start + submit sekali jalan

Putaran 2 (database dan login):
  POST /api/spike/login        verifikasi ID token RS256 (seperti Google) lalu terbitkan token sesi
  GET  /api/spike/auth         hanya verifikasi token sesi (dipakai di SETIAP request)
  GET  /api/spike/db           token sesi + 1 INSERT + 1 SELECT ke D1
  POST /api/spike/real         token sesi + SELECT + pilih 10 soal + INSERT: mirip request asli

Angka yang menentukan lulus atau tidak adalah CPU time di Cloudflare, BUKAN waktu yang
dilaporkan kode ini. Lihat README.md di folder ini.
"""
import time

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from workers import asgi

import logic
import spike_auth
import spike_db
import token_data

app = FastAPI(title="MathMap spike")

# Rahasia sesi KHUSUS eksperimen. Di aplikasi asli rahasia ini disimpan sebagai secret Cloudflare.
SESSION_SECRET = b"spike-only-not-a-real-secret"
SESSION_SECONDS = 3600


@app.exception_handler(Exception)
async def _semua_error(request: Request, exc: Exception):
    # Agar kegagalan (misal D1 belum terpasang) terlihat jelas di hasil uji, bukan "500" kosong.
    return JSONResponse({"error": type(exc).__name__, "detail": str(exc)[:300]}, status_code=500)


def current_uid(authorization: str = Header(default="")):
    token = authorization.removeprefix("Bearer ").strip()
    claims = spike_auth.hs256_verify(token, SESSION_SECRET)
    if not claims:
        raise HTTPException(status_code=401, detail="token tidak valid")
    return claims["sub"]


# ---------- Putaran 1 ----------
class SubmitReq(BaseModel):
    items: list
    answers: dict


@app.get("/")
def root():
    return {"ok": True, "bank_questions": len(logic.QBY)}


@app.post("/api/spike/start")
def start():
    t = time.perf_counter()
    out = logic.start()
    out["app_ms"] = round((time.perf_counter() - t) * 1000, 2)  # perkiraan kasar, bisa tidak akurat di Workers
    return out


@app.post("/api/spike/submit")
def submit(req: SubmitReq):
    t = time.perf_counter()
    out = logic.submit(req.items, req.answers)
    out["app_ms"] = round((time.perf_counter() - t) * 1000, 2)
    return out


@app.get("/api/spike/full-cycle")
def full_cycle():
    s = logic.start()
    answers = {i["id"]: 0 for i in s["items"]}
    r = logic.submit(s["items"], answers)
    return {"questions": len(s["questions"]), "concepts": len(r["concepts"])}


# ---------- Putaran 2 ----------
@app.post("/api/spike/login")
def login():
    claims = spike_auth.rs256_verify_jwt(token_data.ID_TOKEN, token_data.N, token_data.E)
    if not claims:
        raise HTTPException(status_code=401, detail="ID token tidak valid")
    token = spike_auth.hs256_sign(
        {"sub": claims["sub"], "exp": int(time.time()) + SESSION_SECONDS}, SESSION_SECRET)
    return {"token": token, "uid": claims["sub"]}


@app.get("/api/spike/auth")
def auth_only(uid: str = Depends(current_uid)):
    return {"uid": uid}


@app.get("/api/spike/db")
async def db_only(request: Request, uid: str = Depends(current_uid)):
    db = request.scope["env"].DB
    await spike_db.ensure_schema(db)
    await spike_db.add_attempt(db, uid, 1)
    n, ok = await spike_db.count_attempts(db, uid)
    return {"uid": uid, "attempts": n, "correct": ok}


@app.post("/api/spike/real")
async def real(request: Request, uid: str = Depends(current_uid)):
    db = request.scope["env"].DB
    await spike_db.ensure_schema(db)
    before, _ = await spike_db.count_attempts(db, uid)   # baca riwayat siswa
    session = logic.start()                               # pilih dan acak soal
    await spike_db.add_attempt(db, uid, 0)                # simpan sesi baru
    return {"uid": uid, "history": before, "questions": len(session["questions"])}


Default = asgi.entrypoint(app)
