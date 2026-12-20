from fastapi import FastAPI

from app.db import ScopeMiddleware

app = FastAPI(title="MathMap AI")
app.add_middleware(ScopeMiddleware)

import os
from fastapi import Request
from app.ratelimit import guard, client_ip, router as usage_router

# Pembatas pemakaian ada di app/ratelimit.py dan dipanggil langsung di tiap
# endpoint yang memanggil LLM (tutor, lesson, navigator).

if os.environ.get("DEBUG_WHOAMI") == "1":
    # Hanya untuk memeriksa pengaturan TRUSTED_PROXY_HOPS setelah deploy. Matikan setelahnya.
    @app.get("/api/_whoami")
    def whoami(request: Request):
        return {"ip_used": client_ip(request),
                "x_forwarded_for": request.headers.get("x-forwarded-for", ""),
                "direct_peer": request.client.host if request.client else None}


@app.get("/health")
def health():
    return {"status": "MathMap AI jalan"}


from app.studentdata import get_mastery_map, get_goal
from app.auth import owner, router as auth_router
from fastapi import Depends


@app.get("/api/mastery/{student_id}", dependencies=[Depends(owner)])
def mastery(student_id: str):
    return {
        "student_id": student_id,
        "mastery": get_mastery_map(student_id),
        "goal": get_goal(student_id)
    }


from fastapi.staticfiles import StaticFiles

from app.baseline import router as baseline_router
from app.examprep import router as examprep_router
from app.navigator import router as navigator_router
from app.readings import router as readings_router
from app.navchats import router as navchats_router
from app.reports import router as reports_router
app.include_router(auth_router)
app.include_router(baseline_router)
app.include_router(examprep_router)
app.include_router(navigator_router)
app.include_router(readings_router)
app.include_router(navchats_router)
app.include_router(reports_router)
app.include_router(usage_router)
# Di Vercel, isi folder public/ disajikan langsung oleh CDN (jangan di-mount).
# Mount ini hanya untuk menjalankan di laptop / server biasa.
if not os.environ.get("VERCEL") and os.path.isdir("public"):
    app.mount("/", StaticFiles(directory="public", html=True), name="static")
