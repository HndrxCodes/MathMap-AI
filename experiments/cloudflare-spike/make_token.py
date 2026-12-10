"""Membuat src/token_data.py: pasangan kunci RSA SEMENTARA dan satu ID token RS256 contoh.

Tujuannya meniru login Google: server memverifikasi tanda tangan RS256 dengan kunci publik.
Kunci privat hanya dipakai di skrip ini lalu dibuang (tidak disimpan di mana pun).
Token ini TIDAK punya arti keamanan; hanya untuk mengukur beban CPU verifikasi.

Perlu `openssl` di komputer. Jalankan:   python make_token.py
"""
import base64
import json
import os
import subprocess
import tempfile

HERE = os.path.dirname(os.path.abspath(__file__))


def b64u(b):
    return base64.urlsafe_b64encode(b).rstrip(b"=")


def run(*args, **kw):
    return subprocess.run(args, check=True, capture_output=True, **kw).stdout


with tempfile.TemporaryDirectory() as d:
    key, pub, sig = (os.path.join(d, n) for n in ("k.pem", "p.pem", "s.bin"))
    run("openssl", "genrsa", "-out", key, "2048")
    run("openssl", "rsa", "-in", key, "-pubout", "-out", pub)
    header = b64u(json.dumps({"alg": "RS256", "typ": "JWT", "kid": "spike"}, separators=(",", ":")).encode())
    claims = {"iss": "https://accounts.google.com", "aud": "mathmap-spike", "sub": "spike-user-1",
              "email": "siswa@example.com", "iat": 1700000000, "exp": 4102444800}  # exp = tahun 2100
    payload = b64u(json.dumps(claims, separators=(",", ":")).encode())
    signing_input = header + b"." + payload
    run("openssl", "dgst", "-sha256", "-sign", key, "-out", sig, input=signing_input)
    signature = open(sig, "rb").read()
    # pemeriksaan mandiri memakai openssl sebelum ditulis
    run("openssl", "dgst", "-sha256", "-verify", pub, "-signature", sig, input=signing_input)
    modulus = run("openssl", "rsa", "-in", pub, "-pubin", "-modulus", "-noout").decode().strip().split("=")[1]

token = (signing_input + b"." + b64u(signature)).decode()
out = os.path.join(HERE, "src", "token_data.py")
with open(out, "w", encoding="utf-8") as f:
    f.write('"""DIHASILKAN OTOMATIS oleh make_token.py. Kunci uji sementara, tanpa nilai keamanan."""\n\n')
    f.write(f'N = 0x{modulus}\nE = 65537\n\nID_TOKEN = "{token}"\n')
print("tertulis:", out, "| panjang token:", len(token))
