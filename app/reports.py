"""Laporan dan masukan dari pengguna (tabel reports).

Jenis: question (soal bermasalah), tutor (jawaban tutor buruk), bug, idea.
Tidak memanggil LLM dan tidak memakan kuota AI. Pagar sederhana: maksimal 10 laporan per jam
per pengguna supaya kotak masuk tidak dibanjiri.
"""
import json
import time

from fastapi import APIRouter, Depends, Request
from pydantic import BaseModel

from app.auth import owner, student_of
from app.db import conn
from app.ratelimit import client_ip

router = APIRouter(prefix="/api", dependencies=[Depends(owner)])

KINDS = {"question", "tutor", "bug", "idea", "lesson"}
PER_HOUR = 10


class ReportReq(BaseModel):
    kind: str = "bug"
    reason: str = ""
    message: str = ""
    ref: str = ""
    ctx: dict = {}


@router.post("/report")
def report(req: ReportReq, request: Request):
    sid = student_of(request) or f"anon:{client_ip(request)}"
    kind = req.kind if req.kind in KINDS else "bug"
    msg = (req.message or "").strip()[:800]
    reason = (req.reason or "").strip()[:80]
    if kind in ("bug", "idea") and len(msg) < 3:
        return {"ok": False, "error": "empty", "reply": "Please add a short description."}
    cut = time.strftime("%Y-%m-%d %H:%M:%S", time.gmtime(time.time() - 3600))
    cur = conn.cursor()
    cur.execute("SELECT COUNT(*) FROM reports WHERE student_id=? AND created_at>=?", (sid[:64], cut))
    if (cur.fetchone() or [0])[0] >= PER_HOUR:
        return {"ok": False, "error": "too_many", "reply": "You have sent a lot of reports. Please try again later."}
    try:
        ctx = json.dumps(req.ctx or {}, ensure_ascii=False)[:2500]
    except Exception:
        ctx = "{}"
    cur.execute("INSERT INTO reports (student_id, kind, reason, message, ref, ctx) VALUES (?,?,?,?,?,?)",
                (sid[:64], kind, reason, msg, (req.ref or "")[:80], ctx))
    conn.commit()
    return {"ok": True}
