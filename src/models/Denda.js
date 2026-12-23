const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Denda = sequelize.define(
  'Denda',
  {
    id_denda: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    peminjaman_id: { type: DataTypes.INTEGER, allowNull: false },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    jumlah_denda: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
    keterangan: { type: DataTypes.TEXT, allowNull: false },
    status_bayar: { type: DataTypes.STRING(25), allowNull: false, defaultValue: 'BELUM_LUNAS' },
    tanggal_bayar: { type: DataTypes.DATEONLY, allowNull: true }
  },
  {
    tableName: 'denda',
    timestamps: true
  }
);

module.exports = Denda;
