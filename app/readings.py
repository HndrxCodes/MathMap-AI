"""Materi bacaan lengkap per topik (mis. Limits). Isi ditulis dan diverifikasi manusia, bukan dibuat LLM saat dibuka:
sumbernya berkas Markdown di app/readings/*.md, dibaca server menjadi halaman dan blok untuk UI.

Format berkas (lihat app/readings/limit.md):
  # Judul               baris awal: concept: <kunci konsep>, summary: <satu kalimat>
  ## Judul halaman      memulai halaman baru
  paragraf, ### sub-judul, daftar "- ", daftar bernomor "1. "
  ::: widget <id>       alat interaktif (id harus ada di WIDGETS)
  ::: example <tag>     Q: soal, langkah bernomor, A: jawaban
  ::: mistake           bad: salah / good: benar
  ::: why <judul>       kotak penjelasan  ::: takeaway  ringkasan   (isinya blok biasa)
  :::                   menutup kotak
"""
import os, re
from fastapi import APIRouter, HTTPException

router = APIRouter(prefix="/api")
_DIR = os.path.join(os.path.dirname(__file__), "readings")
WIDGETS = {"approach", "sides", "lab", "practice", "bigx", "trig", "hit", "factor", "square", "qf", "vieta", "qpractice",
           "farea", "fgcf", "fbox", "fsign", "fac", "fdsq", "fpractice",
           "aval", "aterms", "aexpand", "abalance", "asteps", "aword", "apractice"}   # harus sama dengan app24.js
BOXES = {"widget", "example", "mistake", "why", "takeaway"}


def _blocks(lines):
    """baris biasa -> blok p / h / list / ol"""
    out, buf = [], []

    def flush():
        if buf:
            out.append({"type": "p", "t": " ".join(buf)})
            buf.clear()

    i = 0
    while i < len(lines):
        ln = lines[i].rstrip()
        if not ln.strip():
            flush()
        elif ln.startswith("### "):
            flush()
            out.append({"type": "h", "t": ln[4:].strip()})
        elif ln.startswith("- "):
            flush()
            items = []
            while i < len(lines) and lines[i].startswith("- "):
                items.append(lines[i][2:].strip())
                i += 1
            out.append({"type": "list", "items": items})
            continue
        elif re.match(r"\d+\. ", ln):
            flush()
            items = []
            while i < len(lines) and re.match(r"\d+\. ", lines[i]):
                items.append(re.sub(r"^\d+\. ", "", lines[i]).strip())
                i += 1
            out.append({"type": "ol", "items": items})
            continue
        else:
            buf.append(ln.strip())
        i += 1
    flush()
    return out


def _box(kind, arg, lines):
    if kind == "widget":
        return {"type": "widget", "id": arg}
    if kind == "example":
        q, a, steps = [], [], []
        for ln in lines:
            if ln.startswith("Q:"):
                q.append(ln[2:].strip())
            elif ln.startswith("A:"):
                a.append(ln[2:].strip())
            elif re.match(r"\d+\. ", ln):
                steps.append(re.sub(r"^\d+\. ", "", ln).strip())
        return {"type": "example", "tag": arg, "q": " ".join(q), "steps": steps, "a": " ".join(a)}
    if kind == "mistake":
        d = {"type": "mistake", "bad": "", "good": ""}
        for ln in lines:
            for k in ("bad", "good"):
                if ln.startswith(k + ":"):
                    d[k] = ln[len(k) + 1:].strip()
        return d
    return {"type": kind, "title": arg, "blocks": _blocks(lines)}   # why, takeaway


def parse(text):
    head, pages, cur = {}, [], None
    lines = text.splitlines()
    i = 0
    title_seen = False
    while i < len(lines):
        ln = lines[i]
        if ln.startswith("## "):
            cur = {"title": ln[3:].strip(), "blocks": []}
            pages.append(cur)
            i += 1
            continue
        if cur is None:
            if ln.startswith("# ") and not title_seen:
                head["title"] = ln[2:].strip()
                title_seen = True
            elif ":" in ln and ln.split(":", 1)[0] in ("concept", "summary"):
                head[ln.split(":", 1)[0]] = ln.split(":", 1)[1].strip()
            i += 1
            continue
        m = re.match(r"::: (\w+)\s*(.*)$", ln)
        if m and m.group(1) in BOXES:
            kind, arg, inner = m.group(1), m.group(2).strip(), []
            i += 1
            while i < len(lines) and lines[i].strip() != ":::":
                inner.append(lines[i])
                i += 1
            i += 1
            cur["blocks"].append(_box(kind, arg, inner))
            continue
        # blok biasa sampai baris kosong berikutnya yang diikuti "##" atau ":::"
        chunk = []
        while i < len(lines) and not lines[i].startswith("## ") and not re.match(r"::: \w", lines[i]):
            chunk.append(lines[i])
            i += 1
        cur["blocks"] += _blocks(chunk)
    words = 0
    for p in pages:
        p["minutes"] = max(1, round(_words(p["blocks"]) / 170))
        words += _words(p["blocks"])
    return {"title": head.get("title", ""), "concept": head.get("concept", ""), "summary": head.get("summary", ""),
            "pages": pages, "minutes": max(1, round(words / 170))}


def _words(blocks):
    n = 0
    for b in blocks:
        for k in ("t", "q", "a", "bad", "good", "title"):
            n += len(str(b.get(k, "")).split())
        n += sum(len(x.split()) for x in b.get("items", []) + b.get("steps", []))
        n += _words(b.get("blocks", []))
    return n


READINGS = {}
if os.path.isdir(_DIR):
    for _f in sorted(os.listdir(_DIR)):
        if _f.endswith(".md"):
            with open(os.path.join(_DIR, _f), encoding="utf-8") as _h:
                _r = parse(_h.read())
            if _r["concept"]:
                READINGS[_r["concept"]] = _r


@router.get("/readings")
def readings_index():
    """Topik yang punya materi bacaan lengkap."""
    return {k: {"title": v["title"], "pages": len(v["pages"]), "minutes": v["minutes"]} for k, v in READINGS.items()}


@router.get("/reading/{concept}")
def reading(concept: str):
    r = READINGS.get(concept)
    if not r:
        raise HTTPException(404, "No reading for this topic yet")
    return r
