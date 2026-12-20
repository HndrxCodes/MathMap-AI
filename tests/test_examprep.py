"""Bank SAT (bahasa Inggris, 4 opsi, gambar SVG) dan API latihan ujian: konfigurasi, pemilihan soal menurut jumlah dan
tingkat kesulitan, timer, penilaian, estimasi IRT."""
import re
from collections import Counter
from fastapi.testclient import TestClient
from app import baseline as B
from app import examprep as E
from app.main import app

c = TestClient(app)
QS = E.BANKS["sat"]


def sid():
    c.cookies.clear()
    return c.get("/api/me").json()["student_id"]


def test_bank_shape():
    assert len(QS) >= 150 and len({q["id"] for q in QS}) == len(QS)
    lv = Counter(q["difficulty"] for q in QS)
    assert min(lv.values()) >= 25
    for q in QS:
        assert len(q["options"]) == 4 and sum(bool(o.get("correct")) for o in q["options"]) == 1
        assert q["irt"]["c"] == 0.25 and q["irt"]["status"] == "prior"
        assert q["exam"] == "SAT" and q["lang"] == "en" and q["domain"]
        assert not re.search(r"[À-ɏ]|\b(yang|dengan|adalah)\b", q["stem"])  # bahasa Inggris
        for o in q["options"]:
            if not o.get("correct"):
                assert o["why"] and E._misc(o["misconception"]), (q["id"], o["misconception"])
        f = q.get("figure")
        if f:
            assert f["svg"].startswith("<svg") and "viewBox" in f["svg"] and "<script" not in f["svg"].lower()
            assert len(f["alt"]) >= 20


def test_figures_are_present_and_domain_balanced():
    assert sum("figure" in q for q in QS) >= 12
    assert {q["domain"] for q in QS} == {"Algebra", "Advanced Math", "Problem-Solving and Data Analysis", "Geometry and Trigonometry"}


def test_config():
    r = c.get("/api/exam-bank/sat/config").json()
    assert r["max_per_session"] == 30 and r["options_per_question"] == 4
    assert {x["level"]: x["flag"] for x in r["levels"]} == {"easy": "green", "medium": "blue", "hard": "red"}
    assert c.get("/api/exam-bank/toefl/config").status_code == 404


def test_start_respects_count_levels_and_timer():
    s = sid()
    r = c.post("/api/exam-bank/start", json={"student_id": s, "n": 12, "levels": ["hard"]}).json()
    assert len(r["questions"]) == 12 and {q["level"] for q in r["questions"]} == {"hard"}
    assert r["time_limit"] == 12 * 120 and all(q["flag"] == "red" for q in r["questions"])
    r = c.post("/api/exam-bank/start", json={"student_id": s, "n": 999}).json()
    assert len(r["questions"]) == 30 and set(r["mix"]) == {"easy", "medium", "hard"}
    r = c.post("/api/exam-bank/start", json={"student_id": s, "n": 20, "levels": ["easy", "hard"], "order": "easy_first"}).json()
    lv = [q["level"] for q in r["questions"]]
    assert lv == sorted(lv, key=["easy", "medium", "hard"].index) and "medium" not in lv
    assert all("options" in q and len(q["options"]) == 4 and "correct" not in q for q in r["questions"])


def test_domain_filter_and_empty():
    s = sid()
    r = c.post("/api/exam-bank/start", json={"student_id": s, "n": 10, "domains": ["Geometry and Trigonometry"]}).json()
    assert {q["domain"] for q in r["questions"]} == {"Geometry and Trigonometry"}
    assert c.post("/api/exam-bank/start", json={"student_id": s, "domains": ["Nope"]}).status_code == 400


def test_start_requires_own_student():
    s = sid()
    c.cookies.clear()
    c.get("/api/me")
    assert c.post("/api/exam-bank/start", json={"student_id": s}).status_code in (401, 404)


def _answer(qs, ok):
    ans = {}
    for q in qs:
        real = E.QBY[q["id"]]
        for i, t in enumerate(q["options"]):
            o = next(x for x in real["options"] if x["text"] == t)
            if bool(o.get("correct")) == ok:
                ans[q["id"]] = i
                break
    return ans


def test_submit_scores_theta_and_misconceptions():
    s = sid()
    st = c.post("/api/exam-bank/start", json={"student_id": s, "n": 20}).json()
    good = c.post("/api/exam-bank/submit", json={"session_id": st["session_id"], "answers": _answer(st["questions"], True)}).json()
    assert good["correct"] == good["total"] == 20 and good["ability"]["status"] == "provisional"
    st2 = c.post("/api/exam-bank/start", json={"student_id": s, "n": 20}).json()
    bad = c.post("/api/exam-bank/submit", json={"session_id": st2["session_id"], "answers": _answer(st2["questions"], False),
                                                "seconds": {st2["questions"][0]["id"]: 33}}).json()
    assert bad["correct"] == 0 and bad["misconceptions"] and all(m["label"] for m in bad["misconceptions"])
    assert good["ability"]["theta"] > bad["ability"]["theta"]
    assert bad["review"][0]["seconds_used"] == 33 and bad["review"][0]["seconds_target"] > 0
    again = c.post("/api/exam-bank/submit", json={"session_id": st2["session_id"], "answers": {}}).json()
    assert again["correct"] == 0 and again["total"] == 20  # idempoten


