# Eksperimen Cloudflare Workers untuk MathMap

**Pertanyaan yang dijawab:** apakah logika inti MathMap (pilih soal, acak opsi, nilai jawaban) muat di batas gratis Cloudflare Workers, yaitu **10 milidetik waktu CPU per request**?

Kalau muat, Cloudflare bisa jadi hosting jangka panjang (gratis, boleh komersial menurut syarat yang sudah dibaca). Kalau tidak muat, kita pakai Vercel Hobby + Neon sementara.

## Isi folder

| File | Fungsi |
|---|---|
| `src/main.py` | Aplikasi FastAPI untuk Cloudflare (4 endpoint uji) |
| `src/logic.py` | Salinan logika inti dari `app/baseline.py` |
| `src/bank_data.py` | Bank soal (dihasilkan otomatis oleh `make_bank.py`) |
| `tests/test_spike.py` | Tes logika (sudah lulus 5 dari 5 di komputer biasa) |
| `wrangler.jsonc`, `pyproject.toml` | Pengaturan Cloudflare |

Eksperimen ini **tidak** memakai database dan tidak memanggil LLM. Ia hanya mengukur CPU.

## Status

- Logika sudah dites di luar Cloudflare dan hasilnya sama dengan app asli.
- **Belum dijalankan di runtime Cloudflare.** Lingkungan tempat kode ini ditulis tidak bisa mengunduh paket Python Workers, jadi hasilnya belum ada. Langkah di bawah dikerjakan dari Colab.

## Langkah 1: buat token Cloudflare

1. Daftar atau masuk di dash.cloudflare.com (gratis, tanpa kartu).
2. Buka **My Profile → API Tokens → Create Token**.
3. Pilih template **Edit Cloudflare Workers**, lalu buat token. Salin token (hanya tampil sekali).
4. Catat juga **Account ID** (ada di halaman **Workers & Pages**, sisi kanan).

Jangan tempel token ke chat atau ke sel notebook. Pakai `getpass` seperti di bawah.

## Langkah 2: jalankan di Colab (satu sel per blok)

Sel 1: ambil kode (branch `further-improvement` harus sudah berisi folder ini)

```python
!git clone -q -b further-improvement https://github.com/HndrxCodes/MathMap-AI.git /content/MathMap-AI
%cd /content/MathMap-AI/experiments/cloudflare-spike
```

Sel 2: pasang alat

```python
!pip -q install uv
!uv tool install workers-py
import os
os.environ["PATH"] += ":/root/.local/bin"
```

Sel 3: masukkan token dan Account ID

```python
from getpass import getpass
os.environ["CLOUDFLARE_API_TOKEN"] = getpass("Cloudflare API token: ")
os.environ["CLOUDFLARE_ACCOUNT_ID"] = input("Account ID: ").strip()
```

Sel 4: deploy

```python
!pywrangler deploy
```

Di akhir ada alamat seperti `https://mathmap-spike.NAMAKAMU.workers.dev`. Salin alamat itu.

Sel 5: tes cepat dan uji beban

```python
import requests, time, collections
BASE = "https://mathmap-spike.NAMAKAMU.workers.dev"   # ganti dengan alamatmu

print(requests.get(BASE + "/").json())      # harus ada bank_questions: 71

def uji(method, path, n=200, **kw):
    hasil, lama = collections.Counter(), []
    for _ in range(n):
        t = time.time()
        r = requests.request(method, BASE + path, timeout=30, **kw)
        lama.append((time.time() - t) * 1000)
        hasil[r.status_code] += 1
    lama.sort()
    print(f"{method} {path}: status={dict(hasil)}  median={lama[n//2]:.0f} ms  p95={lama[int(n*0.95)]:.0f} ms")

uji("GET", "/")
uji("POST", "/api/spike/start")
uji("GET", "/api/spike/full-cycle")
```

Sel 6: uji "bangun dari tidur" (cold start). Tunggu 10 menit tanpa request, lalu:

```python
time.sleep(600)
uji("GET", "/api/spike/full-cycle", n=5)
```

## Langkah 3: baca hasilnya (yang menentukan)

Waktu di Colab itu termasuk jaringan, jadi **bukan** ukuran CPU. Ukuran yang benar ada di Cloudflare:

1. Buka **Workers & Pages → mathmap-spike → Metrics**.
2. Lihat **CPU time** (cari angka p50 dan p99) dan **Errors**.
3. Cek apakah ada error **1102 "Worker exceeded resource limits"** (di dashboard tertulis *Exceeded CPU Time Limits*).

