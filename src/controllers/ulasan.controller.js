const { Op } = require('sequelize');
const { Ulasan, Buku, User } = require('../models');

exports.getAll = async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim();
    const bukuId = req.query.buku_id;
    const where = {};

    if (bukuId) {
      where.buku_id = Number(bukuId);
    }
    if (search) {
      where[Op.or] = [{ komentar: { [Op.iLike]: `%${search}%` } }];
    }

    const data = await Ulasan.findAll({
      where,
      include: [
        { model: User, as: 'pengulas', attributes: ['id_user', 'nama', 'prodi'] },
        { model: Buku, as: 'buku', attributes: ['id_buku', 'judul', 'penulis'] }
      ],
      order: [['id_ulasan', 'DESC']]
    });
    return res.json({ success: true, total: data.length, data });
  } catch (err) {
    return next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const item = await Ulasan.findByPk(req.params.id, {
      include: [
        { model: User, as: 'pengulas', attributes: ['id_user', 'nama', 'prodi'] },
        { model: Buku, as: 'buku', attributes: ['id_buku', 'judul', 'penulis'] }
      ]
    });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Ulasan tidak ditemukan' });
    }
    return res.json({ success: true, data: item });
  } catch (err) {
    return next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const buku = await Buku.findByPk(req.body.buku_id);
    if (!buku) {
      return res.status(404).json({ success: false, message: 'Buku tidak ditemukan' });
    }
    const created = await Ulasan.create({
      user_id: req.user.id_user,
      buku_id: buku.id_buku,
      rating: Number(req.body.rating),
      komentar: String(req.body.komentar || '').trim()
    });
    return res.status(201).json({ success: true, message: 'Ulasan berhasil ditambahkan', data: created });
  } catch (err) {
    return next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const item = await Ulasan.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Ulasan tidak ditemukan' });
    }
    const isAdmin = String(req.user?.role || '').toUpperCase() === 'ADMIN';
    if (!isAdmin && item.user_id !== req.user.id_user) {
      return res.status(403).json({ success: false, message: 'Anda hanya boleh mengubah ulasan milik sendiri' });
    }
    await item.update({
      rating: req.body.rating !== undefined ? Number(req.body.rating) : item.rating,
      komentar: req.body.komentar !== undefined ? String(req.body.komentar).trim() : item.komentar
    });
    return res.json({ success: true, message: 'Ulasan diperbarui', data: item });
  } catch (err) {
    return next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const item = await Ulasan.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Ulasan tidak ditemukan' });
    }
    const isAdmin = String(req.user?.role || '').toUpperCase() === 'ADMIN';
    if (!isAdmin && item.user_id !== req.user.id_user) {
      return res.status(403).json({ success: false, message: 'Anda hanya boleh menghapus ulasan milik sendiri' });
    }
    await item.destroy();
    return res.json({ success: true, message: 'Ulasan dihapus' });
  } catch (err) {
    return next(err);
  }
};
