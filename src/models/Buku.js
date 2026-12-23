const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Buku = sequelize.define(
  'Buku',
  {
    id_buku: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    judul: { type: DataTypes.STRING(180), allowNull: false },
    penulis: { type: DataTypes.STRING(120), allowNull: false },
    penerbit: { type: DataTypes.STRING(120), allowNull: false, defaultValue: 'UMY Press' },
    tahun_terbit: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 2025 },
    isbn: { type: DataTypes.STRING(40), allowNull: false, unique: true },
    stok_total: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    stok_tersedia: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 1 },
    kategori_id: { type: DataTypes.INTEGER, allowNull: false }
  },
  {
    tableName: 'buku',
    timestamps: true
  }
);

module.exports = Buku;
