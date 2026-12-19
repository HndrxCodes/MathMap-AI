"""Variabel dan matematika teks biasa harus selalu berada di dalam \\( ... \\) pada semua bank soal."""
import glob, json, os, re, sys

ROOT = os.path.join(os.path.dirname(__file__), "..")
sys.path.insert(0, os.path.join(ROOT, "tools"))
import normalize_vars as N  # noqa: E402


def _strings():
    for f in sorted(glob.glob(os.path.join(ROOT, "app", "*bank*.json"))):
        for q in N.questions(json.load(open(f, encoding="utf-8"))):
            yield os.path.basename(f), q.get("id"), "stem", q.get("stem")
            yield os.path.basename(f), q.get("id"), "solution", q.get("solution")
            for o in q.get("options", []):
                yield os.path.basename(f), q.get("id"), "reason", o.get("reason")


def test_banks_already_typeset():
    bad = []
    for f, i, k, t in _strings():
        if isinstance(t, str) and "$" not in t and N.typeset(t) != t:
            bad.append((f, i, k, t[:80]))
    assert not bad, bad[:5]


def test_no_fragmented_math():
    pat = re.compile(r"\\sqrt\\\)|sqrt\(|\\\)\(\\\(|\\\(\s*\\\)")
    for f, i, k, t in _strings():
        if isinstance(t, str):
            assert not pat.search(t), (f, i, k, t)


def test_long_text_options_flow():
    js = open(os.path.join(ROOT, "public", "app.js"), encoding="utf-8").read()
    assert "_flow" in js and "_longText" in js
    assert ".opt .t.flow" in open(os.path.join(ROOT, "public", "app.css"), encoding="utf-8").read()
