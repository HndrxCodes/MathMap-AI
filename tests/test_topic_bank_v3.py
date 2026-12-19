"""Bank soal tambahan per topik (topic_bank_v3.json): skema, sebaran, kode miskonsepsi, tanpa duplikat."""
import json, os, re
from collections import Counter

APP = os.path.join(os.path.dirname(__file__), "..", "app")
BANK = json.load(open(os.path.join(APP, "topic_bank_v3.json"), encoding="utf-8"))
TAX = json.load(open(os.path.join(APP, "taxonomy_v3.json"), encoding="utf-8"))
KEYS = {v["key"]: c for c, v in TAX["concepts"].items()}
MIS = {m["code"]: m["root_concept"] for m in TAX["misconceptions"]}


def _anc(c):
    s = set()
    for p in TAX["concepts"][c]["prereqs"]:
        s |= {p} | _anc(p)
    return s


def _all():
    return [q for v in BANK.values() for q in v]


def test_all_fifteen_topics_have_at_least_fifteen_questions():
    assert set(BANK) == set(KEYS)
    for k, v in BANK.items():
        assert len(v) >= 15, k
        c = Counter(q["level"] for q in v)
        assert c["easy"] >= 3 and c["medium"] >= 5 and c["hard"] >= 4, (k, c)


def test_schema_and_options():
    ids = set()
    for q in _all():
        assert q["id"] not in ids
        ids.add(q["id"])
        assert q["license"] == "MathMap-original" and q["irt"]["status"] == "prior"
        assert len(q["options"]) == 5 and sum(o["correct"] for o in q["options"]) == 1
        assert len({o["text"] for o in q["options"]}) == 5, q["id"]
        assert len(q["solution"]) >= 15
        cc = KEYS[q["concept"]]
        for o in q["options"]:
            assert "idk" not in o["text"].lower() and "don't know" not in o["text"].lower()
            if not o["correct"]:
                assert len(o["reason"]) >= 15, q["id"]
                root = MIS[o["misconception"]]
                root = next((c for c, v in TAX["concepts"].items() if v["key"] == root), root)
                assert root == cc or root in _anc(cc), (q["id"], o["misconception"])


def test_correct_answer_position_is_not_always_longest():
    longest = sum(1 for q in _all() if max(q["options"], key=lambda o: len(o["text"]))["correct"])
    assert longest < len(_all()) * 0.5


def test_no_dollar_signs_and_figures_are_safe():
    for q in _all():
        assert "$" not in q["stem"] + (q.get("math") or "") + q["solution"], q["id"]
        f = q.get("figure")
        if f:
            assert "viewBox" in f["svg"] and "<script" not in f["svg"].lower() and "onload" not in f["svg"].lower()
            assert len(f["alt"]) >= 20


def test_no_duplicate_stems_inside_the_new_bank():
    seen = {}
    for q in _all():
        key = re.sub(r"\s+", " ", (q["stem"] + (q.get("math") or ""))).strip()
        seen.setdefault(key, []).append(q["id"])
    dup = {k: v for k, v in seen.items() if len(v) > 1 and len(k) > 40}
    assert not dup, dup
