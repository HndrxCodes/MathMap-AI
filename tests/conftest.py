import os
import tempfile

os.environ.setdefault("NEBIUS_API_KEY", "test-key")
if not os.environ.get("DATABASE_URL"):  # mode SQLite: pakai file sementara, bukan mathmap.db asli
    os.environ["MATHMAP_DB"] = os.path.join(tempfile.mkdtemp(), "t.db")