def test_idk_and_hard_correct_raise_theta_more_than_easy_correct():
    hard = [q for q in QS if q["difficulty"] == "hard"][:5]
    easy = [q for q in QS if q["difficulty"] == "easy"][:5]
    assert E.estimate_theta([(q, True) for q in hard])["theta"] > E.estimate_theta([(q, True) for q in easy])["theta"]
    assert E.estimate_theta([(q, False) for q in easy])["theta"] < 0


def test_sessions_do_not_break_history_or_baseline():
    s = sid()
    c.post("/api/exam-bank/start", json={"student_id": s, "n": 5})
    assert c.get(f"/api/history/{s}").status_code == 200
    assert c.post("/api/baseline/start", json={"student_id": s, "mode": "gaps"}).status_code == 200


def test_allocate_redistributes_when_stock_is_short():
    got = E._allocate(10, ["easy", "hard"], {"easy": 2, "hard": 50})
    assert got == {"easy": 2, "hard": 8}


SN = E.BANKS.get("snbt", [])


def test_snbt_bank_shape_and_grounding():
    assert len(SN) >= 100 and len({q["id"] for q in SN}) == len(SN)
    assert {q["subtest"] for q in SN} == {"PK", "PM"} and Counter(q["subtest"] for q in SN)["PK"] >= 50
    lv = Counter(q["difficulty"] for q in SN)
    assert min(lv.values()) >= 25
    for q in SN:
        assert q["lang"] == "id" and q["exam"] == "SNBT" and len(q["options"]) == 5
        assert q["irt"]["c"] == 0.2 and q["irt"]["status"] == "prior"
        assert len(q["reference"]) >= 10  # indikator kisi-kisi resmi yang diuji
        assert sum(bool(o.get("correct")) for o in q["options"]) == 1
        for o in q["options"]:
            if not o.get("correct"):
                assert o["why"] and E._misc(o["misconception"]), (q["id"], o["misconception"])
        if q.get("figure"):
            assert "<script" not in q["figure"]["svg"].lower() and "viewBox" in q["figure"]["svg"]
    assert sum("figure" in q for q in SN) >= 10
    assert any(q["process"] for q in SN if q["subtest"] == "PM")
    assert not any(re.search(r"\b(the|which|what|of the)\b", q["stem"]) for q in SN)  # Bahasa Indonesia


def test_snbt_config_start_subtest_filter_timer_and_submit():
    r = c.get("/api/exam-bank/snbt/config").json()
    assert r["options_per_question"] == 5 and r["language"] == "id" and {x["subtest"] for x in r["subtests"]} == {"PK", "PM"}
    s = sid()
    st = c.post("/api/exam-bank/start", json={"student_id": s, "exam": "snbt", "n": 20, "subtests": ["PM"], "levels": ["medium", "hard"]}).json()
    assert len(st["questions"]) == 20 and {q["subtest"] for q in st["questions"]} == {"PM"} and st["language"] == "id"
    assert all(len(q["options"]) == 5 for q in st["questions"])
    secs = {q["level"]: q["seconds"] for q in st["questions"]}
    assert secs["medium"] == 90 and secs["hard"] > 90
    pk = c.post("/api/exam-bank/start", json={"student_id": s, "exam": "snbt", "n": 5, "subtests": ["PK"], "levels": ["medium"]}).json()
    assert {q["seconds"] for q in pk["questions"]} == {60}
    res = c.post("/api/exam-bank/submit", json={"session_id": pk["session_id"], "answers": _answer(pk["questions"], False)}).json()
    assert res["correct"] == 0 and res["misconceptions"] and res["ability"]["status"] == "provisional"
    assert all(m["label"] for m in res["misconceptions"])


def test_csca_replaced_by_snbt_in_exam_list():
    ex = c.get("/api/exams").json()
    assert "csca" not in ex and ex["snbt"]["name"].startswith("SNBT") and ex["snbt"]["topics"]
    assert "Geometry & trigonometry" in ex["sat"]["covers"] and not any("Not covered" in g for g in ex["sat"]["gaps"])


