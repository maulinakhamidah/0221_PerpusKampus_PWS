const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Kategori = sequelize.define(
  'Kategori',
  {
    id_kategori: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nama_kategori: { type: DataTypes.STRING(100), allowNull: false, unique: true },
    kode_rak: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'RAK-A1' },
    deskripsi: { type: DataTypes.TEXT, allowNull: true }
  },
  {
    tableName: 'kategori',
    timestamps: true
  }
);

module.exports = Kategori;
