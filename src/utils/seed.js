const bcrypt = require('bcrypt');
const { User, Kategori, Buku, Peminjaman, Denda, Ulasan } = require('../models');

async function seedInitialData() {
  const userCount = await User.count();
  if (userCount > 0) return;

  const adminPass = await bcrypt.hash('pustakawan221', 10);
  const mhsPass = await bcrypt.hash('anggota123', 10);

  const [admin, mhs1, mhs2] = await User.bulkCreate(
    [
      {
        nama: 'Maulina Khamidah',
        nim: '20240140221',
        email: 'maulina.admin@perpus.umy.ac.id',
        password_hash: adminPass,
        role: 'ADMIN',
        prodi: 'Teknologi Informasi'
      },
      {
        nama: 'Rania Dewi',
        nim: '20240140150',
        email: 'rania@student.umy.ac.id',
        password_hash: mhsPass,
        role: 'ANGGOTA',
        prodi: 'Teknologi Informasi'
      },
      {
        nama: 'Ahmad Arsyad',
        nim: '20240140101',
        email: 'arsyad@student.umy.ac.id',
        password_hash: mhsPass,
        role: 'ANGGOTA',
        prodi: 'Sistem Informasi'
      }
    ],
    { returning: true }
  );

  const [katWeb, katDb, katAi, katRpl] = await Kategori.bulkCreate(
    [
      { nama_kategori: 'Pemrograman Web & API', kode_rak: 'RAK-A1', deskripsi: 'Referensi Express.js, REST API, dan arsitektur web modern' },
      { nama_kategori: 'Basis Data', kode_rak: 'RAK-B2', deskripsi: 'PostgreSQL, perancangan ERD, dan normalisasi database' },
      { nama_kategori: 'Kecerdasan Buatan', kode_rak: 'RAK-C1', deskripsi: 'Machine learning, NLP, dan pengantar AI terapan' },
      { nama_kategori: 'Rekayasa Perangkat Lunak', kode_rak: 'RAK-D3', deskripsi: 'Analisis SRS, UML, pengujian, dan clean architecture' }
    ],
    { returning: true }
  );

  const [b1, b2, b3, b4] = await Buku.bulkCreate(
    [
      {
        judul: 'Membangun REST API dengan Node.js & Express',
        penulis: 'Budi Raharjo',
        penerbit: 'Informatika Bandung',
        tahun_terbit: 2025,
        isbn: '978-602-1234-01-1',
        stok_total: 5,
        stok_tersedia: 4,
        kategori_id: katWeb.id_kategori
      },
      {
        judul: 'PostgreSQL Praktis untuk Aplikasi Enterprise',
        penulis: 'Andi Kristanto',
        penerbit: 'Andi Publisher',
        tahun_terbit: 2024,
        isbn: '978-602-1234-02-8',
        stok_total: 4,
        stok_tersedia: 3,
        kategori_id: katDb.id_kategori
      },
      {
        judul: 'Clean Architecture & Design Patterns',
        penulis: 'Robert C. Martin',
        penerbit: 'Prentice Hall',
        tahun_terbit: 2023,
        isbn: '978-013-4494-16-6',
        stok_total: 3,
        stok_tersedia: 3,
        kategori_id: katRpl.id_kategori
      },
      {
        judul: 'Dasar-Dasar Machine Learning Modern',
        penulis: 'Suyanto',
        penerbit: 'Informatika Bandung',
        tahun_terbit: 2025,
        isbn: '978-602-1234-04-2',
        stok_total: 4,
        stok_tersedia: 4,
        kategori_id: katAi.id_kategori
      }
    ],
    { returning: true }
  );

  const [p1, p2] = await Peminjaman.bulkCreate(
    [
      {
        kode_pinjam: 'PJM-2026-001',
        user_id: mhs1.id_user,
        buku_id: b1.id_buku,
        tanggal_pinjam: '2026-12-10',
        tanggal_jatuh_tempo: '2026-12-17',
        tanggal_kembali: null,
        status: 'TERLAMBAT',
        catatan: 'Dipinjam untuk referensi tugas Web Service'
      },
      {
        kode_pinjam: 'PJM-2026-002',
        user_id: mhs2.id_user,
        buku_id: b2.id_buku,
        tanggal_pinjam: '2026-12-20',
        tanggal_jatuh_tempo: '2026-12-27',
        tanggal_kembali: null,
        status: 'DIPINJAM',
        catatan: 'Persiapan belajar PostgreSQL'
      }
    ],
    { returning: true }
  );

  await Denda.create({
    peminjaman_id: p1.id_peminjaman,
    user_id: mhs1.id_user,
    jumlah_denda: 10000,
    keterangan: 'Keterlambatan pengembalian 5 hari (Rp2.000/hari)',
    status_bayar: 'BELUM_LUNAS',
    tanggal_bayar: null
  });

  await Ulasan.bulkCreate([
    {
      user_id: mhs1.id_user,
      buku_id: b1.id_buku,
      rating: 5,
      komentar: 'Penjelasan Express, Sequelize, dan JWT sangat mudah diikuti.'
    },
    {
      user_id: mhs2.id_user,
      buku_id: b2.id_buku,
      rating: 4,
      komentar: 'Contoh relasi tabel PostgreSQL sangat membantu praktikum.'
    },
    {
      user_id: admin.id_user,
      buku_id: b3.id_buku,
      rating: 5,
      komentar: 'Wajib dibaca untuk memahami pemisahan Routes, Controller, dan Model.'
    }
  ]);
}

module.exports = { seedInitialData };
