const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Peminjaman = sequelize.define(
  'Peminjaman',
  {
    id_peminjaman: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    kode_pinjam: { type: DataTypes.STRING(40), allowNull: false, unique: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    buku_id: { type: DataTypes.INTEGER, allowNull: false },
    tanggal_pinjam: { type: DataTypes.DATEONLY, allowNull: false },
    tanggal_jatuh_tempo: { type: DataTypes.DATEONLY, allowNull: false },
    tanggal_kembali: { type: DataTypes.DATEONLY, allowNull: true },
    status: { type: DataTypes.STRING(25), allowNull: false, defaultValue: 'DIPINJAM' },
    catatan: { type: DataTypes.TEXT, allowNull: true }
  },
  {
    tableName: 'peminjaman',
    timestamps: true
  }
);

module.exports = Peminjaman;
