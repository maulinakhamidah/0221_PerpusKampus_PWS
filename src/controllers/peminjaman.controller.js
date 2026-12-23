const { Op } = require('sequelize');
const { sequelize, Peminjaman, Buku, User, Denda } = require('../models');

const DENDA_PER_HARI = 2000;
const formatDate = (d) => new Date(d).toISOString().slice(0, 10);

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
        { kode_pinjam: { [Op.iLike]: `%${search}%` } },
        { status: { [Op.iLike]: `%${search}%` } },
        { catatan: { [Op.iLike]: `%${search}%` } }
      ];
    }

    const data = await Peminjaman.findAll({
      where,
      include: [
        { model: User, as: 'peminjam', attributes: ['id_user', 'nama', 'nim', 'prodi'] },
        { model: Buku, as: 'buku', attributes: ['id_buku', 'judul', 'penulis', 'isbn'] }
      ],
      order: [['id_peminjaman', 'DESC']]
    });
    return res.json({ success: true, total: data.length, data });
  } catch (err) {
    return next(err);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const item = await Peminjaman.findByPk(req.params.id, {
      include: [
        { model: User, as: 'peminjam', attributes: ['id_user', 'nama', 'nim', 'prodi'] },
        { model: Buku, as: 'buku', attributes: ['id_buku', 'judul', 'penulis', 'isbn'] },
        { model: Denda, as: 'daftarDenda' }
      ]
    });
    if (!item) {
      return res.status(404).json({ success: false, message: 'Data peminjaman tidak ditemukan' });
    }
    const isAdmin = String(req.user?.role || '').toUpperCase() === 'ADMIN';
    if (!isAdmin && item.user_id !== req.user.id_user) {
      return res.status(403).json({ success: false, message: 'Akses ditolak untuk data peminjaman anggota lain' });
    }
    return res.json({ success: true, data: item });
  } catch (err) {
    return next(err);
  }
};

exports.create = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const isAdmin = String(req.user?.role || '').toUpperCase() === 'ADMIN';
    const targetUserId = isAdmin && req.body.user_id ? Number(req.body.user_id) : req.user.id_user;

    const buku = await Buku.findByPk(req.body.buku_id, { transaction: t, lock: true });
    if (!buku) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Buku tidak ditemukan' });
    }
    if (buku.stok_tersedia < 1) {
      await t.rollback();
      return res.status(409).json({ success: false, message: 'Stok buku sedang habis' });
    }

    const today = new Date();
    const due = new Date(today.getTime() + 7 * 86400000);
    const kodePinjam = `PJM-${Date.now().toString().slice(-6)}`;

    const created = await Peminjaman.create(
      {
        kode_pinjam: kodePinjam,
        user_id: targetUserId,
        buku_id: buku.id_buku,
        tanggal_pinjam: req.body.tanggal_pinjam || formatDate(today),
        tanggal_jatuh_tempo: req.body.tanggal_jatuh_tempo || formatDate(due),
        tanggal_kembali: null,
        status: 'DIPINJAM',
        catatan: req.body.catatan ? String(req.body.catatan).trim() : null
      },
      { transaction: t }
    );

    await buku.update({ stok_tersedia: buku.stok_tersedia - 1 }, { transaction: t });
    await t.commit();

    return res.status(201).json({
      success: true,
      message: 'Peminjaman berhasil dicatat',
      data: created
    });
  } catch (err) {
    await t.rollback();
    return next(err);
  }
};

exports.update = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const item = await Peminjaman.findByPk(req.params.id, { transaction: t, lock: true });
    if (!item) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Data peminjaman tidak ditemukan' });
    }

    const prevStatus = item.status;
    const nextStatus = req.body.status ? String(req.body.status).toUpperCase() : prevStatus;
    const returnDate = req.body.tanggal_kembali || formatDate(new Date());

    if (prevStatus !== 'DIKEMBALIKAN' && nextStatus === 'DIKEMBALIKAN') {
      const buku = await Buku.findByPk(item.buku_id, { transaction: t, lock: true });
      if (buku && buku.stok_tersedia < buku.stok_total) {
        await buku.update({ stok_tersedia: buku.stok_tersedia + 1 }, { transaction: t });
      }
      const lateMs = new Date(returnDate) - new Date(item.tanggal_jatuh_tempo);
      const lateDays = Math.max(0, Math.floor(lateMs / 86400000));
      if (lateDays > 0) {
        await Denda.create(
          {
            peminjaman_id: item.id_peminjaman,
            user_id: item.user_id,
            jumlah_denda: lateDays * DENDA_PER_HARI,
            keterangan: `Keterlambatan pengembalian ${lateDays} hari (Rp${DENDA_PER_HARI}/hari)`,
            status_bayar: 'BELUM_LUNAS',
            tanggal_bayar: null
          },
          { transaction: t }
        );
      }
    }

    await item.update(
      {
        status: nextStatus,
        tanggal_kembali: nextStatus === 'DIKEMBALIKAN' ? returnDate : req.body.tanggal_kembali ?? item.tanggal_kembali,
        tanggal_jatuh_tempo: req.body.tanggal_jatuh_tempo || item.tanggal_jatuh_tempo,
        catatan: req.body.catatan !== undefined ? String(req.body.catatan).trim() : item.catatan
      },
      { transaction: t }
    );

    await t.commit();
    return res.json({ success: true, message: 'Status peminjaman diperbarui', data: item });
  } catch (err) {
    await t.rollback();
    return next(err);
  }
};

exports.remove = async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const item = await Peminjaman.findByPk(req.params.id, { transaction: t, lock: true });
    if (!item) {
      await t.rollback();
      return res.status(404).json({ success: false, message: 'Data peminjaman tidak ditemukan' });
    }
    if (item.status !== 'DIKEMBALIKAN') {
      const buku = await Buku.findByPk(item.buku_id, { transaction: t, lock: true });
      if (buku && buku.stok_tersedia < buku.stok_total) {
        await buku.update({ stok_tersedia: buku.stok_tersedia + 1 }, { transaction: t });
      }
    }
    await item.destroy({ transaction: t });
    await t.commit();
    return res.json({ success: true, message: 'Data peminjaman dihapus' });
  } catch (err) {
    await t.rollback();
    return next(err);
  }
};
