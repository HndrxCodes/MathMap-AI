"""Latihan soal ala ujian (SAT sekarang, SNBT menyusul): bank terpisah, label tingkat kesulitan, jumlah soal dan
tingkat kesulitan dipilih siswa, timer per soal, gambar vektor (SVG) bila soal membutuhkannya, dan estimasi
kemampuan (theta) dari model IRT 3PL dengan parameter prior. Belum ada UI; endpoint ini yang disiapkan untuk UI."""
import json, math, os, random, time, uuid
from collections import Counter
from typing import Optional
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from app.auth import must_own
from app.baseline import CONCEPTS, MISC, _PS
from app.db import conn

router = APIRouter(prefix="/api/exam-bank")
_DIR = os.path.dirname(__file__)

MAX_Q = 30
SECONDS = {"easy": 60, "medium": 90, "hard": 120}  # SAT: perkiraan waktu per soal; dipakai timer di UI
# SNBT: waktu resmi per soal (PK 20 soal/20 menit = 60 dtk; PM 20 soal/30 menit = 90 dtk), dikali faktor tingkat kesulitan
SNBT_BASE = {"PK": 60, "PM": 90}
LEVEL_FACTOR = {"easy": 0.75, "medium": 1.0, "hard": 1.25}


def seconds_for(q):
    if q.get("exam") == "SNBT":
        return int(round(SNBT_BASE[q["subtest"]] * LEVEL_FACTOR[q["difficulty"]] / 5) * 5)
    return SECONDS[q["difficulty"]]

FLAGS = {"easy": "green", "medium": "blue", "hard": "red"}
MIX = {"easy": 0.3, "medium": 0.4, "hard": 0.3}
LEVELS = ("easy", "medium", "hard")

BANKS, QBY, EXTRA_MISC = {}, {}, {}
for _exam, _file in (("sat", "sat_bank_v1.json"), ("snbt", "snbt_bank_v1.json")):
    try:
        with open(os.path.join(_DIR, _file), encoding="utf-8") as f:
            _d = json.load(f)
    except Exception:
        continue
    BANKS[_exam] = _d["questions"]
    for _q in _d["questions"]:
        QBY[_q["id"]] = _q
    for _m in _d.get("misconceptions", []):
        EXTRA_MISC[_m["code"]] = {"label": _m["label"], "root_concept": _m["root_concept"]}


def _concept_key(code):
    """kode konsep (mis. 'ALG') -> kunci konsep aplikasi (mis. 'Aljabar Dasar')"""
    try:
        from app.baseline import _TAX3
        return _TAX3["concepts"][code]["key"]
    except Exception:
        return code


for _c, _m in EXTRA_MISC.items():
    _m["root_concept"] = _concept_key(_m["root_concept"])


def _misc(code):
    return MISC.get(code) or EXTRA_MISC.get(code) or {}


def _bank(exam):
    if exam not in BANKS:
        raise HTTPException(404, "No question bank for this exam yet")
    return BANKS[exam]


def irt_p(q, theta):
    t = q["irt"]
    return t["c"] + (1 - t["c"]) / (1 + math.exp(-1.7 * t["a"] * (theta - t["b"])))


def estimate_theta(pairs):
    """EAP dengan prior N(0,1) pada grid -3..3. pairs = [(soal, benar)]. IDK dihitung salah."""
    if not pairs:
        return {"theta": 0.0, "se": 1.0}
    grid = [i / 20 for i in range(-60, 61)]
    post = []
    for th in grid:
        lp = -th * th / 2
        for q, ok in pairs:
            p = irt_p(q, th)
            lp += math.log(p if ok else 1 - p)
        post.append(lp)
    m = max(post)
    w = [math.exp(x - m) for x in post]
    z = sum(w)
    mean = sum(t * x for t, x in zip(grid, w)) / z
    var = sum((t - mean) ** 2 * x for t, x in zip(grid, w)) / z
    return {"theta": round(mean, 2), "se": round(math.sqrt(var), 2)}


