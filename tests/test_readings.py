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
    for pg in [pg for r in READINGS.values() for pg in r["pages"]]:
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


def test_every_reading_is_well_formed():
    assert {"Limit", "Persamaan Kuadrat"} <= set(READINGS)
    for key, r in READINGS.items():
        assert r["title"] and r["summary"] and len(r["pages"]) >= 4, key
        for pg in r["pages"]:
            assert pg["title"] and pg["blocks"], (key, pg["title"])
            for b in pg["blocks"]:
                if b["type"] == "widget":
                    assert b["id"] in WIDGETS, (key, b["id"])
                if b["type"] == "example":
                    assert b["q"] and b["a"] and len(b["steps"]) >= 2, (key, pg["title"])


def test_quadratic_reading_content():
    r = READINGS["Persamaan Kuadrat"]
    assert r["title"] == "Quadratic Equations" and len(r["pages"]) == 6
    assert [pg["title"] for pg in r["pages"]][3] == "The quadratic formula and the discriminant"
    ids = [b["id"] for pg in r["pages"] for b in pg["blocks"] if b["type"] == "widget"]
    assert ids == ["hit", "factor", "square", "qf", "vieta", "qpractice"]
    assert c.get("/api/reading/Persamaan Kuadrat").json()["pages"][0]["title"] == 'What does "solving" mean?'
    assert c.get("/api/readings").json()["Persamaan Kuadrat"]["pages"] == 6


def test_reading_page_has_no_floating_bar_and_has_test_and_report_buttons():
    js = open("public/app24.js", encoding="utf-8").read()
    assert "rdbar" not in js
    assert 'id="rdtest"' in js and 'id="rdrep"' in js and "Start topic test" in js


def test_lesson_report_kind_is_accepted():
    r = c.post("/api/report", json={"kind": "lesson", "reason": "Math error", "message": "", "ref": "Persamaan Kuadrat#2", "ctx": {"screen": "reading"}})
    assert r.status_code == 200 and r.json().get("ok")


def test_reading_ui_requirements_in_source():
    js = open("public/app24.js", encoding="utf-8").read()
    assert 'id="rdx"' in js and ">✕</button>" in js            # exit is an X
    assert js.index('id="rdrep"') < js.index('id="rdtest"')     # report, then play
    assert "mm_rdpos" in js and "Continue reading" in js         # exact resume
    assert "-webkit-appearance:none" in js and "#d14bff" in js   # pink slider thumbs
    assert "Ready for the topic test?" in js


def test_reading_guide_exists():
    t = open("docs/READING_PAGES.md", encoding="utf-8").read()
    assert "mm_rdpos" in t and "Quadratic" in t


def test_factoring_reading_content():
    r = READINGS["Faktorisasi"]
    assert r["title"] == "Factoring" and len(r["pages"]) == 7
    ids = [b["id"] for pg in r["pages"] for b in pg["blocks"] if b["type"] == "widget"]
    assert ids == ["farea", "fgcf", "fbox", "fsign", "fac", "fdsq", "fpractice"]
    assert c.get("/api/readings").json()["Faktorisasi"]["pages"] == 7


def test_navigator_levels_have_no_underscore():
    from app.navigator import _lv
    assert _lv("needs_work") == "needs work"
    assert "needs(?:[ _-]" in open("public/app4.js", encoding="utf-8").read()


def test_basic_algebra_reading_content():
    r = READINGS["Aljabar Dasar"]
    assert r["title"] == "Basic Algebra" and len(r["pages"]) == 7
    ids = [b["id"] for pg in r["pages"] for b in pg["blocks"] if b["type"] == "widget"]
    assert ids == ["aval", "aterms", "aexpand", "abalance", "asteps", "aword", "apractice"]
    js = open("public/app24.js", encoding="utf-8").read()
    assert all(f"W.{i}=" in js for i in ids)
    assert c.get("/api/readings").json()["Aljabar Dasar"]["pages"] == 7
