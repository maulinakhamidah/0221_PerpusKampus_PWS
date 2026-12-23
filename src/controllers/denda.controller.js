const { Op } = require('sequelize');
const { Denda, Peminjaman, User } = require('../models');

exports.getAll = async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim();
    const isAdmin = String(req.user?.role || '').toUpperCase() === 'ADMIN';
    const where = {};

    if (!isAdmin) {
      where.user_id = req.user.id_user;
    }
    if (search) {
      where[Op.or] = [
        { status_bayar: { [Op.iLike]: `%${search}%` } },
        { keterangan: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const data = await Denda.findAll({
      where,
      include: [
        { model: User, as: 'anggota', attributes: ['id_user', 'nama', 'nim'] },
        { model: Peminjaman, as: 'peminjaman', attributes: ['id_peminjaman', 'kode_pinjam', 'status'] }
      ],
      order: [['id_denda', 'DESC']]
    });
    return res.json({ success: true, total: data.length, data });
  } catch (err) {
    return next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const item = await Denda.findByPk(req.params.id, {
      include: [
        { model: User, as: 'anggota', attributes: ['id_user', 'nama', 'nim'] },
        { model: Peminjaman, as: 'peminjaman', attributes: ['id_peminjaman', 'kode_pinjam', 'status'] }
      ]
    });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Data denda tidak ditemukan' });
    }
    const isAdmin = String(req.user?.role || '').toUpperCase() === 'ADMIN';
    if (!isAdmin && item.user_id !== req.user.id_user) {
      return res.status(403).json({ success: false, message: 'Akses ditolak untuk data denda anggota lain' });
    }
    return res.json({ success: true, data: item });
  } catch (err) {
    return next(err);
  }
};

exports.create = async (req, res, next) => {
  try {
    const pinjam = await Peminjaman.findByPk(req.body.peminjaman_id);
    if (!pinjam) {
      return res.status(404).json({ success: false, message: 'Data peminjaman terkait tidak ditemukan' });
    }
    const created = await Denda.create({
      peminjaman_id: pinjam.id_peminjaman,
      user_id: req.body.user_id ? Number(req.body.user_id) : pinjam.user_id,
      jumlah_denda: Number(req.body.jumlah_denda),
      keterangan: String(req.body.keterangan || '').trim(),
      status_bayar: req.body.status_bayar === 'LUNAS' ? 'LUNAS' : 'BELUM_LUNAS',
      tanggal_bayar: req.body.status_bayar === 'LUNAS' ? req.body.tanggal_bayar || new Date().toISOString().slice(0, 10) : null
    });
    return res.status(201).json({ success: true, message: 'Denda berhasil dicatat', data: created });
  } catch (err) {
    return next(err);
  }
};

exports.update = async (req, res, next) => {
  try {
    const item = await Denda.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Data denda tidak ditemukan' });
    }
    const nextBayar = req.body.status_bayar ? String(req.body.status_bayar).toUpperCase() : item.status_bayar;
    const nextTgl =
      nextBayar === 'LUNAS'
        ? req.body.tanggal_bayar || item.tanggal_bayar || new Date().toISOString().slice(0, 10)
        : null;

    await item.update({
      jumlah_denda: req.body.jumlah_denda !== undefined ? Number(req.body.jumlah_denda) : item.jumlah_denda,
      keterangan: req.body.keterangan !== undefined ? String(req.body.keterangan).trim() : item.keterangan,
      status_bayar: nextBayar,
      tanggal_bayar: nextTgl
    });
    return res.json({ success: true, message: 'Data denda diperbarui', data: item });
  } catch (err) {
    return next(err);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const item = await Denda.findByPk(req.params.id);
    if (!item) {
      return res.status(404).json({ success: false, message: 'Data denda tidak ditemukan' });
    }
    await item.destroy();
    return res.json({ success: true, message: 'Data denda dihapus' });
  } catch (err) {
    return next(err);
  }
};
