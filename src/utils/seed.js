const bcrypt = require('bcrypt');
const { User, Kategori, Buku, Peminjaman, Denda, Ulasan } = require('../models');

const EXTRA_CATEGORIES = [
  { nama_kategori: 'Pemrograman Web & API', kode_rak: 'RAK-A1', deskripsi: 'Referensi Express.js, REST API, dan arsitektur web modern' },
  { nama_kategori: 'Basis Data', kode_rak: 'RAK-B2', deskripsi: 'PostgreSQL, perancangan ERD, dan normalisasi database' },
  { nama_kategori: 'Kecerdasan Buatan', kode_rak: 'RAK-C1', deskripsi: 'Machine learning, NLP, dan pengantar AI terapan' },
  { nama_kategori: 'Rekayasa Perangkat Lunak', kode_rak: 'RAK-D3', deskripsi: 'Analisis SRS, UML, pengujian, dan clean architecture' },
  { nama_kategori: 'Metodologi Penelitian & Skripsi', kode_rak: 'RAK-E1', deskripsi: 'Panduan penyusunan skripsi, proposal, dan metodologi riset' },
  { nama_kategori: 'Jaringan & Keamanan Siber', kode_rak: 'RAK-F1', deskripsi: 'Jaringan WAN, SDN, cloud computing, dan keamanan sistem' },
  { nama_kategori: 'Bisnis & Kewirausahaan', kode_rak: 'RAK-G2', deskripsi: 'Technopreneurship, startup, manajemen keuangan, dan pemasaran' },
  { nama_kategori: 'Pengembangan Diri & Psikologi', kode_rak: 'RAK-H1', deskripsi: 'Kebiasaan produktif, komunikasi, kesehatan mental, dan kepemimpinan' },
  { nama_kategori: 'Sastra & Novel', kode_rak: 'RAK-I2', deskripsi: 'Novel fiksi, sastra Indonesia, dan karya populer mahasiswa' },
  { nama_kategori: 'Sejarah & Filsafat', kode_rak: 'RAK-J1', deskripsi: 'Sejarah Nusantara, pemikiran Islam, dan pengantar filsafat' }
];

