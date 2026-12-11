# Panduan Deploy: Vercel + Neon + Login Google

Semua langkah ini **gratis**. Lakukan berurutan. Catatan penting di akhir.

## 1. Buat database di Neon (±5 menit)

1. Buka https://neon.com → **Sign up** (boleh pakai akun GitHub/Google).
2. **Create project**. Nama bebas (mis. `mathmap`). **Region: AWS Asia Pacific (Singapore)** — paling dekat ke Indonesia dan ke server Vercel yang kita pilih (`sin1`).
3. Di halaman project, klik **Connect**. Nyalakan opsi **Connection pooling** (alamatnya ada kata `-pooler`).
4. Salin **connection string** (diawali `postgresql://`). Ini rahasia: jangan ditempel di chat atau GitHub.

Tabel dibuat otomatis saat aplikasi pertama kali jalan. Tidak perlu SQL apa pun.

## 2. Buat Login Google (±10 menit)

1. Buka https://console.cloud.google.com → buat **project baru** (mis. `MathMap`).
2. Menu **APIs & Services → OAuth consent screen** (atau **Google Auth Platform**):
   - Jenis: **External**. Isi nama aplikasi (`MathMap AI`), email dukungan, email kontak.
   - Setelah selesai, klik **Publish app** (status *In production*). Kalau dibiarkan *Testing*, hanya akun yang Anda daftarkan yang bisa login.
3. **Credentials → Create credentials → OAuth client ID** → jenis **Web application**.
4. **Authorized JavaScript origins**: tambahkan alamat situs Anda, mis. `https://nama-project.vercel.app` (dan `http://localhost:8000` untuk uji di laptop). *Authorized redirect URIs* tidak perlu diisi.
5. Salin **Client ID** (berakhiran `.apps.googleusercontent.com`). Ini bukan rahasia.

## 3. Deploy ke Vercel (±10 menit)

1. Buka https://vercel.com → login dengan GitHub → **Add New → Project** → pilih repo `MathMap-AI`.
2. **Branch**: buka *Settings → Git → Production Branch*, isi `further-improvement` (supaya `main` yang dipakai Render tidak tersentuh).
3. Framework akan terdeteksi sebagai FastAPI otomatis. Jangan ubah build command.
4. Sebelum klik **Deploy**, buka **Environment Variables** dan isi:

| Nama | Isi |
|---|---|
| `NEBIUS_API_KEY` | kunci Nebius Anda |
| `DATABASE_URL` | connection string dari Neon (langkah 1) |
| `SESSION_SECRET` | teks acak panjang (≥32 huruf). Buat di https://1password.com/password-generator atau ketik acak |
| `GOOGLE_CLIENT_ID` | Client ID dari langkah 2 |
| `TRUSTED_PROXY_HOPS` | `1` |
| `RL_GLOBAL_PER_DAY` | `500` (rem biaya harian untuk seluruh pengguna; naikkan pelan-pelan) |

5. Klik **Deploy**. Setelah selesai Anda mendapat alamat `https://....vercel.app`.
6. Kembali ke Google Cloud (langkah 2.4) dan pastikan alamat itu sudah ada di *Authorized JavaScript origins*.

## 4. Cek hasilnya

- Buka alamatnya → app tampil sebagai **tamu**. Kerjakan satu tes.
- Buka **Profile (ikon di kanan atas) → Continue with Google**. Setelah login, progres tamu ikut pindah ke akun.
- Buka dari HP lain, login dengan akun yang sama → progres sama.
- Buka `https://alamat-anda.vercel.app/health` → harus tampil `MathMap AI jalan`.
- Untuk memeriksa pengaturan `TRUSTED_PROXY_HOPS`, isi sementara `DEBUG_WHOAMI=1`, buka `/api/_whoami`; `ip_used` harus IP Anda sendiri. Setelah itu **hapus** variabel tersebut.

## Catatan penting

- **Vercel Hobby = non-komersial.** Cukup untuk hackathon/uji coba. Sebelum Freemium/berbayar, pindah ke hosting berbayar (mis. Vercel Pro atau Cloudflare Workers Paid).
- **Neon gratis tidur** setelah 5 menit tidak dipakai; permintaan pertama sesudahnya bisa lambat ±1 detik. Normal.
- **Jangan hubungkan Render/`main`.** Branch `main` + Render tetap sebagai versi hackathon.
- Rahasia (`DATABASE_URL`, `SESSION_SECRET`, `NEBIUS_API_KEY`) hanya dimasukkan di dasbor Vercel, tidak pernah di kode atau chat.
- Jalankan di laptop: `pip install -r requirements.txt`, lalu `python -m uvicorn app.main:app --port 8000` (tanpa `DATABASE_URL` memakai file SQLite lokal).
