"""Eksperimen: apakah MathMap muat di Cloudflare Workers paket gratis (CPU 10 ms per request)?

Endpoint:
  GET  /                       ->  minimal, hanya FastAPI (pembanding paling ringan)
  POST /api/spike/start        ->  pilih 10 soal + acak opsi (beban nyata MathMap)
  POST /api/spike/submit       ->  nilai jawaban (beban nyata MathMap)
  GET  /api/spike/full-cycle   ->  start + submit sekali jalan (untuk uji beban berulang)

Angka yang menentukan lulus atau tidak adalah CPU time di dashboard Cloudflare,
BUKAN waktu yang dilaporkan kode ini. Lihat README.md di folder ini.
"""
import time

from fastapi import FastAPI
from pydantic import BaseModel
from workers import asgi

import logic

app = FastAPI(title="MathMap spike")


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


Default = asgi.entrypoint(app)