def _allocate(n, levels, avail):
    """bagi n soal ke tingkat kesulitan sesuai MIX (dinormalkan), dibatasi stok; sisa dibagi ulang"""
    w = {lv: MIX[lv] for lv in levels}
    tot = sum(w.values())
    want = {lv: n * w[lv] / tot for lv in levels}
    got = {lv: min(avail[lv], int(want[lv])) for lv in levels}
    while sum(got.values()) < n:
        room = [lv for lv in levels if got[lv] < avail[lv]]
        if not room:
            break
        got[max(room, key=lambda lv: (want[lv] - got[lv], avail[lv]))] += 1
    return got


def _seen(student_id):
    cur = conn.cursor()
    cur.execute("SELECT DISTINCT soal_id FROM attempt_log WHERE student_id=? AND soal_id IS NOT NULL", (student_id,))
    return {r[0] for r in cur.fetchall()}


def _public(q, order):
    out = {"id": q["id"], "subtest": q.get("subtest"), "level": q["difficulty"], "flag": FLAGS[q["difficulty"]], "domain": q["domain"],
           "seconds": seconds_for(q), "stem": q["stem"], "math": q["math"],
           "options": [q["options"][i]["text"] for i in order]}
    if q.get("figure"):
        out["figure"] = q["figure"]
    return out


@router.get("/{exam}/config")
def config(exam: str):
    qs = _bank(exam)
    by_level = Counter(q["difficulty"] for q in qs)
    by_domain = Counter(q["domain"] for q in qs)
    return {"exam": exam, "total": len(qs), "max_per_session": min(MAX_Q, len(qs)),
            "levels": [{"level": lv, "count": by_level[lv], "flag": FLAGS[lv], "seconds": SECONDS[lv]} for lv in LEVELS],
            "subtests": [{"subtest": k, "count": n} for k, n in sorted(Counter(q["subtest"] for q in qs if q.get("subtest")).items())],
            "language": qs[0].get("lang", "en"),
            "domains": [{"domain": d, "count": n} for d, n in sorted(by_domain.items())],
            "options_per_question": len(qs[0]["options"])}


class ExamStartReq(BaseModel):
    student_id: str
    exam: str = "sat"
    n: int = 20
    levels: list = []     # [] atau semua tingkat = campuran; atau subset, mis. ["hard"]
    domains: list = []    # [] = semua domain
    subtests: list = []   # SNBT: ["PK"], ["PM"] atau [] = keduanya
    order: str = "mixed"  # mixed | easy_first


@router.post("/start")
def start(req: ExamStartReq, request: Request):
    from app.auth import student_of
    me = student_of(request)
    if me is None:
        raise HTTPException(401, "no_session")
    if req.student_id != me:
        raise HTTPException(404, "Session not found")
    qs = _bank(req.exam)
    levels = [lv for lv in LEVELS if lv in req.levels] or list(LEVELS)
    pool = [q for q in qs if q["difficulty"] in levels and (not req.domains or q["domain"] in req.domains)
            and (not req.subtests or q.get("subtest") in req.subtests)]
    if not pool:
        raise HTTPException(400, "No questions match these settings")
    n = max(1, min(int(req.n), MAX_Q, len(pool)))
    seen = _seen(req.student_id)
    avail = Counter(q["difficulty"] for q in pool)
    plan = _allocate(n, [lv for lv in levels if avail[lv]], avail)
    chosen = []
    for lv, k in plan.items():
        cand = [q for q in pool if q["difficulty"] == lv]
        random.shuffle(cand)
        cand.sort(key=lambda q: q["id"] in seen)  # soal baru dulu
        chosen += cand[:k]
    random.shuffle(chosen)
    if req.order == "easy_first":
        chosen.sort(key=lambda q: LEVELS.index(q["difficulty"]))
    items = []
    for q in chosen:
        order = list(range(len(q["options"])))
        random.shuffle(order)
        items.append({"id": q["id"], "order": order})
    sid = uuid.uuid4().hex
    qs_out = [_public(QBY[i["id"]], i["order"]) for i in items]
    limit = sum(q["seconds"] for q in qs_out)
    cfg = {"mode": "examprep", "exam": req.exam, "topics": [], "items": items, "levels": levels, "domains": req.domains,
           "started_at": time.time(), "time_limit": limit}
    cur = conn.cursor()
    _drop_open_exam(cur, req.student_id)  # satu latihan ujian terbuka per murid: mulai yang baru = ganti yang lama
    cur.execute("INSERT INTO baseline_sessions (session_id, student_id, plan) VALUES (?,?,?)",
                (sid, req.student_id + _PS, json.dumps(cfg)))
    conn.commit()
    return {"session_id": sid, "exam": req.exam, "questions": qs_out, "remaining": limit, "progress": None,
            "language": QBY[items[0]["id"]].get("lang", "en"), "time_limit": limit, "mix": dict(Counter(q["level"] for q in qs_out))}


