"""Tes logika eksperimen tanpa runtime Cloudflare.  Jalankan dari folder cloudflare-spike:
    python -m pytest tests -q
Modul `workers` (hanya ada di Cloudflare) ditiru supaya main.py bisa diimpor biasa."""
import os
import sys
import types

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "src"))

fake = types.ModuleType("workers")
fake.asgi = types.SimpleNamespace(entrypoint=lambda app: app)
sys.modules["workers"] = fake

from fastapi.testclient import TestClient  # noqa: E402

import logic  # noqa: E402
import main  # noqa: E402

client = TestClient(main.app)


def test_bank_lengkap():
    assert len(logic.QBY) == 71  # 12+12+12+11+12+12 soal baseline


def test_start_memilih_10_soal_dengan_opsi_teracak():
    s = logic.start()
    assert len(s["questions"]) == 10 and len(s["items"]) == 10
    for it, q in zip(s["items"], s["questions"]):
        assert sorted(it["order"]) == list(range(len(q["options"])))
        assert q["options"] == [logic.QBY[it["id"]]["options"][k]["text"] for k in it["order"]]


def _benar(items):
    ans = {}
    for it in items:
        q = logic.QBY[it["id"]]
        ans[it["id"]] = next(k for k, i in enumerate(it["order"]) if q["options"][i]["correct"])
    return ans


def test_submit_semua_benar_dan_semua_salah():
    s = logic.start()
    ok = logic.submit(s["items"], _benar(s["items"]))
    assert all(r["is_correct"] for r in ok["review"])
    assert all(c["correct"] == c["total"] for c in ok["concepts"])
    kosong = logic.submit(s["items"], {})
    assert not any(r["is_correct"] for r in kosong["review"])
    for c in kosong["concepts"]:
        assert c["score"] == round(1 / (c["total"] + 2), 3)  # aturan suksesi, sama seperti app asli


def test_hasil_sama_dengan_app_asli():
    """Skor harus sama dengan rumus di app/baseline.py: (benar+1)/(total+2)."""
    s = logic.start()
    r = logic.submit(s["items"], _benar(s["items"]))
    for c in r["concepts"]:
        assert c["score"] == round((c["total"] + 1) / (c["total"] + 2), 3)


def test_endpoint_http():
    assert client.get("/").json()["bank_questions"] == 71
    s = client.post("/api/spike/start").json()
    assert len(s["questions"]) == 10
    r = client.post("/api/spike/submit", json={"items": s["items"], "answers": _benar(s["items"])}).json()
    assert all(x["is_correct"] for x in r["review"])
    assert client.get("/api/spike/full-cycle").json() == {"questions": 10, "concepts": 4}
