from fastapi import FastAPI
from pydantic import BaseModel
from app.agent import run_agent_turn

app = FastAPI(title="MathMap AI")

import os
from fastapi import Request
from app.ratelimit import guard, client_ip

# Pembatas pemakaian ada di app/ratelimit.py dan dipanggil langsung di tiap
# endpoint yang memanggil LLM (tutor, lesson, navigator, agent).

if os.environ.get("DEBUG_WHOAMI") == "1":
    # Hanya untuk memeriksa pengaturan TRUSTED_PROXY_HOPS setelah deploy. Matikan setelahnya.
    @app.get("/api/_whoami")
    def whoami(request: Request):
        return {"ip_used": client_ip(request),
                "x_forwarded_for": request.headers.get("x-forwarded-for", ""),
                "direct_peer": request.client.host if request.client else None}


class ChatRequest(BaseModel):
    student_id: str
    message: str
    history: list = []


@app.get("/health")
def health():
    return {"status": "MathMap AI jalan"}


@app.post("/api/agent/chat")
def chat(req: ChatRequest, request: Request):
    blocked = guard(request, req.student_id, 3)
    if blocked:
        return blocked
    full_message = f"[student_id: {req.student_id}] {req.message}"
    reply, updated_history = run_agent_turn(full_message, req.history, req.student_id)
    return {"reply": reply, "history": updated_history}


from app.tools import get_mastery_map, get_goal


@app.get("/api/mastery/{student_id}")
def mastery(student_id: str):
    return {
        "student_id": student_id,
        "mastery": get_mastery_map(student_id),
        "goal": get_goal(student_id)
    }


from fastapi.staticfiles import StaticFiles

from app.baseline import router as baseline_router
from app.navigator import router as navigator_router
from app.navchats import router as navchats_router
app.include_router(baseline_router)
app.include_router(navigator_router)
app.include_router(navchats_router)
app.mount("/", StaticFiles(directory="static", html=True), name="static")
