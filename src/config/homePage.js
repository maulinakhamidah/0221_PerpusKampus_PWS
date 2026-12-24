const homeHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>PerpusKampus REST API - 0221_PerpusKampus_PWS</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      background-color: #f4f6f9;
      color: #1f2933;
      line-height: 1.55;
    }
    header {
      background-color: #1e3a5f;
      color: #ffffff;
      border-bottom: 3px solid #2563eb;
      padding: 20px 24px;
    }
    .wrap {
      max-width: 920px;
      margin: 0 auto;
    }
    header h1 {
      margin: 0 0 4px 0;
      font-size: 22px;
      font-weight: 600;
    }
    header p {
      margin: 0;
      font-size: 14px;
      color: #cbd5e1;
    }
    main {
      padding: 24px;
    }
    .card {
      background: #ffffff;
      border: 1px solid #d9e2ec;
      border-radius: 6px;
      padding: 20px;
      margin-bottom: 18px;
    }
    .card h2 {
      margin: 0 0 10px 0;
      font-size: 16px;
      color: #1e3a5f;
      border-bottom: 1px solid #e6ecf2;
      padding-bottom: 8px;
    }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      margin-top: 14px;
    }
    a.btn {
      display: inline-block;
      padding: 9px 16px;
      border-radius: 5px;
      font-size: 14px;
      font-weight: 600;
      text-decoration: none;
    }
    a.btn-primary {
      background-color: #2563eb;
      color: #ffffff;
      border: 1px solid #1d4ed8;
    }
    a.btn-primary:hover { background-color: #1d4ed8; }
    a.btn-secondary {
      background-color: #f8fafc;
      color: #1e3a5f;
      border: 1px solid #bcccdc;
    }
    a.btn-secondary:hover { background-color: #e6ecf2; }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 13.5px;
    }
    th, td {
      text-align: left;
      padding: 9px 10px;
      border-bottom: 1px solid #e6ecf2;
    }
    th {
      background-color: #f0f4f8;
      color: #334e68;
      font-weight: 600;
    }
    code {
      background-color: #f0f4f8;
      color: #1e3a5f;
      padding: 2px 6px;
      border-radius: 4px;
      font-family: Consolas, "Courier New", monospace;
      font-size: 12.5px;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 14px;
    }
    .info-box {
      background-color: #f8fafc;
      border: 1px solid #d9e2ec;
      border-radius: 5px;
      padding: 12px 14px;
      font-size: 13.5px;
    }
    .info-box strong {
      display: block;
      margin-bottom: 4px;
      color: #1e3a5f;
    }
    footer {
      text-align: center;
      font-size: 12.5px;
      color: #627d98;
      padding: 8px 24px 24px;
    }
  </style>
</head>
<body>
  <header>
    <div class="wrap">
      <h1>PerpusKampus REST API</h1>
      <p>0221_PerpusKampus_PWS | Backend Pengelolaan Perpustakaan Kampus (Express, Sequelize, PostgreSQL, JWT)</p>
    </div>
  </header>

  <main class="wrap">
    <section class="card">
      <h2>Dokumentasi & Pengujian API</h2>
      <p style="margin: 0; font-size: 14px; color: #334e68;">
        Server backend aktif dan siap diuji. Gunakan halaman Swagger UI untuk mencoba seluruh endpoint secara langsung atau cek status koneksi database PostgreSQL.
      </p>
      <div class="actions">
        <a class="btn btn-primary" href="/api-docs">Buka Swagger UI (/api-docs)</a>
        <a class="btn btn-secondary" href="/chatbot">Buka Chatbot AI (/chatbot)</a>
        <a class="btn btn-secondary" href="/health">Cek Status Database (/health)</a>
        <a class="btn btn-secondary" href="/api-docs.json">OpenAPI JSON (/api-docs.json)</a>
      </div>
    </section>

    <section class="card">
      <h2>Daftar Endpoint Utama</h2>
      <table>
        <thead>
          <tr>
            <th>Modul</th>
            <th>Base Path</th>
            <th>Operasi</th>
            <th>Hak Akses</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Autentikasi</td>
            <td><code>/api/auth</code></td>
            <td>Register, Login, Refresh Token, Profil (<code>/me</code>)</td>
            <td>Publik &amp; Bearer JWT</td>
          </tr>
          <tr>
            <td>Kategori Buku</td>
            <td><code>/api/kategori</code></td>
            <td>Create, Read, Update, Delete, Search (<code>?search=</code>)</td>
            <td>Read Publik / Kelola ADMIN</td>
          </tr>
          <tr>
            <td>Katalog Buku</td>
            <td><code>/api/buku</code></td>
            <td>Create, Read, Update, Delete, Search (<code>?search=</code>)</td>
            <td>Read Publik / Kelola ADMIN</td>
          </tr>
          <tr>
            <td>Peminjaman</td>
            <td><code>/api/peminjaman</code></td>
            <td>Pinjam, Pengembalian, Update Stok &amp; Denda Otomatis, Search</td>
            <td>ANGGOTA (milik sendiri) / ADMIN</td>
          </tr>
          <tr>
            <td>Denda</td>
            <td><code>/api/denda</code></td>
            <td>Catat, Lihat Tagihan, Pelunasan, Hapus, Search</td>
            <td>ANGGOTA (milik sendiri) / ADMIN</td>
          </tr>
          <tr>
            <td>Ulasan Buku</td>
            <td><code>/api/ulasan</code></td>
            <td>Tambah, Lihat, Ubah, Hapus, Search Ulasan</td>
            <td>Read Publik / Kelola Pemilik &amp; ADMIN</td>
          </tr>
          <tr>
            <td>Chatbot AI</td>
            <td><code>/api/chatbot</code></td>
            <td>Tanya ketersediaan buku, rak &amp; aturan via OpenRouter AI</td>
            <td>Publik / Personalisasi JWT Opsional</td>
          </tr>
        </tbody>
      </table>
    </section>

    <section class="card">
      <h2>Akun Pengujian (Seed Awal)</h2>
      <div class="grid-2">
        <div class="info-box">
          <strong>Role: ADMIN (Pustakawan)</strong>
          Email: <code>maulina.admin@perpus.umy.ac.id</code><br />
          NIM: <code>20240140221</code><br />
          Password: <code>pustakawan221</code>
        </div>
        <div class="info-box">
          <strong>Role: ANGGOTA (Mahasiswa)</strong>
          Email: <code>rania@student.umy.ac.id</code><br />
          NIM: <code>20240140150</code><br />
          Password: <code>anggota123</code>
        </div>
      </div>
    </section>
  </main>

  <footer>
    0221_PerpusKampus_PWS | Pengembangan Web Service 2026
  </footer>
</body>
</html>
`;

module.exports = homeHtml;
