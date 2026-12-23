const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Ulasan = sequelize.define(
  'Ulasan',
  {
    id_ulasan: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    user_id: { type: DataTypes.INTEGER, allowNull: false },
    buku_id: { type: DataTypes.INTEGER, allowNull: false },
    rating: { type: DataTypes.INTEGER, allowNull: false },
    komentar: { type: DataTypes.TEXT, allowNull: false }
  },
  {
    tableName: 'ulasan',
    timestamps: true
  }
);

module.exports = Ulasan;