const CATALOG_BOOKS = [
  { judul: 'Membangun REST API dengan Node.js & Express', penulis: 'Budi Raharjo', penerbit: 'Informatika Bandung', tahun_terbit: 2025, isbn: '978-602-1234-01-1', stok_total: 5, stok_tersedia: 4, kategori: 'Pemrograman Web & API' },
  { judul: 'PostgreSQL Praktis untuk Aplikasi Enterprise', penulis: 'Andi Kristanto', penerbit: 'Andi Publisher', tahun_terbit: 2024, isbn: '978-602-1234-02-8', stok_total: 4, stok_tersedia: 3, kategori: 'Basis Data' },
  { judul: 'Clean Architecture & Design Patterns', penulis: 'Robert C. Martin', penerbit: 'Prentice Hall', tahun_terbit: 2023, isbn: '978-013-4494-16-6', stok_total: 3, stok_tersedia: 3, kategori: 'Rekayasa Perangkat Lunak' },
  { judul: 'Dasar-Dasar Machine Learning Modern', penulis: 'Suyanto', penerbit: 'Informatika Bandung', tahun_terbit: 2025, isbn: '978-602-1234-04-2', stok_total: 4, stok_tersedia: 4, kategori: 'Kecerdasan Buatan' },
  { judul: 'Belajar Fullstack JavaScript & React Modern', penulis: 'Eko Kurniawan Khannedy', penerbit: 'Informatika Bandung', tahun_terbit: 2025, isbn: '978-602-1234-05-9', stok_total: 6, stok_tersedia: 6, kategori: 'Pemrograman Web & API' },
  { judul: 'Pengembangan Aplikasi Android dengan Kotlin & Jetpack Compose', penulis: 'Nazruddin Safaat H', penerbit: 'Informatika Bandung', tahun_terbit: 2025, isbn: '978-602-1234-06-6', stok_total: 5, stok_tersedia: 5, kategori: 'Pemrograman Web & API' },
  { judul: 'Perancangan Basis Data Relasional & SQL Lanjut', penulis: 'Abdul Kadir', penerbit: 'Andi Publisher', tahun_terbit: 2024, isbn: '978-602-1234-07-3', stok_total: 4, stok_tersedia: 4, kategori: 'Basis Data' },
  { judul: 'Deep Learning dan Pemrosesan Bahasa Alami (NLP)', penulis: 'Ian Goodfellow', penerbit: 'MIT Press', tahun_terbit: 2023, isbn: '978-602-1234-08-0', stok_total: 3, stok_tersedia: 2, kategori: 'Kecerdasan Buatan' },
  { judul: 'Panduan Praktis Penulisan Skripsi & Tugas Akhir Informatika', penulis: 'Jogiyanto Hartono', penerbit: 'Andi Publisher', tahun_terbit: 2025, isbn: '978-602-1234-09-7', stok_total: 7, stok_tersedia: 6, kategori: 'Metodologi Penelitian & Skripsi' },
  { judul: 'Metode Penelitian Kuantitatif, Kualitatif, dan R&D', penulis: 'Sugiyono', penerbit: 'Alfabeta', tahun_terbit: 2024, isbn: '978-602-1234-10-3', stok_total: 8, stok_tersedia: 7, kategori: 'Metodologi Penelitian & Skripsi' },
  { judul: 'Software Requirement Specification (SRS) & Pengujian Sistem', penulis: 'Roger S. Pressman', penerbit: 'McGraw-Hill', tahun_terbit: 2023, isbn: '978-602-1234-11-0', stok_total: 4, stok_tersedia: 4, kategori: 'Rekayasa Perangkat Lunak' },
  { judul: 'Jaringan Komputer, WAN, dan Software-Defined Networking (SDN)', penulis: 'Onno W. Purbo', penerbit: 'Andi Publisher', tahun_terbit: 2024, isbn: '978-602-1234-12-7', stok_total: 5, stok_tersedia: 5, kategori: 'Jaringan & Keamanan Siber' },
  { judul: 'Cloud Computing, Virtualisasi & Keamanan Jaringan', penulis: 'Iwan Sofana', penerbit: 'Informatika Bandung', tahun_terbit: 2025, isbn: '978-602-1234-13-4', stok_total: 4, stok_tersedia: 4, kategori: 'Jaringan & Keamanan Siber' },
  { judul: 'The Lean Startup: Merintis Bisnis Digital dari Nol', penulis: 'Eric Ries', penerbit: 'Bentang Pustaka', tahun_terbit: 2022, isbn: '978-602-1234-14-1', stok_total: 5, stok_tersedia: 4, kategori: 'Bisnis & Kewirausahaan' },
  { judul: 'Technopreneurship & Strategi Validasi Model Bisnis', penulis: 'Rhenald Kasali', penerbit: 'Gramedia Pustaka Utama', tahun_terbit: 2024, isbn: '978-602-1234-15-8', stok_total: 6, stok_tersedia: 6, kategori: 'Bisnis & Kewirausahaan' },
  { judul: 'Manajemen Keuangan Pribadi & Dasar Investasi Mahasiswa', penulis: 'Prita Hapsari Ghozie', penerbit: 'Gramedia Pustaka Utama', tahun_terbit: 2024, isbn: '978-602-1234-16-5', stok_total: 4, stok_tersedia: 4, kategori: 'Bisnis & Kewirausahaan' },
  { judul: 'Atomic Habits: Perubahan Kecil yang Memberikan Hasil Luar Biasa', penulis: 'James Clear', penerbit: 'Gramedia Pustaka Utama', tahun_terbit: 2023, isbn: '978-602-1234-17-2', stok_total: 6, stok_tersedia: 5, kategori: 'Pengembangan Diri & Psikologi' },
  { judul: 'Filosofi Teras: Mengatasi Kecemasan dengan Stoikisme', penulis: 'Henry Manampiring', penerbit: 'Kompas Penerbit Buku', tahun_terbit: 2023, isbn: '978-602-1234-18-9', stok_total: 5, stok_tersedia: 4, kategori: 'Pengembangan Diri & Psikologi' },
  { judul: 'Seni Berbicara dan Public Speaking di Depan Publik', penulis: 'Larry King', penerbit: 'Gramedia Pustaka Utama', tahun_terbit: 2022, isbn: '978-602-1234-19-6', stok_total: 4, stok_tersedia: 4, kategori: 'Pengembangan Diri & Psikologi' },
  { judul: 'Laskar Pelangi', penulis: 'Andrea Hirata', penerbit: 'Bentang Pustaka', tahun_terbit: 2021, isbn: '978-602-1234-20-2', stok_total: 5, stok_tersedia: 5, kategori: 'Sastra & Novel' },
  { judul: 'Bumi Manusia', penulis: 'Pramoedya Ananta Toer', penerbit: 'Lentera Dipantara', tahun_terbit: 2022, isbn: '978-602-1234-21-9', stok_total: 4, stok_tersedia: 3, kategori: 'Sastra & Novel' },
  { judul: 'Pulang', penulis: 'Tere Liye', penerbit: 'Republika Penerbit', tahun_terbit: 2023, isbn: '978-602-1234-22-6', stok_total: 5, stok_tersedia: 5, kategori: 'Sastra & Novel' },
  { judul: 'Sejarah Nusantara yang Disembunyikan', penulis: 'Fatimah Ahmad', penerbit: 'Anak Hebat Indonesia', tahun_terbit: 2023, isbn: '978-602-1234-23-3', stok_total: 3, stok_tersedia: 3, kategori: 'Sejarah & Filsafat' },
  { judul: 'Pengantar Filsafat Ilmu & Logika Berpikir Kritis', penulis: 'Jujun S. Suriasumantri', penerbit: 'Pustaka Sinar Harapan', tahun_terbit: 2022, isbn: '978-602-1234-24-0', stok_total: 4, stok_tersedia: 4, kategori: 'Sejarah & Filsafat' }
];

async function ensureCatalogSeeded() {
  const [katCount, bookCount] = await Promise.all([Kategori.count(), Buku.count()]);
  if (katCount >= EXTRA_CATEGORIES.length && bookCount >= CATALOG_BOOKS.length) {
    return;
  }

  const katMap = {};
  for (const cat of EXTRA_CATEGORIES) {
    const [row] = await Kategori.findOrCreate({
      where: { nama_kategori: cat.nama_kategori },
      defaults: cat
    });
    katMap[cat.nama_kategori] = row.id_kategori;
  }

  for (const b of CATALOG_BOOKS) {
    await Buku.findOrCreate({
      where: { isbn: b.isbn },
      defaults: {
        judul: b.judul,
        penulis: b.penulis,
        penerbit: b.penerbit,
        tahun_terbit: b.tahun_terbit,
        isbn: b.isbn,
        stok_total: b.stok_total,
        stok_tersedia: b.stok_tersedia,
        kategori_id: katMap[b.kategori]
      }
    });
  }
}

async function seedInitialData() {
  await ensureCatalogSeeded();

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

  const allBooks = await Buku.findAll({ order: [['id_buku', 'ASC']] });
  const b1 = allBooks[0];
  const b2 = allBooks[1];
  const b3 = allBooks[2];

  const [p1] = await Peminjaman.bulkCreate(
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
