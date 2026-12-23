const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define(
  'User',
  {
    id_user: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    nama: { type: DataTypes.STRING(120), allowNull: false },
    nim: { type: DataTypes.STRING(30), allowNull: false, unique: true },
    email: { type: DataTypes.STRING(120), allowNull: false, unique: true },
    password_hash: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.STRING(20), allowNull: false, defaultValue: 'ANGGOTA' },
    prodi: { type: DataTypes.STRING(100), allowNull: false, defaultValue: 'Teknologi Informasi' }
  },
  {
    tableName: 'users',
    timestamps: true
  }
);

module.exports = User;
