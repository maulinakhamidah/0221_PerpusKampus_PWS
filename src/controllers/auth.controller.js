const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { Op } = require('sequelize');
const { User } = require('../models');

const getAccessSecret = () => process.env.JWT_SECRET || 'perpus_kampus_pws_2026_access_secret';
const getRefreshSecret = () => process.env.JWT_REFRESH_SECRET || 'perpus_kampus_pws_2026_refresh_secret';

const sanitizeUser = (u) => ({
  id_user: u.id_user,
  nama: u.nama,
  nim: u.nim,
  email: u.email,
  role: u.role,
  prodi: u.prodi
});

const issueTokens = (user) => {
  const payload = {
    id_user: user.id_user,
    nim: user.nim,
    email: user.email,
    role: user.role
  };
  const accessToken = jwt.sign(payload, getAccessSecret(), { expiresIn: '2h' });
  const refreshToken = jwt.sign(payload, getRefreshSecret(), { expiresIn: '7d' });
  return { accessToken, refreshToken };
};

exports.register = async (req, res, next) => {
  try {
    const nama = String(req.body.nama || '').trim();
    const nim = String(req.body.nim || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');
    const role = String(req.body.role || 'ANGGOTA').toUpperCase() === 'ADMIN' ? 'ADMIN' : 'ANGGOTA';
    const prodi = String(req.body.prodi || 'Teknologi Informasi').trim();

    const existing = await User.findOne({
      where: { [Op.or]: [{ nim }, { email }] }
    });
    if (existing) {
      return res.status(409).json({
        success: false,
        message: existing.nim === nim ? 'NIM sudah terdaftar' : 'Email sudah terdaftar'
      });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const created = await User.create({ nama, nim, email, password_hash, role, prodi });
    const tokens = issueTokens(created);

    return res.status(201).json({
      success: true,
      message: 'Registrasi berhasil',
      ...tokens,
      user: sanitizeUser(created)
    });
  } catch (err) {
    return next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const identifier = String(req.body.email || req.body.nim || req.body.identifier || '').trim();
    const password = String(req.body.password || '');

    const user = await User.findOne({
      where: { [Op.or]: [{ nim: identifier }, { email: identifier.toLowerCase() }] }
    });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Email/NIM atau password salah' });
    }

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ success: false, message: 'Email/NIM atau password salah' });
    }

    const tokens = issueTokens(user);
    return res.json({
      success: true,
      message: 'Login berhasil',
      ...tokens,
      user: sanitizeUser(user)
    });
  } catch (err) {
    return next(err);
  }
};

exports.refresh = async (req, res) => {
  const { refreshToken } = req.body;
  if (!refreshToken) {
    return res.status(400).json({ success: false, message: 'refreshToken wajib dikirim' });
  }
  try {
    const decoded = jwt.verify(refreshToken, getRefreshSecret());
    const user = await User.findByPk(decoded.id_user);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Pengguna tidak ditemukan' });
    }
    const tokens = issueTokens(user);
    return res.json({
      success: true,
      message: 'Token berhasil diperbarui',
      ...tokens,
      user: sanitizeUser(user)
    });
  } catch (err) {
    return res.status(403).json({ success: false, message: 'Refresh token tidak valid atau kedaluwarsa' });
  }
};

exports.me = async (req, res, next) => {
  try {
    const user = await User.findByPk(req.user.id_user);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Pengguna tidak ditemukan' });
    }
    return res.json({ success: true, data: sanitizeUser(user) });
  } catch (err) {
    return next(err);
  }
};
