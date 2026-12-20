"""Materi bacaan (app/readings/*.md): struktur, alat interaktif yang dikenal, dan endpoint."""
import re
from fastapi.testclient import TestClient
from app.main import app
from app.readings import READINGS, WIDGETS, parse

c = TestClient(app)


def test_limit_reading_is_well_formed():
    r = READINGS["Limit"]
    assert r["title"] == "Limits" and len(r["pages"]) == 7
    kinds = set()
    for pg in r["pages"]:
        assert pg["title"] and pg["blocks"]
        ends = pg["blocks"]
        for b in ends:
            kinds.add(b["type"])
            if b["type"] == "widget":
                assert b["id"] in WIDGETS
            if b["type"] == "example":
                assert b["q"] and b["a"] and len(b["steps"]) >= 2
            if b["type"] == "mistake":
                assert b["bad"] and b["good"]
    assert {"p", "h", "list", "widget", "example", "mistake", "takeaway", "why"} <= kinds


def test_limit_reading_math_is_balanced():
    def texts(bs):
        for b in bs:
            for k in ("t", "q", "a", "bad", "good"):
                if b.get(k):
                    yield b[k]
            yield from b.get("items", []) + b.get("steps", [])
            yield from texts(b.get("blocks", []))
    for pg in READINGS["Limit"]["pages"]:
        for t in texts(pg["blocks"]):
            assert t.replace("$$", "").count("$") % 2 == 0, t
            assert t.count("{") == t.count("}"), t


def test_every_widget_id_is_implemented_in_the_ui():
    js = open("public/app24.js", encoding="utf-8").read()
    for w in WIDGETS:
        assert re.search(r"\bW\.%s=" % w, js), w


def test_parser_blocks():
    r = parse("# T\nconcept: X\nsummary: s\n\n## Page\n\nHello $x$.\n\n::: example Tag\nQ: $$a$$\n1. one\n2. two\nA: $$b$$\n:::\n\n- a\n- b\n")
    pg = r["pages"][0]
    assert pg["blocks"][0] == {"type": "p", "t": "Hello $x$."}
    assert pg["blocks"][1]["steps"] == ["one", "two"] and pg["blocks"][1]["tag"] == "Tag"
    assert pg["blocks"][2]["items"] == ["a", "b"]


def test_reading_endpoints():
    assert c.get("/api/readings").json()["Limit"]["pages"] == 7
    assert c.get("/api/reading/Limit").json()["pages"][0]["title"] == "What is a limit?"
    assert c.get("/api/reading/Nope").status_code == 404


def test_reading_ui_is_wired():
    html = open("public/index.html", encoding="utf-8").read()
    assert html.index("mmexpr.js") < html.index("app24.js") and html.index("app23.js") < html.index("app24.js")
