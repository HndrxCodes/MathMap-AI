"""Identitas pengguna: tamu (guest) dan akun Google.

Alur:
  1. Browser memanggil GET /api/me. Server membuat sesi tamu (cookie bertanda tangan, HttpOnly)
     dan mengembalikan student_id miliknya.
  2. Login Google (POST /api/auth/google): server memeriksa ID token Google, membuat / mencari akun,
     lalu memindahkan data tamu ke akun (kalau akun baru) dan mengganti cookie.
  3. Semua endpoint yang menerima student_id memeriksa bahwa student_id itu = milik cookie
     (dependency `owner`). Tebakan / pemalsuan student_id dari browser tidak lagi berguna.

Environment:
  SESSION_SECRET      rahasia penanda tangan cookie (WAJIB di produksi, acak, minimal 32 karakter)
  GOOGLE_CLIENT_ID    OAuth Client ID (Web) dari Google Cloud Console; kosong = tombol login mati
"""
import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import time
import uuid

from fastapi import APIRouter, HTTPException, Request, Response
from pydantic import BaseModel

from app.db import PG, conn

router = APIRouter(prefix="/api")

COOKIE = "mm_session"
MAX_AGE = 180 * 86400
_dev_secret = secrets.token_hex(32)


def _secret():
    s = os.environ.get("SESSION_SECRET", "")
    if s:
        return s.encode()
    if PG:
        raise RuntimeError("SESSION_SECRET belum diisi")
    return _dev_secret.encode()  # lokal / tes: acak per proses


def _b64(b):
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()


def _unb64(s):
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def sign(payload):
    body = _b64(json.dumps(payload, separators=(",", ":")).encode())
    mac = _b64(hmac.new(_secret(), body.encode(), hashlib.sha256).digest())
    return f"{body}.{mac}"