def _drop_open_exam(cur, student_id):
    cur.execute("SELECT session_id, plan FROM baseline_sessions WHERE student_id=? AND submitted_at IS NULL", (student_id + _PS,))
    for sid, raw in cur.fetchall():
        try:
            if json.loads(raw).get("mode") == "examprep":
                cur.execute("DELETE FROM baseline_sessions WHERE session_id=?", (sid,))
        except Exception:
            pass


def _open_payload(sid, p):
    """Sesi latihan ujian yang masih terbuka, dengan sisa waktu yang dihitung server (timer tetap jalan saat refresh/keluar)."""
    items = p["items"]
    qs = [_public(QBY[i["id"]], i["order"]) for i in items]
    limit = int(p.get("time_limit") or sum(q["seconds"] for q in qs))
    left = max(0, int(round(float(p.get("started_at") or time.time()) + limit - time.time())))
    return {"session_id": sid, "exam": p["exam"], "questions": qs, "time_limit": limit, "remaining": left,
            "progress": p.get("progress"), "language": QBY[items[0]["id"]].get("lang", "en")}


def _load_open(request, session_id):
    cur = conn.cursor()
    cur.execute("SELECT student_id, plan, result, submitted_at FROM baseline_sessions WHERE session_id=?", (session_id,))
    row = cur.fetchone()
    if not row:
        raise HTTPException(404, "Session not found")
    must_own(request, row[0])
    p = json.loads(row[1])
    if not isinstance(p, dict) or p.get("mode") != "examprep":
        raise HTTPException(400, "Not an exam practice session")
    return cur, p, bool(row[2] or row[3])


@router.get("/session/{session_id}")
def open_session(session_id: str, request: Request):
    """Muat ulang sesi yang belum disubmit (soal, jawaban tersimpan, posisi, sisa waktu). 409 bila sudah selesai."""
    _, p, done = _load_open(request, session_id)
    if done:
        raise HTTPException(409, "Already submitted")
    return _open_payload(session_id, p)


class ExamProgressReq(BaseModel):
    session_id: str
    answers: dict = {}
    i: int = 0
    secs: dict = {}


@router.post("/progress")
def progress(req: ExamProgressReq, request: Request):
    """Simpan jawaban, posisi soal, dan detik per soal di server, supaya aman dari refresh atau keluar sebelum submit."""
    cur, p, done = _load_open(request, req.session_id)
    if done:
        return {"ok": False}
    ids = {it["id"]: len(it["order"]) for it in p["items"]}
    clean = {k: v for k, v in (req.answers or {}).items()
             if k in ids and (v is None or (isinstance(v, int) and not isinstance(v, bool) and 0 <= v < ids[k]))}
    secs = {k: round(float(v), 1) for k, v in (req.secs or {}).items()
            if k in ids and isinstance(v, (int, float)) and not isinstance(v, bool) and 0 <= v < 36000}
    p["progress"] = {"answers": clean, "i": max(0, min(int(req.i), len(p["items"]) - 1)), "secs": secs}
    cur.execute("UPDATE baseline_sessions SET plan=? WHERE session_id=? AND submitted_at IS NULL", (json.dumps(p), req.session_id))
    conn.commit()
    return {"ok": True, "answered": len(clean)}


@router.get("/active/{student_id}")
def active(student_id: str, request: Request):
    """Latihan ujian terakhir yang belum disubmit milik murid ini (untuk memulihkan halaman setelah refresh)."""
    must_own(request, student_id)
    cur = conn.cursor()
    cur.execute("SELECT session_id, plan FROM baseline_sessions WHERE student_id=? AND submitted_at IS NULL AND result IS NULL "
                "ORDER BY created_at DESC, rowid DESC LIMIT 8", (student_id + _PS,))
    for sid, raw in cur.fetchall():
        p = json.loads(raw)
        if isinstance(p, dict) and p.get("mode") == "examprep" and p.get("items"):
            return {"active": True, **_open_payload(sid, p)}
    return {"active": False}