def test_open_examprep_session_is_in_history_and_survives_refresh():
    import time
    s = sid()
    st = c.post("/api/exam-bank/start", json={"student_id": s, "n": 5}).json()
    h = c.get(f"/api/history/{s}").json()
    assert len(h) == 1 and h[0]["kind"] == "examprep" and not h[0]["done"] and h[0]["session_id"] == st["session_id"]
    qs = st["questions"]
    ans = {qs[0]["id"]: 1, qs[1]["id"]: None, "bogus": 0, qs[2]["id"]: 99}
    assert c.post("/api/exam-bank/progress", json={"session_id": st["session_id"], "answers": ans, "i": 3,
                                                   "secs": {qs[0]["id"]: 12.4}}).json() == {"ok": True, "answered": 2}
    act = c.get(f"/api/exam-bank/active/{s}").json()
    assert act["active"] and act["session_id"] == st["session_id"] and len(act["questions"]) == 5
    assert act["progress"]["answers"] == {qs[0]["id"]: 1, qs[1]["id"]: None} and act["progress"]["i"] == 3
    assert 0 < act["remaining"] <= st["time_limit"]
    # the clock keeps running on the server: pretend 100 s have passed
    cur = B.conn.cursor()
    cur.execute("SELECT plan FROM baseline_sessions WHERE session_id=?", (st["session_id"],))
    import json
    p = json.loads(cur.fetchone()[0]); p["started_at"] -= 100
    cur.execute("UPDATE baseline_sessions SET plan=? WHERE session_id=?", (json.dumps(p), st["session_id"])); B.conn.commit()
    left = c.get(f"/api/exam-bank/session/{st['session_id']}").json()["remaining"]
    assert left <= st["time_limit"] - 99
    # a new start replaces the open one, so there is only ever one open exam session
    st2 = c.post("/api/exam-bank/start", json={"student_id": s, "n": 5}).json()
    assert c.get(f"/api/exam-bank/session/{st['session_id']}").status_code == 404
    assert [x["session_id"] for x in c.get(f"/api/history/{s}").json()] == [st2["session_id"]]
    r = c.post("/api/exam-bank/submit", json={"session_id": st2["session_id"], "answers": {}}).json()
    assert r["total"] == 5
    h = c.get(f"/api/history/{s}").json()
    assert len(h) == 1 and h[0]["done"] and c.get(f"/api/exam-bank/active/{s}").json() == {"active": False}
    assert c.get(f"/api/exam-bank/session/{st2['session_id']}").status_code == 409
    assert c.post("/api/exam-bank/progress", json={"session_id": st2["session_id"], "answers": {}}).json() == {"ok": False}
    assert c.get(f"/api/history/session/{st2['session_id']}").json()["review"]


def test_open_examprep_session_is_private():
    s = sid()
    st = c.post("/api/exam-bank/start", json={"student_id": s, "n": 3}).json()
    c.cookies.clear(); c.get("/api/me")
    assert c.get(f"/api/exam-bank/session/{st['session_id']}").status_code in (403, 404)
    assert c.post("/api/exam-bank/progress", json={"session_id": st["session_id"], "answers": {}}).status_code in (403, 404)
    assert c.get(f"/api/exam-bank/active/{s}").status_code in (403, 404)


def test_exam_ui_wiring():
    import os
    root = os.path.join(os.path.dirname(os.path.dirname(__file__)), "public")
    html = open(os.path.join(root, "index.html"), encoding="utf-8").read()
    assert html.index("app14.js") < html.index("app15.js")
    js = open(os.path.join(root, "app15.js"), encoding="utf-8").read()
    for needle in ("/exam-bank/start", "/exam-bank/submit", "data-xs", "data-xl", "Quantitative Knowledge", "Mathematical Reasoning",
                   "figure", "qyes", "FL=", "easy:'#2de2b4'", "medium:'#3b9cff'", "hard:'#ff4f8b'"):
        assert needle in js, needle


def test_sat_questions_are_mapped_to_official_skills_and_domain_shares_are_close_to_spec():
    skills = {"Algebra": 5, "Advanced Math": 3, "Problem-Solving and Data Analysis": 7, "Geometry and Trigonometry": 4}
    by = {}
    for q in QS:
        by.setdefault(q["domain"], set()).add(q["skill"])
        assert q["skill"] and q["reference"].startswith("College Board Digital SAT Math")
    assert {d: len(v) for d, v in by.items()} == skills  # setiap elemen resmi punya soal
    share = {d: sum(q["domain"] == d for q in QS) / len(QS) for d in skills}
    assert 0.27 <= share["Algebra"] <= 0.40 and 0.27 <= share["Advanced Math"] <= 0.40
    assert 0.10 <= share["Geometry and Trigonometry"] <= 0.25 and 0.10 <= share["Problem-Solving and Data Analysis"] <= 0.25
    assert all("scale" in q["stem"] for q in QS if q["id"] in ("SAT-GEOM-08", "SAT-GEOM-10", "SAT-GEOM-23"))
