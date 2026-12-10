"""Auth untuk eksperimen, hanya pustaka standar Python (tanpa paket tambahan).

  - hs256_sign / hs256_verify : token sesi MathMap. Dipakai di SETIAP request.
  - rs256_verify_jwt          : verifikasi ID token bergaya Google. Dipakai SEKALI saat login.

RS256 diverifikasi dengan matematika bilangan bulat Python: tanda_tangan^e mod n, lalu
dibandingkan dengan format PKCS#1 v1.5 + SHA-256. Eksponen publik e=65537 kecil, jadi murah.
"""
import base64
import hashlib
import hmac
import json
import time

# Awalan DER untuk DigestInfo SHA-256 (RFC 8017, bagian 9.2)
_SHA256_PREFIX = bytes.fromhex("3031300d060960864801650304020105000420")


def b64u_encode(b: bytes) -> str:
    return base64.urlsafe_b64encode(b).rstrip(b"=").decode()


def b64u_decode(s: str) -> bytes:
    return base64.urlsafe_b64decode(s + "=" * (-len(s) % 4))


def _json_part(s: str):
    try:
        return json.loads(b64u_decode(s))
    except Exception:
        return None


def hs256_sign(claims: dict, secret: bytes) -> str:
    head = b64u_encode(b'{"alg":"HS256","typ":"JWT"}')
    body = b64u_encode(json.dumps(claims, separators=(",", ":")).encode())
    sig = hmac.new(secret, f"{head}.{body}".encode(), hashlib.sha256).digest()
    return f"{head}.{body}.{b64u_encode(sig)}"


def hs256_verify(token: str, secret: bytes, now=None):
    """Kembalikan isi (claims) jika tanda tangan benar dan belum kedaluwarsa, selain itu None."""
    try:
        head, body, sig = token.split(".")
    except ValueError:
        return None
    if _json_part(head) != {"alg": "HS256", "typ": "JWT"}:
        return None  # tolak algoritma lain (termasuk "none")
    want = hmac.new(secret, f"{head}.{body}".encode(), hashlib.sha256).digest()
    try:
        if not hmac.compare_digest(want, b64u_decode(sig)):
            return None
    except Exception:
        return None
    claims = _json_part(body)
    if not isinstance(claims, dict) or claims.get("exp", 0) <= (time.time() if now is None else now):
        return None
    return claims


def rs256_verify(signing_input: bytes, signature: bytes, n: int, e: int) -> bool:
    k = (n.bit_length() + 7) // 8
    if len(signature) != k:
        return False
    em = pow(int.from_bytes(signature, "big"), e, n).to_bytes(k, "big")
    t = _SHA256_PREFIX + hashlib.sha256(signing_input).digest()
    expected = b"\x00\x01" + b"\xff" * (k - len(t) - 3) + b"\x00" + t
    return hmac.compare_digest(em, expected)


def rs256_verify_jwt(token: str, n: int, e: int, now=None):
    try:
        head, body, sig = token.split(".")
        header = _json_part(head)
        if not isinstance(header, dict) or header.get("alg") != "RS256":
            return None
        if not rs256_verify(f"{head}.{body}".encode(), b64u_decode(sig), n, e):
            return None
    except Exception:
        return None
    claims = _json_part(body)
    if not isinstance(claims, dict) or claims.get("exp", 0) <= (time.time() if now is None else now):
        return None
    return claims