class ExamSubmitReq(BaseModel):
    session_id: str
    answers: dict                      # {question_id: indeks opsi, atau null = "I don't know"}
    seconds: Optional[dict] = None     # {question_id: detik yang dipakai} (opsional)


@router.post("/submit")
def submit(req: ExamSubmitReq, request: Request):
    cur = conn.cursor()
    cur.execute("SELECT student_id, plan, result FROM baseline_sessions WHERE session_id=?", (req.session_id,))
    row = cur.fetchone()
    if not row:
        raise HTTPException(404, "Session not found")
    must_own(request, row[0])
    plan = json.loads(row[1])
    if plan.get("mode") != "examprep":
        raise HTTPException(400, "Not an exam practice session")
    if row[2]:
        return json.loads(row[2])
    student = str(row[0])[:-len(_PS)] if str(row[0]).endswith(_PS) else str(row[0])
    per_level = {lv: {"correct": 0, "total": 0} for lv in LEVELS}
    per_domain, mis, review, pairs, unsure, logs = {}, Counter(), [], [], 0, []
    for it in plan["items"]:
        q = QBY[it["id"]]
        ans = req.answers.get(it["id"])
        ok, code, reason, chosen = False, None, None, None
        if isinstance(ans, int) and 0 <= ans < len(it["order"]):
            chosen = ans
            o = q["options"][it["order"][ans]]
            ok, code, reason = bool(o.get("correct")), o.get("misconception"), o.get("why")
        else:
            unsure += 1
        per_level[q["difficulty"]]["total"] += 1
        per_level[q["difficulty"]]["correct"] += int(ok)
        d = per_domain.setdefault(q["domain"], {"correct": 0, "total": 0})
        d["total"] += 1
        d["correct"] += int(ok)
        if code:
            mis[code] += 1
        pairs.append((q, ok))
        logs.append((q["concept"], int(ok), code, q["id"]))
        sec = (req.seconds or {}).get(it["id"])
        if sec is None:
            sec = ((plan.get("progress") or {}).get("secs") or {}).get(it["id"])
        review.append({"id": q["id"], "level": q["difficulty"], "flag": FLAGS[q["difficulty"]], "domain": q["domain"],
                       "stem": q["stem"], "math": q["math"], "figure": q.get("figure"),
                       "options": [q["options"][i]["text"] for i in it["order"]], "chosen": chosen,
                       "correct_index": next(k for k, i in enumerate(it["order"]) if q["options"][i].get("correct")),
                       "is_correct": ok, "reason": reason, "solution": q.get("solution", ""),
                       "seconds_used": sec if isinstance(sec, (int, float)) else None, "seconds_target": seconds_for(q)})
    cur.execute("INSERT OR IGNORE INTO students (student_id) VALUES (?)", (student,))
    for concept, ok, code, qid in logs:
        cur.execute("INSERT INTO attempt_log (student_id, concept, is_correct, misconception_code, score_before, "
                    "score_after, is_baseline_test, soal_id) VALUES (?,?,?,?,?,?,0,?)", (student, concept, ok, code, 0.5, 0.5, qid))
    mis_out = []
    for code, n in mis.most_common():
        m = _misc(code)
        root = m.get("root_concept", "")
        mis_out.append({"code": code, "label": m.get("label", code), "root_concept": root,
                        "root_display": CONCEPTS.get(root, {}).get("display", root), "count": n})
    est = estimate_theta(pairs)
    total = len(plan["items"])
    correct = sum(v["correct"] for v in per_level.values())
    result = {"mode": "examprep", "exam": plan["exam"], "total": total, "correct": correct, "unsure": unsure,
              "by_level": per_level, "by_domain": [{"domain": k, **v} for k, v in sorted(per_domain.items())],
              "ability": {**est, "status": "provisional", "note": "Estimated with prior item difficulties; "
                          "becomes reliable after calibration on real answers."},
              "misconceptions": mis_out, "review": review}
    cur.execute("UPDATE baseline_sessions SET result=?, submitted_at=CURRENT_TIMESTAMP WHERE session_id=?",
                (json.dumps(result), req.session_id))
    conn.commit()
    return result
