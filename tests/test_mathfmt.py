import json, re, pathlib
ROOT = pathlib.Path(__file__).resolve().parents[1]
FILES = ["baseline_bank_v3.json", "sat_bank_v1.json", "snbt_bank_v1.json"]


def _qs(name):
    d = json.loads((ROOT / "app" / name).read_text())
    return d["questions"] if isinstance(d, dict) and "questions" in d else d


def _texts(q):
    yield q.get("stem") or ""
    yield q.get("solution") or ""
    for o in q.get("options", []):
        yield o.get("why") or o.get("reason") or ""


def test_inline_delims_balanced():
    for f in FILES:
        for q in _qs(f):
            for t in _texts(q):
                assert t.count("\\(") == t.count("\\)"), (f, q.get("id"), t)


def test_marker_only_with_math_block():
    for f in FILES:
        for q in _qs(f):
            if "{{math}}" in q.get("stem", ""):
                assert q.get("math"), (f, q.get("id"))
                assert q["stem"].count("{{math}}") == 1


def test_no_stray_number_inside_call():
    for f in FILES:
        for q in _qs(f):
            assert "(x) 2\\)" not in q.get("stem", "")


def test_texify_idempotent():
    import sys
    sys.path.insert(0, str(ROOT / "tools"))
    from texify import texify
    for f in FILES:
        for q in _qs(f)[:60]:
            t = q.get("stem", "")
            assert texify(t, "en") == t


def test_frontend_wiring():
    html = (ROOT / "public" / "index.html").read_text()
    assert html.index("app15.js") < html.index("app16.js")
    assert (ROOT / "public" / "app16.js").exists()
