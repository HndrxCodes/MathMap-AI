"""Membuat src/bank_data.py dari file JSON bank soal di folder app/.

Alasannya: di Python Workers, kode level atas (top-level) dijalankan SEKALI saat
deploy lalu disimpan sebagai snapshot memori. Bank soal yang ditulis sebagai modul
Python ikut tersimpan di snapshot, jadi tidak di-parse ulang di setiap request.

Jalankan ulang setiap bank soal berubah:   python make_bank.py
"""
import json
import os
import pprint

HERE = os.path.dirname(os.path.abspath(__file__))
APP = os.path.join(HERE, "..", "..", "app")


def load(name):
    with open(os.path.join(APP, name), encoding="utf-8") as f:
        return json.load(f)


parts = {
    "BANK": load("question_bank_v2.json"),
    "TOPIC": load("topic_bank_v2.json"),
    "MISC": load("misconceptions_v2.json"),
    "CONCEPTS": load("concepts_v2.json"),
}
out = os.path.join(HERE, "src", "bank_data.py")
with open(out, "w", encoding="utf-8") as f:
    f.write('"""DIHASILKAN OTOMATIS oleh make_bank.py. Jangan diedit dengan tangan."""\n\n')
    for name, data in parts.items():
        f.write(f"{name} = {pprint.pformat(data, width=200, compact=True)}\n\n")
print("tertulis:", out, os.path.getsize(out) // 1024, "KB")
