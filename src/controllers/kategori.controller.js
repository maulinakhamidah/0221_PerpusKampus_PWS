const { Op } = require('sequelize');
const { Kategori, Buku } = require('../models');
const { invalidateCatalogCache } = require('./chatbot.controller');

exports.getAll = async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim();
    const where = {};
    if (search) {
      where[Op.or] = [
        { nama_kategori: { [Op.iLike]: `%${search}%` } },
        { kode_rak: { [Op.iLike]: `%${search}%` } },
        { deskripsi: { [Op.iLike]: `%${search}%` } }
      ];
    }
    const data = await Kategori.findAll({ where, order: [['id_kategori', 'ASC']] });
    return res.json({ success: true, total: data.length, data });
  } catch (err) {
    return next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const item = await Kategori.findByPk(req.params.id, {
      include: [{ model: Buku, as: 'daftarBuku' }]
    });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan' });
    }
    return res.json({ success: true, data: item });
  } catch (err) {
    return next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const nama_kategori = String(req.body.nama_kategori || '').trim();
    const existing = await Kategori.findOne({ where: { nama_kategori } });
    if (existing) {
      return res.status(409).json({ success: false, message: 'Nama kategori sudah ada' });
    }
    const created = await Kategori.create({
      nama_kategori,
      kode_rak: String(req.body.kode_rak || 'RAK-A1').trim(),
      deskripsi: req.body.deskripsi ? String(req.body.deskripsi).trim() : null
    });
    invalidateCatalogCache();
    return res.status(201).json({ success: true, message: 'Kategori berhasil ditambahkan', data: created });
  } catch (err) {
    return next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const item = await Kategori.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan' });
    }
    await item.update({
      nama_kategori: req.body.nama_kategori !== undefined ? String(req.body.nama_kategori).trim() : item.nama_kategori,
      kode_rak: req.body.kode_rak !== undefined ? String(req.body.kode_rak).trim() : item.kode_rak,
      deskripsi: req.body.deskripsi !== undefined ? String(req.body.deskripsi).trim() : item.deskripsi
    });
    invalidateCatalogCache();
    return res.json({ success: true, message: 'Kategori diperbarui', data: item });
  } catch (err) {
    return next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const item = await Kategori.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Kategori tidak ditemukan' });
    }
    const usedCount = await Buku.count({ where: { kategori_id: item.id_kategori } });
    if (usedCount > 0) {
      return res.status(409).json({
        success: false,
        message: 'Kategori tidak dapat dihapus karena masih memiliki data buku'
      });
    }
    await item.destroy();
    invalidateCatalogCache();
    return res.json({ success: true, message: 'Kategori berhasil dihapus' });
  } catch (err) {
    return next(err);
  }
};
