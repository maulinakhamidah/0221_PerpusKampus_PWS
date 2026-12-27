const { body, param } = require('express-validator');

exports.idParam = [param('id').isInt({ min: 1 }).withMessage('Parameter id harus berupa angka positif')];

exports.registerRules = [
  body('nama').trim().notEmpty().withMessage('Nama wajib diisi'),
  body('nim').trim().notEmpty().withMessage('NIM wajib diisi'),
  body('email').trim().isEmail().withMessage('Format email tidak valid'),
  body('password').isLength({ min: 6 }).withMessage('Password minimal 6 karakter')
];

exports.loginRules = [
  body().custom((val) => {
    const id = String(val.email || val.nim || val.identifier || '').trim();
    if (!id) throw new Error('Email atau NIM wajib diisi');
    return true;
  }),
  body('password').notEmpty().withMessage('Password wajib diisi')
];

exports.refreshRules = [body('refreshToken').notEmpty().withMessage('refreshToken wajib diisi')];

exports.kategoriCreateRules = [
  body('nama_kategori').trim().notEmpty().withMessage('Nama kategori wajib diisi')
];

exports.kategoriUpdateRules = [
  body('nama_kategori').optional().trim().notEmpty().withMessage('Nama kategori tidak boleh kosong'),
  body('kode_rak').optional().trim().notEmpty().withMessage('Kode rak tidak boleh kosong')
];

exports.bukuCreateRules = [
  body('judul').trim().notEmpty().withMessage('Judul buku wajib diisi'),
  body('penulis').trim().notEmpty().withMessage('Nama penulis wajib diisi'),
  body('isbn').trim().notEmpty().withMessage('ISBN wajib diisi'),
  body('kategori_id').isInt({ min: 1 }).withMessage('kategori_id harus valid'),
  body('stok_total').optional().isInt({ min: 1 }).withMessage('stok_total minimal 1')
];

exports.bukuUpdateRules = [
  body('judul').optional().trim().notEmpty().withMessage('Judul buku tidak boleh kosong'),
  body('penulis').optional().trim().notEmpty().withMessage('Nama penulis tidak boleh kosong'),
  body('isbn').optional().trim().notEmpty().withMessage('ISBN tidak boleh kosong'),
  body('kategori_id').optional().isInt({ min: 1 }).withMessage('kategori_id harus valid'),
  body('stok_total').optional().isInt({ min: 1 }).withMessage('stok_total minimal 1'),
  body('stok_tersedia').optional().isInt({ min: 0 }).withMessage('stok_tersedia minimal 0')
];

exports.peminjamanCreateRules = [
  body('buku_id').isInt({ min: 1 }).withMessage('buku_id wajib diisi dan valid')
];

exports.peminjamanUpdateRules = [
  body('status')
    .optional()
    .trim()
    .customSanitizer((v) => String(v).toUpperCase())
    .isIn(['DIPINJAM', 'DIKEMBALIKAN', 'TERLAMBAT'])
    .withMessage('status harus DIPINJAM, DIKEMBALIKAN, atau TERLAMBAT')
];

exports.dendaCreateRules = [
  body('peminjaman_id').isInt({ min: 1 }).withMessage('peminjaman_id wajib valid'),
  body('jumlah_denda').isInt({ min: 1 }).withMessage('jumlah_denda harus lebih dari 0'),
  body('keterangan').trim().notEmpty().withMessage('Keterangan denda wajib diisi')
];

exports.dendaUpdateRules = [
  body('jumlah_denda').optional().isInt({ min: 1 }).withMessage('jumlah_denda harus lebih dari 0'),
  body('keterangan').optional().trim().notEmpty().withMessage('Keterangan denda tidak boleh kosong'),
  body('status_bayar')
    .optional()
    .trim()
    .customSanitizer((v) => String(v).toUpperCase())
    .isIn(['BELUM_LUNAS', 'LUNAS'])
    .withMessage('status_bayar harus BELUM_LUNAS atau LUNAS')
];

exports.ulasanCreateRules = [
  body('buku_id').isInt({ min: 1 }).withMessage('buku_id wajib diisi'),
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating harus antara 1 sampai 5'),
  body('komentar').trim().notEmpty().withMessage('Komentar ulasan wajib diisi')
];

exports.ulasanUpdateRules = [
  body('rating').optional().isInt({ min: 1, max: 5 }).withMessage('Rating harus antara 1 sampai 5'),
  body('komentar').optional().trim().notEmpty().withMessage('Komentar ulasan tidak boleh kosong')
];

exports.chatbotRules = [
  body().custom((val) => {
    const hasSingle = Boolean(String(val.message || '').trim());
    const hasArray = Array.isArray(val.messages) && val.messages.length > 0;
    if (!hasSingle && !hasArray) {
      throw new Error('Isi pesan (message atau messages) wajib dikirim');
    }
    return true;
  })
];
