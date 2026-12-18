import os
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

NEBIUS_API_KEY = os.getenv("NEBIUS_API_KEY")

nebius_client = OpenAI(
    base_url="https://api.tokenfactory.nebius.com/v1/",
    api_key=NEBIUS_API_KEY,
)

ORCHESTRATOR_MODEL = "nvidia/nemotron-3-super-120b-a12b"
CLASSIFIER_MODEL = "nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B"
# Patch 0030: satu model untuk semua fitur (Tutor, Navigator, pelajaran). DeepSeek tidak dipakai lagi.
# Variabel lama TUTOR_MODEL di Vercel tidak dibaca lagi; ganti hanya lewat MM_TUTOR_MODEL kalau perlu.
TUTOR_MODEL = os.getenv("MM_TUTOR_MODEL") or ORCHESTRATOR_MODEL
MICROLESSON_MODEL = ORCHESTRATOR_MODEL
# Model cadangan setelah 2 percobaan utama gagal. Kosong = tanpa cadangan (kandidat: Qwen3-30B-A3B-Instruct-2507).
FALLBACK_MODEL = os.getenv("FALLBACK_MODEL") or None
