"""Bank soal v3 dan taksonomi: struktur data, graf prasyarat, cakupan kode miskonsepsi, dan integrasi
ke alur baseline, practice dan lesson. Aturan di sini sama dengan validator yang dipakai saat menulis soal,
jadi soal baru yang melanggar aturan akan gagal di tes ini."""
import json
import os
from collections import Counter

from fastapi.testclient import TestClient

from app import baseline as B
from app.main import app

c = TestClient(app)
_DIR = os.path.dirname(B.__file__)

TAX = B._TAX3
Q3 = B._BANK3
CODE_OF = {code: v["key"] for code, v in TAX["concepts"].items()}
ACTIVE = {code for code, key in CODE_OF.items() if any(q["concept"] == key for q in Q3)}


def _anc(code, memo=None):
    memo = {} if memo is None else memo
    if code in memo:
        return memo[code]
    out = set()
    for p in TAX["concepts"][code]["prereqs"]:
        out |= {p} | _anc(p, memo)
    memo[code] = out
    return out


def sid():
    c.cookies.clear()
    return c.get("/api/me").json()["student_id"]


def answer(qs, ok=True):
    ans = {}
    for q in qs:
        opts = B.QBY[q["id"]]["options"]
        for i, text in enumerate(q["options"]):
            real = next(o for o in opts if o["text"] == text)
            if bool(real["correct"]) == ok:
                ans[q["id"]] = i
                break
    return ans


def test_v3_loaded():
    assert TAX and len(Q3) >= 200
    assert set(B.ORDER) == {CODE_OF[k] for k in ACTIVE}


def test_graph_is_acyclic_and_ordered():
    codes = TAX["concepts"]
    for code, v in codes.items():
        assert all(p in codes for p in v["prereqs"]), code
        assert code not in _anc(code), f"cycle at {code}"
    pos = {code: i for i, code in enumerate(TAX["concept_order"])}
    for code, v in codes.items():
        assert all(pos[p] < pos[code] for p in v["prereqs"]), f"{code} comes before a prerequisite"
    keys = [v["key"] for v in codes.values()]
    assert len(keys) == len(set(keys))
    # urutan di aplikasi: prasyarat selalu lebih dulu
    for k, pre in B.PREREQ.items():
        assert all(B.ORDER.index(p) < B.ORDER.index(k) for p in pre), k


def test_every_misconception_root_is_self_or_prerequisite():
    for m in TAX["misconceptions"]:
        own, root = m["concept"], m["root_concept"]
        assert root == own or root in _anc(own), m["code"]
        assert B.MISC[m["code"]]["root_concept"] == CODE_OF[root]


def test_question_structure():
    old_ids = {q["id"] for qs in json.load(open(os.path.join(_DIR, "question_bank_v2.json"), encoding="utf-8")).values() for q in qs}
    ids = [q["id"] for q in Q3]
    assert len(ids) == len(set(ids)) and not (set(ids) & old_ids)
    by_key = {v["key"]: code for code, v in TAX["concepts"].items()}
    seen = set()
    for q in Q3:
        code = by_key[q["concept"]]
        assert q["level"] in B.LEVEL_ORDER and {"a", "b", "c", "status"} <= set(q["irt"]), q["id"]
        assert len(q["options"]) == 5 and sum(o["correct"] for o in q["options"]) == 1, q["id"]
        texts = [o["text"] for o in q["options"]]
        assert all(t.strip() for t in texts) and len(set(texts)) == 5, q["id"]
        for s in [q["math"]] + texts:
            assert s.count("{") == s.count("}"), (q["id"], s)
        allowed = {code} | _anc(code)
        for o in q["options"]:
            if o["correct"]:
                assert o["misconception"] is None
            else:
                m = next(x for x in TAX["misconceptions"] if x["code"] == o["misconception"])
                assert m["concept"] in allowed, (q["id"], o["misconception"])
                assert o["reason"], q["id"]
        key = (q["concept"], q["stem"], q["math"], tuple(sorted(texts)))
        assert key not in seen, f"duplicate question {q['id']}"
        seen.add(key)


