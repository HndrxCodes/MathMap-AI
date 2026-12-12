"""Baseline adaptif: graf prasyarat menentukan soal berikutnya."""
from fastapi.testclient import TestClient
from app import baseline as B
from app.main import app

c = TestClient(app)


def run(correct_for, topics=None, limit=40):
    c.cookies.clear()
    s = c.get("/api/me").json()["student_id"]
    r = c.post("/api/baseline/adaptive/start", json={"student_id": s, "topics": topics or []}).json()
    asked = []
    while not r["done"] and len(asked) < limit:
        q = r["question"]
        info = B.QBY[q["id"]]
        asked.append(info["concept"])
        pick = None
        want = correct_for(info["concept"])
        if want is not None:
            for i, t in enumerate(q["options"]):
                real = next(o for o in info["options"] if o["text"] == t)
                if bool(real["correct"]) == want:
                    pick = i
                    break
        r = c.post("/api/baseline/adaptive/answer", json={"session_id": r["session_id"], "question_id": q["id"], "answer": pick}).json()
    return asked, r


def test_all_correct_climbs_graph_without_exceeding_cap():
    asked, r = run(lambda k: True)
    assert r["done"] and len(asked) <= B.ADAPT_MAX
    assert asked[0] == B.ADAPT_START
    res = r["result"]
    assert res["mode"] == "adaptive" and res["correct"] == res["total"] == len(asked)
    assert len(set(asked)) > 5 and not any(n["status"] in ("needs_work", "developing") for n in res["path"])


def test_failing_a_concept_descends_to_its_prerequisites_only():
    asked, r = run(lambda k: k != "Aljabar Dasar")
    assert asked[0] == "Aljabar Dasar"
    assert set(asked) >= {"Operasi Bilangan Bulat", "Pecahan dan Desimal"}  # prasyarat ALG ikut diuji
    for k in ("Persamaan Kuadrat", "Fungsi", "Limit", "Logaritma"):  # turunan ALG yang tak bisa diuji
        assert k not in asked
    res = r["result"]
    assert res["start_concept"] and "Aljabar Dasar" in [n["concept"] for n in res["path"] if n["status"] == "needs_work"]
    assert res["unchecked"]


def test_idk_counts_as_wrong_and_everything_wrong_stops_at_root():
    asked, r = run(lambda k: None)
    res = r["result"]
    assert res["unsure"] == res["total"] == len(asked) and res["correct"] == 0
    assert set(asked) == {"Aljabar Dasar", "Operasi Bilangan Bulat", "Pecahan dan Desimal"}
    assert 4 <= len(asked) <= 9


def test_topic_target_only_descends():
    asked, r = run(lambda k: True, topics=["Limit"])
    assert asked[0] == "Limit" and set(asked) == {"Limit"}


def test_resume_returns_same_pending_question_and_answer_is_idempotent():
    c.cookies.clear()
    s = c.get("/api/me").json()["student_id"]
    a = c.post("/api/baseline/adaptive/start", json={"student_id": s}).json()
    b = c.post("/api/baseline/adaptive/start", json={"student_id": s}).json()
    assert a["question"]["id"] == b["question"]["id"] and a["session_id"] == b["session_id"]
    x = c.post("/api/baseline/adaptive/answer", json={"session_id": a["session_id"], "question_id": a["question"]["id"], "answer": 0}).json()
    y = c.post("/api/baseline/adaptive/answer", json={"session_id": a["session_id"], "question_id": a["question"]["id"], "answer": 1}).json()
    assert x["question"]["id"] == y["question"]["id"] != a["question"]["id"]


def test_answer_requires_owner():
    c.cookies.clear()
    s = c.get("/api/me").json()["student_id"]
    a = c.post("/api/baseline/adaptive/start", json={"student_id": s}).json()
    c.cookies.clear()
    c.get("/api/me")
    r = c.post("/api/baseline/adaptive/answer", json={"session_id": a["session_id"], "question_id": a["question"]["id"], "answer": 0})
    assert r.status_code in (401, 403, 404)
