"""Alur utama terhadap database. Jalan di SQLite (default) dan Postgres:
   DATABASE_URL=postgresql://... python -m pytest tests/test_db_flows.py -q"""
import uuid

from fastapi.testclient import TestClient

from app import db
from app.main import app

c = TestClient(app)


def sid():
    """Tamu baru (cookie baru) pada klien bersama."""
    c.cookies.clear()
    return c.get("/api/me").json()["student_id"]


def answer_all(qs, ok=True):
    from app.baseline import QBY
    ans = {}
    for q in qs:
        opts = QBY[q["id"]]["options"]
        for i, text in enumerate(q["options"]):
            real = next(o for o in opts if o["text"] == text)
            if bool(real["correct"]) == ok:
                ans[q["id"]] = i
                break
    return ans


def test_translator():
    assert db.to_pg("SELECT * FROM t WHERE a=? AND b=?") == "SELECT * FROM t WHERE a=%s AND b=%s"
    assert db.to_pg("INSERT OR IGNORE INTO students (student_id) VALUES (?)") == \
        "INSERT INTO students (student_id) VALUES (%s) ON CONFLICT DO NOTHING"
    assert "seq DESC" in db.to_pg("SELECT 1 ORDER BY created_at DESC, rowid DESC")
    assert "CURRENT_TIMESTAMP" not in db.to_pg("UPDATE t SET u=CURRENT_TIMESTAMP")
    assert db.to_pg("SELECT '100%' WHERE a=?") == "SELECT '100%%' WHERE a=%s"


def test_baseline_flow_and_history():
    s = sid()
    assert c.post("/api/goal", json={"student_id": s, "goal_type": "find_gaps"}).json() == {"ok": True}
    assert c.get(f"/api/goal/{s}").json()["goal_type"] == "find_gaps"
    st = c.post("/api/baseline/start", json={"student_id": s, "mode": "gaps"}).json()
    again = c.post("/api/baseline/start", json={"student_id": s, "mode": "gaps"}).json()
    assert again["session_id"] == st["session_id"]  # sesi dilanjutkan
    h = c.get(f"/api/history/{s}").json()
    assert len(h) == 1 and h[0]["done"] is False
    res = c.post("/api/baseline/submit", json={"session_id": st["session_id"], "answers": answer_all(st["questions"])}).json()
    assert res["correct"] == res["total"] and res["total"] > 0
    assert c.post("/api/baseline/submit", json={"session_id": st["session_id"], "answers": {}}).json()["correct"] == res["total"]
    assert c.get(f"/api/baseline/result/{s}").json()["total"] == res["total"]
    m = c.get(f"/api/mastery/{s}").json()
    assert m["mastery"] and all(0 < v <= 1 for v in m["mastery"].values())
    h = c.get(f"/api/history/{s}").json()
    assert h[0]["done"] is True and h[0]["when"].endswith("Z") and "T" in h[0]["when"]
    assert c.get(f"/api/history/session/{st['session_id']}").json()["total"] == res["total"]


def test_practice_flow():
    s = sid()
    st = c.post("/api/practice/start", json={"student_id": s, "concept": "Aljabar Dasar"}).json()
    assert st["questions"]
    r1 = c.post("/api/practice/submit", json={"session_id": st["session_id"], "answers": answer_all(st["questions"], False)}).json()
    assert r1["correct"] == 0 and r1["misconceptions"]
    st2 = c.post("/api/practice/start", json={"student_id": s, "concept": "Aljabar Dasar"}).json()
    assert st2["session_id"] != st["session_id"]
    r2 = c.post("/api/practice/submit", json={"session_id": st2["session_id"], "answers": answer_all(st2["questions"])}).json()
    assert r2["before"]["score"] < r2["after"]["score"] or r2["after"]["score"] > 0.3
    assert r2["cum"]["total"] == len(st["questions"]) + len(st2["questions"])
    # soal yang sudah dilihat diprioritaskan terakhir
    seen = {q["id"] for q in st["questions"]}
    assert len(seen & {q["id"] for q in st2["questions"]}) < len(st2["questions"])


def test_profile_reset_and_nav_chats():
    s = sid()
    c.post("/api/profile", json={"student_id": s, "name": "Budi", "level": "high"})
    assert c.get(f"/api/profile/{s}").json() == {"name": "Budi", "level": "high"}
    ids = []
    for _ in range(15):
        ids.append(c.post("/api/nav/new", json={"student_id": s}).json()["chat_id"])
    assert c.post("/api/nav/new", json={"student_id": s}).json() == {"error": "limit"}
    assert [x["id"] for x in c.get(f"/api/nav/chats/{s}").json()] == ids  # urutan dibuat
    c.post("/api/nav/delete", json={"student_id": s, "chat_id": ids[0]})
    assert [x["id"] for x in c.get(f"/api/nav/chats/{s}").json()] == ids[1:]
    c.post("/api/nav/clear", json={"student_id": s, "chat_id": ids[1]})
    assert c.get(f"/api/nav/chat/{ids[1]}", params={"student_id": s}).json() == {"messages": []}
    c.post("/api/nav/purge", json={"student_id": s})
    assert c.get(f"/api/nav/chats/{s}").json() == []
    st = c.post("/api/practice/start", json={"student_id": s, "concept": "Faktorisasi"}).json()
    c.post("/api/practice/submit", json={"session_id": st["session_id"], "answers": answer_all(st["questions"])})
    assert c.get(f"/api/mastery/{s}").json()["mastery"]
    c.post("/api/profile/reset", json={"student_id": s})
    assert c.get(f"/api/mastery/{s}").json()["mastery"] == {}
    assert c.get(f"/api/history/{s}").json() == []