def test_coverage_rules():
    by_key = {v["key"]: code for code, v in TAX["concepts"].items()}
    per = Counter(q["concept"] for q in Q3)
    for key, n in per.items():
        assert n >= 20, f"{key} has only {n} questions"
        lv = Counter(q["level"] for q in Q3 if q["concept"] == key)
        assert lv["easy"] >= 6 and lv["medium"] >= 8 and lv["hard"] >= 6, (key, dict(lv))
    cov = Counter()
    for q in Q3:
        for code in {o["misconception"] for o in q["options"] if o["misconception"]}:
            cov[code] += 1
    for m in TAX["misconceptions"]:
        if m["concept"] in ACTIVE:
            assert cov[m["code"]] >= 3, f"{m['code']} appears in only {cov[m['code']]} questions"


def test_old_questions_are_kept():
    old = json.load(open(os.path.join(_DIR, "question_bank_v2.json"), encoding="utf-8"))
    for concept, qs in old.items():
        have = {q["id"] for q in B.BANK[concept]}
        assert {q["id"] for q in qs} <= have, concept
    topic = json.load(open(os.path.join(_DIR, "topic_bank_v2.json"), encoding="utf-8"))
    for k, v in topic.items():
        assert {q["id"] for q in v} <= {q["id"] for q in B.TOPIC[k]}, k


def test_ready_topics_and_gap_plan():
    assert set(B.topics_ready()) == set(B.ORDER)
    assert sum(len(v) for v in B.GAPS_PLAN.values()) == 10
    assert set(B.GAPS_PLAN) <= set(B.ORDER)


def test_gap_scan_uses_new_questions():
    s = sid()
    st = c.post("/api/baseline/start", json={"student_id": s, "mode": "gaps"}).json()
    assert len(st["questions"]) == 10
    assert any(q["id"] in B.V3_IDS for q in st["questions"])
    res = c.post("/api/baseline/submit", json={"session_id": st["session_id"], "answers": answer(st["questions"], False)}).json()
    assert res["correct"] == 0 and res["misconceptions"]
    assert all(m["root_display"] for m in res["misconceptions"])
    assert len(res["path"]) == len(B.ORDER)


def test_topic_mode_uses_only_the_chosen_topic_for_every_concept():
    """Patch 0035: memilih topik benar-benar memilih materinya, bukan soal campuran."""
    for concept in B.ORDER:
        st = c.post("/api/baseline/start", json={"student_id": sid(), "mode": "topic", "topics": [concept]}).json()
        assert len(st["questions"]) == 15, concept
        assert {B.QBY[q["id"]]["concept"] for q in st["questions"]} == {concept}, concept
        assert all(q["level"] in ("easy", "medium", "hard") for q in st["questions"])
        assert len({q["id"] for q in st["questions"]}) == 15


def test_topic_mode_difficulty_is_spread():
    st = c.post("/api/baseline/start", json={"student_id": sid(), "mode": "topic", "topics": ["Logaritma"]}).json()
    lv = Counter(q["level"] for q in st["questions"])
    assert lv["easy"] >= 2 and lv["medium"] >= 5 and lv["hard"] >= 3, lv


def test_topic_result_still_traces_prerequisites():
    s = sid()
    st = c.post("/api/baseline/start", json={"student_id": s, "mode": "topic", "topics": ["Eksponen dan Akar"]}).json()
    res = c.post("/api/baseline/submit", json={"session_id": st["session_id"], "answers": answer(st["questions"], False)}).json()
    assert res["mode"] == "topic" and res["path"]


def test_baseline_gaps_hides_the_level_flag():
    st = c.post("/api/baseline/start", json={"student_id": sid(), "mode": "gaps"}).json()
    assert all("level" not in q for q in st["questions"])


def test_dedicated_topic_banks_also_use_v3():
    st = c.post("/api/baseline/start", json={"student_id": sid(), "mode": "topic", "topics": ["Limit"]}).json()
    assert len(st["questions"]) == 15
    assert {B.QBY[q["id"]]["concept"] for q in st["questions"]} == {"Limit"}
    ids = [q["id"] for q in B._tpool("Limit")]
    assert len(ids) == len(set(ids)) and set(q["id"] for q in B.TOPIC["Limit"]) <= set(ids)


def test_practice_has_ten_questions_with_flags():
    st = c.post("/api/practice/start", json={"student_id": sid(), "concept": "Persamaan Kuadrat"}).json()
    assert len(st["questions"]) == 10
    lv = Counter(q["level"] for q in st["questions"])
    assert lv["easy"] >= 1 and lv["hard"] >= 2, lv


