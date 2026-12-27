const { Op } = require('sequelize');
const { Buku, Kategori, Ulasan, User, Peminjaman } = require('../models');
const { invalidateCatalogCache } = require('./chatbot.controller');

exports.getAll = async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim();
    const kategoriId = req.query.kategori_id;
    const where = {};

    if (kategoriId !== undefined && String(kategoriId).trim() !== '') {
      const parsedKategoriId = Number(kategoriId);
      if (!Number.isInteger(parsedKategoriId) || parsedKategoriId < 1) {
        return res.status(400).json({ success: false, message: 'Parameter kategori_id harus berupa angka positif' });
      }
      where.kategori_id = parsedKategoriId;
    }
    if (search) {
      where[Op.or] = [
        { judul: { [Op.iLike]: `%${search}%` } },
        { penulis: { [Op.iLike]: `%${search}%` } },
        { penerbit: { [Op.iLike]: `%${search}%` } },
        { isbn: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const data = await Buku.findAll({
      where,
      include: [{ model: Kategori, as: 'kategori', attributes: ['id_kategori', 'nama_kategori', 'kode_rak'] }],
      order: [['id_buku', 'DESC']]
    });
    return res.json({ success: true, total: data.length, data });
  } catch (err) {
    return next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const item = await Buku.findByPk(req.params.id, {
      include: [
        { model: Kategori, as: 'kategori', attributes: ['id_kategori', 'nama_kategori', 'kode_rak'] },
        {
          model: Ulasan,
          as: 'daftarUlasan',
          include: [{ model: User, as: 'pengulas', attributes: ['id_user', 'nama', 'prodi'] }]
        }
      ]
    });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Buku tidak ditemukan' });
    }
    return res.json({ success: true, data: item });
  } catch (err) {
    return next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const kategori = await Kategori.findByPk(req.body.kategori_id);
    if (!kategori) {
      return res.status(404).json({ success: false, message: 'Kategori tujuan tidak ditemukan' });
    }
    const isbn = String(req.body.isbn || '').trim();
    const dup = await Buku.findOne({ where: { isbn } });
    if (dup) {
      return res.status(409).json({ success: false, message: 'ISBN sudah terdaftar' });
    }

    const stokTotal = Number(req.body.stok_total ?? 1);
    const stokTersedia = req.body.stok_tersedia !== undefined ? Number(req.body.stok_tersedia) : stokTotal;

    const created = await Buku.create({
      judul: String(req.body.judul || '').trim(),
      penulis: String(req.body.penulis || '').trim(),
      penerbit: String(req.body.penerbit || 'UMY Press').trim(),
      tahun_terbit: Number(req.body.tahun_terbit || 2025),
      isbn,
      stok_total: stokTotal,
      stok_tersedia: Math.min(stokTersedia, stokTotal),
      kategori_id: kategori.id_kategori
    });
    invalidateCatalogCache();
    return res.status(201).json({ success: true, message: 'Buku berhasil ditambahkan', data: created });
  } catch (err) {
    return next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const item = await Buku.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Buku tidak ditemukan' });
    }
    if (req.body.kategori_id !== undefined) {
      const kat = await Kategori.findByPk(req.body.kategori_id);
      if (!kat) return res.status(404).json({ success: false, message: 'Kategori tujuan tidak ditemukan' });
    }
    if (req.body.isbn !== undefined) {
      const nextIsbn = String(req.body.isbn).trim();
      const dupIsbn = await Buku.findOne({ where: { isbn: nextIsbn, id_buku: { [Op.ne]: item.id_buku } } });
      if (dupIsbn) {
        return res.status(409).json({ success: false, message: 'ISBN sudah terdaftar' });
      }
    }
    const nextTotal = req.body.stok_total !== undefined ? Number(req.body.stok_total) : item.stok_total;
    const nextTersedia =
      req.body.stok_tersedia !== undefined
        ? Math.min(Number(req.body.stok_tersedia), nextTotal)
        : Math.min(item.stok_tersedia, nextTotal);

    await item.update({
      judul: req.body.judul !== undefined ? String(req.body.judul).trim() : item.judul,
      penulis: req.body.penulis !== undefined ? String(req.body.penulis).trim() : item.penulis,
      penerbit: req.body.penerbit !== undefined ? String(req.body.penerbit).trim() : item.penerbit,
      tahun_terbit: req.body.tahun_terbit !== undefined ? Number(req.body.tahun_terbit) : item.tahun_terbit,
      isbn: req.body.isbn !== undefined ? String(req.body.isbn).trim() : item.isbn,
      stok_total: nextTotal,
      stok_tersedia: nextTersedia,
      kategori_id: req.body.kategori_id !== undefined ? Number(req.body.kategori_id) : item.kategori_id
    });
    invalidateCatalogCache();
    return res.json({ success: true, message: 'Data buku diperbarui', data: item });
  } catch (err) {
    return next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const item = await Buku.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Buku tidak ditemukan' });
    }
    const activeLoans = await Peminjaman.count({
      where: { buku_id: item.id_buku, status: { [Op.ne]: 'DIKEMBALIKAN' } }
    });
    if (activeLoans > 0) {
      return res.status(409).json({
        success: false,
        message: 'Buku tidak dapat dihapus karena masih sedang dipinjam'
      });
    }
    await item.destroy();
    invalidateCatalogCache();
    return res.json({ success: true, message: 'Buku berhasil dihapus' });
  } catch (err) {
    return next(err);
  }
};