def unsign(token):
    try:
        body, mac = token.split(".", 1)
        good = _b64(hmac.new(_secret(), body.encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(mac, good):
            return None
        p = json.loads(_unb64(body))
        return p if p.get("exp", 0) > time.time() else None
    except Exception:
        return None


def session_of(request):
    """Isi sesi yang sah dari cookie, atau None."""
    tok = request.cookies.get(COOKIE)
    return unsign(tok) if tok else None


def student_of(request):
    s = session_of(request)
    return s["s"] if s else None


def is_guest(student_id):
    return not str(student_id or "").startswith("u_")


def _issue(response, request, student_id, acct=None):
    tok = sign({"s": student_id, "a": acct, "exp": int(time.time()) + MAX_AGE})
    https = request.url.scheme == "https" or request.headers.get("x-forwarded-proto", "") == "https"
    response.set_cookie(COOKIE, tok, max_age=MAX_AGE, httponly=True, samesite="lax", secure=https, path="/")


def _new_guest():
    return "g_" + uuid.uuid4().hex[:20]


# ---------------------------------------------------------------- dependency: pemilik data

async def owner(request: Request):
    """Dipasang di router. Kalau request menyebut student_id, harus sama dengan milik cookie."""
    if request.method not in ("GET", "HEAD", "OPTIONS"):
        origin = request.headers.get("origin")
        if origin and origin.split("://", 1)[-1] != request.headers.get("host", ""):
            raise HTTPException(403, "bad_origin")
    claimed = request.path_params.get("student_id") or request.query_params.get("student_id")
    if claimed is None and request.method == "POST":
        try:
            body = await request.json()
            if isinstance(body, dict):
                claimed = body.get("student_id")
        except Exception:
            claimed = None
    if claimed is None:
        return
    me = student_of(request)
    if me is None:
        raise HTTPException(401, "no_session")
    if str(claimed)[:64] != me:
        raise HTTPException(403, "wrong_session")


def must_own(request, owner_sid):
    """Untuk endpoint yang hanya membawa session_id: pemilik sesi harus pemilik cookie."""
    me_sid = student_of(request)
    if me_sid is None:
        raise HTTPException(401, "no_session")
    if str(owner_sid) not in (me_sid, me_sid + "~p"):
        raise HTTPException(404, "Session not found")


# ---------------------------------------------------------------- akun

def _me_payload(request, student_id):
    out = {"student_id": student_id, "logged_in": not is_guest(student_id),
           "google_client_id": os.environ.get("GOOGLE_CLIENT_ID", "")}
    if out["logged_in"]:
        cur = conn.cursor()
        cur.execute("SELECT email, name, picture FROM accounts WHERE account_id=?", (student_id[2:],))
        r = cur.fetchone()
        if r:
            out["email"], out["display_name"], out["picture"] = r[0], r[1], r[2]
    return out


@router.get("/me")
def me(request: Request, response: Response):
    s = session_of(request)
    if s is None:
        sid = _new_guest()
        _issue(response, request, sid)
        return _me_payload(request, sid)
    if s["exp"] - time.time() < MAX_AGE / 2:  # perpanjang
        _issue(response, request, s["s"], s.get("a"))
    return _me_payload(request, s["s"])


class GoogleReq(BaseModel):
    credential: str


_jwks = None


def _signing_key(token):
    global _jwks
    import jwt
    if _jwks is None:
        _jwks = jwt.PyJWKClient("https://www.googleapis.com/oauth2/v3/certs", cache_keys=True, lifespan=3600)
    return _jwks.get_signing_key_from_jwt(token).key


def verify_google(credential):
    import jwt
    cid = os.environ.get("GOOGLE_CLIENT_ID", "")
    if not cid:
        raise HTTPException(503, "login_not_configured")
    try:
        claims = jwt.decode(credential, _signing_key(credential), algorithms=["RS256"], audience=cid,
                            options={"require": ["exp", "iat", "sub", "aud", "iss"]})
    except Exception:
        raise HTTPException(401, "bad_token")
    if claims.get("iss") not in ("accounts.google.com", "https://accounts.google.com"):
        raise HTTPException(401, "bad_issuer")
    if not claims.get("email_verified"):
        raise HTTPException(401, "email_not_verified")
    return claims


def _nickname(full_name):
    """Nama Google -> nama panggilan (maks 24 huruf, tanpa karakter aneh). Email tidak pernah dipakai."""
    return re.sub(r"[^\w .'\-]", "", str(full_name or ""), flags=re.U).strip()[:24]


def _picture(url):
    """Hanya foto profil Google yang diterima (https://*.googleusercontent.com/...)."""
    m = re.match(r"^https://([a-z0-9-]+\.)*googleusercontent\.com/[^\s\"'<>]{1,500}$", str(url or ""))
    return m.group(0) if m else None


_USER_TABLES = ("mastery_records", "attempt_log", "goals", "nav_chats")


def adopt(guest, account_sid):
    """Pindahkan data tamu ke akun. Kalau akun sudah punya data, data tamu dibuang (data akun menang)."""
    if not guest or guest == account_sid:
        return
    cur = conn.cursor()
    cur.execute("SELECT 1 FROM students WHERE student_id=?", (account_sid,))
    has = cur.fetchone() is not None
    if has:
        for t in ("students",) + _USER_TABLES:
            cur.execute(f"DELETE FROM {t} WHERE student_id=?", (guest,))
        cur.execute("DELETE FROM baseline_sessions WHERE student_id IN (?,?)", (guest, guest + "~p"))
    else:
        for t in ("students",) + _USER_TABLES:
            cur.execute(f"UPDATE {t} SET student_id=? WHERE student_id=?", (account_sid, guest))
        cur.execute("UPDATE baseline_sessions SET student_id=? WHERE student_id=?", (account_sid, guest))
        cur.execute("UPDATE baseline_sessions SET student_id=? WHERE student_id=?",
                    (account_sid + "~p", guest + "~p"))
    conn.commit()


@router.post("/auth/google")
def login_google(req: GoogleReq, request: Request, response: Response):
    claims = verify_google(req.credential)
    cur = conn.cursor()
    cur.execute("SELECT account_id FROM accounts WHERE google_sub=?", (claims["sub"],))
    r = cur.fetchone()
    if r:
        aid = r[0]
        cur.execute("UPDATE accounts SET email=?, name=?, picture=? WHERE account_id=?",
                    (claims.get("email"), claims.get("name"), _picture(claims.get("picture")), aid))
    else:
        aid = uuid.uuid4().hex
        cur.execute("INSERT INTO accounts (account_id, google_sub, email, name, picture) VALUES (?,?,?,?,?)",
                    (aid, claims["sub"], claims.get("email"), claims.get("name"), _picture(claims.get("picture"))))
    conn.commit()
    sid = "u_" + aid
    adopt(student_of(request), sid)
    nick = _nickname(claims.get("name"))
    if nick:  # isi nama panggilan dari nama Google, hanya jika belum ada
        cur.execute("INSERT OR IGNORE INTO students (student_id) VALUES (?)", (sid,))
        cur.execute("UPDATE students SET name=? WHERE student_id=? AND (name IS NULL OR name='')", (nick, sid))
        conn.commit()
    _issue(response, request, sid, aid)
    return _me_payload(request, sid)


@router.post("/auth/logout")
def logout(request: Request, response: Response):
    sid = _new_guest()
    _issue(response, request, sid)
    return _me_payload(request, sid)


@router.post("/auth/delete")
def delete_account(request: Request, response: Response):
    """Hapus akun beserta seluruh datanya (tombol 'Delete my account')."""
    me_sid = student_of(request)
    if not me_sid or is_guest(me_sid):
        raise HTTPException(401, "no_account")
    cur = conn.cursor()
    for t in ("students",) + _USER_TABLES:
        cur.execute(f"DELETE FROM {t} WHERE student_id=?", (me_sid,))
    cur.execute("DELETE FROM baseline_sessions WHERE student_id IN (?,?)", (me_sid, me_sid + "~p"))
    cur.execute("DELETE FROM accounts WHERE account_id=?", (me_sid[2:],))
    conn.commit()
    return logout(request, response)
