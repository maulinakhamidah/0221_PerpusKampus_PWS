# 0221_PerpusKampus_PWS

Backend REST API untuk manajemen perpustakaan dan peminjaman buku kampus. Dibuat untuk Final Project mata kuliah Pengembangan Web Service (PWS).

- Nama: Maulina Khamidah
- NIM: 20240140221
- Repository: https://github.com/maulinakhamidah/0221_PerpusKampus_PWS
- Link Deploy (Vercel): https://0221perpuskampuspws.vercel.app
- Swagger Docs: https://0221perpuskampuspws.vercel.app/api-docs
- Demo Chatbot: https://0221perpuskampuspws.vercel.app/chatbot
- Cek Database: https://0221perpuskampuspws.vercel.app/health

---

## Fitur yang Dibuat

1. **Autentikasi & Otorisasi**
   - Register, login, refresh token, dan cek profil (`/api/auth/me`).
   - Password di-hash dengan `bcrypt` dan autentikasi memakai JWT (`accessToken` + `refreshToken`).
   - Pembagian 2 role (`ADMIN` untuk pustakawan dan `ANGGOTA` untuk mahasiswa).

2. **Database PostgreSQL (6 Tabel Berelasi)**
   - `users`
   - `kategori`
   - `buku` (terhubung ke `kategori_id`)
   - `peminjaman` (terhubung ke `user_id` dan `buku_id`)
   - `denda` (terhubung ke `peminjaman_id` dan `user_id`)
   - `ulasan` (terhubung ke `user_id` dan `buku_id`)

3. **5 Fitur CRUDS (Create, Read, Update, Delete, Search)**
   - `/api/kategori` — kelola kategori dan kode rak buku (`?search=`).
   - `/api/buku` — kelola katalog dan stok buku (`?search=` & filter `kategori_id`).
   - `/api/peminjaman` — pengajuan pinjam otomatis kurangi `stok_tersedia`, dan pengembalian otomatis tambah stok lagi serta hitung denda keterlambatan Rp2.000/hari jika lewat jatuh tempo.
   - `/api/denda` — pantau tagihan denda pribadi (`ANGGOTA`) dan catat/lunasi denda (`ADMIN`).
   - `/api/ulasan` — rating (1–5) dan komentar buku; user biasa hanya bisa ubah/hapus ulasannya sendiri.

4. **Swagger, Chatbot OpenRouter, & Testing**
   - Dokumentasi OpenAPI 3.0 di `/api-docs` dan `/api-docs.json`.
   - Endpoint `POST /api/chatbot` (terhubung ke OpenRouter dan membaca katalog buku dari database, plus fallback lokal kalau API key tidak tersedia).
   - Koleksi Postman tersedia di `PerpusKampus_PWS.postman_collection.json`.

---

## Daftar Endpoint Utama

| Modul | Method & Endpoint | Akses |
|---|---|---|
| Health | `GET /health` | Publik |
| Auth | `POST /api/auth/register`, `/login`, `/refresh`, `GET /me` | Publik / Bearer JWT |
| Kategori | `GET /api/kategori`, `POST/PUT/DELETE /api/kategori` | Read publik, Write `ADMIN` |
| Buku | `GET /api/buku`, `POST/PUT/DELETE /api/buku` | Read publik, Write `ADMIN` |
| Peminjaman | `GET/POST/PUT/DELETE /api/peminjaman` | `ANGGOTA` (milik sendiri) & `ADMIN` |
| Denda | `GET/POST/PUT/DELETE /api/denda` | `ANGGOTA` (lihat milik sendiri) & `ADMIN` |
| Ulasan | `GET/POST/PUT/DELETE /api/ulasan` | Read publik, Write pemilik / `ADMIN` |
| Chatbot | `POST /api/chatbot` | Publik / Bearer JWT |

---

## Akun Demo (Data Awal Seeding)

Saat database pertama kali sinkron, sistem otomatis membuatkan data awal (10 kategori, 24 buku, contoh peminjaman/denda/ulasan, dan akun demo):

- **Admin (Pustakawan):** `maulina.admin@perpus.umy.ac.id` (password: `pustakawan221`)
- **Anggota (Mahasiswa):** `rania@student.umy.ac.id` (password: `anggota123`)

---

## Cara Menjalankan di Lokal

```bash
npm install
cp .env.example .env
# sesuaikan isi .env untuk koneksi PostgreSQL lokal atau DATABASE_URL Supabase
npm start
```

Untuk menjalankan unit test & integration test:

```bash
npm test
```

---

## Catatan Progress Mingguan

- **Minggu 1–2:** Setup project Node.js, Express, koneksi PostgreSQL pakai Sequelize, dan struktur folder (`config`, `models`, `middlewares`, `controllers`, `routes`).
- **Minggu 3–4:** Buat 6 model tabel berelasi (`User`, `Kategori`, `Buku`, `Peminjaman`, `Denda`, `Ulasan`) serta fungsi `seedInitialData`.
- **Minggu 5–6:** Tambah fitur register, login (`bcrypt`), JWT `accessToken` + `refreshToken`, dan middleware pembatasan role (`verifyToken`, `requireRole`).
- **Minggu 7–9:** Kerjakan 5 modul CRUDS lengkap termasuk transaksi stok buku dan hitung denda keterlambatan Rp2.000/hari saat pengembalian.
- **Minggu 10–12:** Buat dokumentasi Swagger `/api-docs`, rapikan error handling (`409 Conflict` untuk data unik duplikat), dan siapkan `vercel.json` + SSL Supabase.
- **Minggu 13–14:** Tambah fitur Chatbot pustakawan (`OpenRouter.ai`), automated test `npm test` (13 test), koleksi Postman, serta deploy & uji live di Vercel.
