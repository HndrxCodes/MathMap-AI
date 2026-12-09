"""Logika inti MathMap yang diuji di Cloudflare: memilih soal, mengacak opsi, menilai jawaban.

Sengaja disalin dari app/baseline.py (fungsi _plan, _pick, _public dan perhitungan
skor di baseline_submit) supaya beban CPU-nya mirip aslinya. Tanpa database: sesi
dikirim bolak-balik oleh client, karena eksperimen ini hanya mengukur CPU.
"""
import random
import uuid

import bank_data

BANK, MISC, CONCEPTS = bank_data.BANK, bank_data.MISC, bank_data.CONCEPTS
QBY = {q["id"]: q for qs in BANK.values() for q in qs}
ORDER = ["Operasi Bilangan Bulat", "Aljabar Dasar", "Faktorisasi", "Fungsi", "Persamaan Kuadrat", "Limit"]
LEVEL_ORDER = {"easy": 0, "medium": 1, "hard": 2}
GAPS_PLAN = {
    "Operasi Bilangan Bulat": ["easy", "medium"],
    "Aljabar Dasar": ["medium", "medium", "hard"],
    "Faktorisasi": ["medium", "medium", "hard"],
    "Fungsi": ["medium", "hard"],
}


def pick(plan, seen=frozenset()):
    chosen, used = [], set()
    for concept, levels in plan.items():
        for lv in levels:
            pool = [q for q in BANK.get(concept, []) if q["id"] not in used]
            pool = [q for q in pool if q["level"] == lv] or pool
            pool = [q for q in pool if q["id"] not in seen] or pool
            if pool:
                q = random.choice(pool)
                used.add(q["id"])
                chosen.append(q)
    chosen.sort(key=lambda q: (ORDER.index(q["concept"]), LEVEL_ORDER[q["level"]]))
    return chosen


def start(plan=None):
    items = []
    for q in pick(plan or GAPS_PLAN):
        order = list(range(len(q["options"])))
        random.shuffle(order)
        items.append({"id": q["id"], "order": order})
    questions = [{"id": i["id"], "stem": QBY[i["id"]]["stem"], "math": QBY[i["id"]]["math"],
                  "options": [QBY[i["id"]]["options"][k]["text"] for k in i["order"]]} for i in items]
    return {"session_id": uuid.uuid4().hex, "items": items, "questions": questions}


def submit(items, answers):
    per, review = {}, []
    for item in items:
        q = QBY[item["id"]]
        order, ans = item["order"], answers.get(item["id"])
        ok = False
        if isinstance(ans, int) and 0 <= ans < len(order):
            ok = q["options"][order[ans]]["correct"]
        p = per.setdefault(q["concept"], {"correct": 0, "total": 0})
        p["total"] += 1
        p["correct"] += int(ok)
        review.append({"id": q["id"], "is_correct": ok})
    out = []
    for c, p in per.items():
        score = round((p["correct"] + 1) / (p["total"] + 2), 3)  # aturan suksesi, sama seperti app asli
        out.append({"concept": c, "correct": p["correct"], "total": p["total"], "score": score})
    return {"concepts": out, "review": review}