## Kriteria lulus

| Pertanyaan | Lulus jika |
|---|---|
| `/api/spike/start` dan `/api/spike/submit` | CPU p99 di bawah 10 ms, tanpa error 1102 |
| `/api/spike/full-cycle` (start + submit dalam satu request) | Tanpa error 1102. Ini dua kali beban request asli, jadi kalau lulus, yang asli aman |
| Request pertama setelah 10 menit diam (sel 6) | Tidak ada error 1102 |

Kalau `full-cycle` gagal tetapi `start` dan `submit` terpisah lulus, itu masih bisa diterima karena aplikasi asli memanggilnya terpisah. Tapi uji keduanya satu per satu lewat `uji("POST", ...)` supaya jelas.

## Yang tidak diuji eksperimen ini

- **Database.** Cloudflare tidak punya disk, jadi SQLite harus diganti (D1 atau Neon). Itu pekerjaan terpisah.
- **Panggilan ke LLM.** Waktu menunggu jawaban Nebius umumnya tidak dihitung sebagai CPU, tapi belum diuji di sini.
- **Paket berat seperti sympy.** Jika dipakai di jalur request, perlu diuji sendiri, karena bisa memakan CPU dan memori jauh lebih besar.
- **Apakah waktu start (impor FastAPI dan bank soal) ikut dihitung ke batas 10 ms.** Dokumentasi tidak menjelaskannya. Sel 6 dibuat untuk menangkap hal ini.

## Setelah selesai

- Hapus token di Cloudflare (**My Profile → API Tokens → Roll/Delete**).
- Kalau mau menghapus Worker uji: dashboard → Workers & Pages → mathmap-spike → Settings → Delete.
- Kirim hasilnya ke saya: angka CPU p50/p99, jumlah error 1102, dan hasil sel 5 dan 6.

---

# Putaran 2: database, login, dan beban mirip request asli

Hasil putaran 1: 605 request, 0 error, CPU sekitar 7 ms (angka persentilnya belum terbaca).
Putaran 2 menambah tiga hal yang belum teruji.

| Endpoint | Yang diukur |
|---|---|
| `POST /api/spike/login` | Verifikasi ID token RS256 (seperti Google) lalu terbitkan token sesi. Terjadi sekali per login |
| `GET /api/spike/auth` | Hanya verifikasi token sesi (HS256). Terjadi di **setiap** request |
| `GET /api/spike/db` | Token sesi + 1 INSERT + 1 SELECT ke database D1 |
| `POST /api/spike/real` | Token sesi + SELECT + pilih 10 soal + INSERT. Paling mirip request asli |

Sympy **tidak diuji** karena tidak perlu: sympy hanya dipakai pemeriksa jawaban di `app/tools.py`,
yang hanya dipanggil agent lama (`/api/agent/chat`, tidak dipakai UI). Di versi Cloudflare, fungsi
`get_mastery_map` dan `get_goal` dipindah ke file tanpa sympy.

## Menyiapkan D1 (sekali saja, di dashboard)

1. dash.cloudflare.com, menu **Storage & Databases → D1 SQL Database → Create database**.
2. Nama: `mathmap-spike-db`. Buat.
3. Salin **Database ID** (deretan huruf dan angka panjang). Dimasukkan saat sel Colab bertanya.

Tabel dibuat otomatis oleh Worker saat request pertama, jadi token API tidak perlu izin D1.
Batas D1 gratis: 100.000 baris ditulis per hari, jadi uji ini (sekitar 400 tulis) aman.

## Kriteria lulus

| Pertanyaan | Lulus jika |
|---|---|
| Semua endpoint | Tidak ada error 1102 dan tidak ada status 5xx |
| `POST /api/spike/real` | CPU p99 di bawah 10 ms, dengan sisa ruang yang jelas |
| Request pertama setelah diam 10 menit | Tidak ada error 1102 |

Cara membaca CPU: dashboard Cloudflare → mathmap-spike → Metrics, pilih rentang **Last hour**,
dan baca P50 dan P99. Tiap endpoint diuji di menit yang berbeda (ada jeda 65 detik) supaya
grafik per menit bisa dibandingkan. Sel Colab juga mencoba `wrangler tail` yang bisa memuat
`cpuTime` per request; kalau tidak tersedia, pakai dashboard.