def test_lesson_seed_and_db_cache(monkeypatch):
    from app import baseline as B
    r = c.get("/api/lesson/Faktorisasi").json()
    assert len(r["lesson"]) > 80
    monkeypatch.setattr(B, "_make_lesson", lambda concept, info: "L" * 100)
    cur = db.conn.cursor()
    cur.execute("DELETE FROM lessons WHERE concept=?", ("Limit",))
    db.conn.commit()
    monkeypatch.setattr(B, "_SEED", {})  # tanpa seed: harus dibuat lalu disimpan di database
    monkeypatch.setattr(B, "_AUTHORED", {})
    assert c.get("/api/lesson/Limit").json()["lesson"] == "L" * 100
    monkeypatch.setattr(B, "_make_lesson", lambda *a: 1 / 0)
    assert c.get("/api/lesson/Limit").json()["lesson"] == "L" * 100  # kali ini dari database


def test_connection_returned_to_pool():
    for _ in range(12):
        assert c.get(f"/api/goal/{sid()}").status_code == 200
    if db.PG:
        st = db._get_pool().get_stats()
        assert st["pool_size"] <= 3 and st.get("requests_waiting", 0) == 0


def test_navigator_tools_read_database():
    from app import navigator as N
    s = sid()
    c.post("/api/goal", json={"student_id": s, "goal_type": "mastery", "topics": ["Persamaan Kuadrat"]})
    st = c.post("/api/baseline/start", json={"student_id": s, "mode": "gaps"}).json()
    c.post("/api/baseline/submit", json={"session_id": st["session_id"], "answers": answer_all(st["questions"], False)})
    for fn, args in ((N.t_progress, {}), (N.t_history, {}), (N.t_plan, {"minutes": 20}),
                     (N.t_readiness, {"target": "Persamaan Kuadrat"}), (N.t_lesson, {"concept": "Faktorisasi"}),
                     (N.t_practice, {"concept": "Faktorisasi"})):
        out = fn(s, [], args)
        assert isinstance(out, dict) and "error" not in out, (fn.__name__, out)


def test_nav_pin_flag_and_regen(monkeypatch):
    from app import navigator as N
    s = sid()
    a = c.post("/api/nav/new", json={"student_id": s}).json()["chat_id"]
    b = c.post("/api/nav/new", json={"student_id": s}).json()["chat_id"]
    assert [x["pinned"] for x in c.get(f"/api/nav/chats/{s}").json()] == [False, False]
    c.post("/api/nav/pin", json={"student_id": s, "chat_id": b, "pinned": True})
    assert [x["pinned"] for x in c.get(f"/api/nav/chats/{s}").json()] == [False, True]
    c.post("/api/nav/pin", json={"student_id": s, "chat_id": b, "pinned": False})
    assert [x["pinned"] for x in c.get(f"/api/nav/chats/{s}").json()] == [False, False]
    calls = []

    def fake(sid_, msg, hist):
        calls.append((msg, len(hist)))
        return ("TL;DR: ok\n\n- one\n>> Why this first?\n>> Plan 10 minutes", [], [], "m")
    monkeypatch.setattr(N, "_run", fake)
    r = c.post("/api/navigator/send", json={"student_id": s, "chat_id": a, "message": "hello"}).json()
    assert r["reply"] == "TL;DR: ok\n\n- one" and r["followups"] == ["Why this first?", "Plan 10 minutes"]
    r2 = c.post("/api/navigator/send", json={"student_id": s, "chat_id": a, "message": "ignored", "regen": True}).json()
    assert calls[-1] == ("hello", 0)  # pertanyaan terakhir diulang, jawaban lama dibuang
    msgs = c.get(f"/api/nav/chat/{a}", params={"student_id": s}).json()["messages"]
    assert [m["role"] for m in msgs] == ["me", "bot"] and msgs[0]["text"] == "hello"
    monkeypatch.setattr(N, "_run", lambda *x: None)
    r3 = c.post("/api/navigator/send", json={"student_id": s, "chat_id": a, "message": "again"}).json()
    assert r3["error"] == "unavailable"
    assert len(c.get(f"/api/nav/chat/{a}", params={"student_id": s}).json()["messages"]) == 2  # gagal: tidak disimpan


def test_authored_lessons_cover_every_concept():
    from app import baseline as B
    au = B._authored()
    assert set(au) == set(B._concepts())
    for k, d in au.items():
        assert d["idea"] and d["rules"] and d["examples"] and d["mistakes"], k
        assert c.get(f"/api/lesson/{k}").json()["data"] == d
        assert "**Worked example**" in c.get(f"/api/lesson/{k}").json()["lesson"]
