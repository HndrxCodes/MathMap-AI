import os
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

NEBIUS_API_KEY = os.getenv("NEBIUS_API_KEY")

nebius_client = OpenAI(
    base_url="https://api.tokenfactory.nebius.com/v1/",
    api_key=NEBIUS_API_KEY,
)

# Patch 0049: Nebius menghentikan Nemotron 3 Super dan Nano (21 Des 2026). Pengganti resminya:
ORCHESTRATOR_MODEL = "nvidia/Nemotron-3.5-Super-VL"
CLASSIFIER_MODEL = ORCHESTRATOR_MODEL
# Patch 0030: satu model untuk semua fitur (Tutor, Navigator, pelajaran). DeepSeek tidak dipakai lagi.
# Variabel lama TUTOR_MODEL di Vercel tidak dibaca lagi; ganti hanya lewat MM_TUTOR_MODEL kalau perlu.
TUTOR_MODEL = os.getenv("MM_TUTOR_MODEL") or ORCHESTRATOR_MODEL
MICROLESSON_MODEL = ORCHESTRATOR_MODEL
# Model cadangan setelah 2 percobaan utama gagal (Patch 0033). Ganti lewat FALLBACK_MODEL;
# isi "off" untuk mematikan cadangan.
_FB = (os.getenv("FALLBACK_MODEL") or "Qwen/Qwen3-30B-A3B-Instruct-2507").strip()
FALLBACK_MODEL = None if _FB.lower() in ("off", "none", "-", "") else _FB