def test_practice_for_new_concept_prefers_unseen_and_mistakes():
    s = sid()
    st = c.post("/api/practice/start", json={"student_id": s, "concept": "Pecahan dan Desimal"}).json()
    assert st["questions"]
    r1 = c.post("/api/practice/submit", json={"session_id": st["session_id"], "answers": answer(st["questions"], False)}).json()
    assert r1["correct"] == 0 and r1["misconceptions"]
    st2 = c.post("/api/practice/start", json={"student_id": s, "concept": "Pecahan dan Desimal"}).json()
    seen = {q["id"] for q in st["questions"]}
    assert not (seen & {q["id"] for q in st2["questions"]})  # banknya cukup besar, tidak ada yang berulang


def test_new_concept_has_lesson_route(monkeypatch):
    monkeypatch.setattr(B, "_make_lesson", lambda concept, info: "L" * 100)
    monkeypatch.setattr(B, "_SEED", {})
    monkeypatch.setattr(B, "_AUTHORED", {})
    assert c.get("/api/lesson/Eksponen dan Akar").json()["lesson"] == "L" * 100


def test_multiple_solutions_are_written_as_separate_equations():
    import re
    for q in Q3:
        for o in q["options"]:
            m = re.match(r"^\s*([A-Za-z])\s*=\s*(.+)$", o["text"])
            if m and "," in o["text"] and "=" not in m.group(2):
                raise AssertionError(f"{q['id']}: write each solution as its own equation: {o['text']}")


def test_frontend_wiring_for_adaptive_quit_and_tutor_history():
    root = os.path.join(os.path.dirname(_DIR), "public")
    html = open(os.path.join(root, "index.html"), encoding="utf-8").read()
    assert html.index("app13.js") < html.index("app14.js")
    a13 = open(os.path.join(root, "app13.js"), encoding="utf-8").read()
    a0 = open(os.path.join(root, "app.js"), encoding="utf-8").read()
    # tombol keluar dibuat oleh qhead() di app.js dan dipakai layar adaptif; dialog konfirmasinya sama dengan tes lain
    assert 'id="quit"' in a0 and "qhead(" in a13 and "qyes" in a13
    a14 = open(os.path.join(root, "app14.js"), encoding="utf-8").read()
    assert "localStorage" in a14 and "window.tutorSheet" in a14 and "window.ask" in a14


# ---- progres tersimpan di server (tahan refresh / keluar di tengah jalan) ----
def _start_topic(sid, topic="Logaritma"):
    r = c.post("/api/baseline/start", json={"student_id": sid, "mode": "topic", "topics": [topic]})
    assert r.status_code == 200, r.text
    return r.json()


def test_progress_is_saved_and_returned_on_restart():
    sid_ = sid()
    s = _start_topic(sid_)
    qs = s["questions"]
    ans = {qs[0]["id"]: 1, qs[1]["id"]: None}
    r = c.post("/api/baseline/progress", json={"session_id": s["session_id"], "student_id": sid_, "answers": ans, "i": 2})
    assert r.json()["ok"]
    again = _start_topic(sid_)
    assert again["session_id"] == s["session_id"]
    assert again["progress"]["answers"] == ans and again["progress"]["i"] == 2


def test_progress_ignores_invalid_answers_and_foreign_sessions():
    sid_ = sid()
    s = _start_topic(sid_)
    q = s["questions"][0]
    r = c.post("/api/baseline/progress", json={"session_id": s["session_id"], "student_id": sid_,
                                                "answers": {q["id"]: 99, "nope": 1}, "i": 999})
    assert r.json()["answered"] == 0
    assert _start_topic(sid_)["progress"]["i"] == len(s["questions"]) - 1
    other = TestClient(app)
    oid = other.get("/api/me").json()["student_id"]
    bad = other.post("/api/baseline/progress", json={"session_id": s["session_id"], "student_id": oid, "answers": {}, "i": 0})
    assert bad.status_code in (401, 403, 404)


def test_active_endpoint_lists_open_topic_test():
    sid_ = sid()
    assert c.get(f"/api/baseline/active/{sid_}").json()["active"] is False
    s = _start_topic(sid_)
    a = c.get(f"/api/baseline/active/{sid_}").json()
    assert a["active"] and a["session_id"] == s["session_id"] and a["total"] == 15 and a["topics"] == ["Logaritma"]


def test_starting_another_topic_replaces_the_open_one():
    sid_ = sid()
    first = _start_topic(sid_)
    second = _start_topic(sid_, "Limit")
    assert second["session_id"] != first["session_id"]
    assert c.get(f"/api/baseline/active/{sid_}").json()["session_id"] == second["session_id"]
