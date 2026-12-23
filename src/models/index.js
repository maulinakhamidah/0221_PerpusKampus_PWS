const sequelize = require('../config/database');
const User = require('./User');
const Kategori = require('./Kategori');
const Buku = require('./Buku');
const Peminjaman = require('./Peminjaman');
const Denda = require('./Denda');
const Ulasan = require('./Ulasan');

// 1. Kategori -> Buku (One-to-Many)
Kategori.hasMany(Buku, { foreignKey: 'kategori_id', as: 'daftarBuku', onDelete: 'RESTRICT' });
Buku.belongsTo(Kategori, { foreignKey: 'kategori_id', as: 'kategori' });

// 2. User -> Peminjaman (One-to-Many)
User.hasMany(Peminjaman, { foreignKey: 'user_id', as: 'riwayatPinjam', onDelete: 'CASCADE' });
Peminjaman.belongsTo(User, { foreignKey: 'user_id', as: 'peminjam' });

// 3. Buku -> Peminjaman (One-to-Many)
Buku.hasMany(Peminjaman, { foreignKey: 'buku_id', as: 'riwayatBuku', onDelete: 'RESTRICT' });
Peminjaman.belongsTo(Buku, { foreignKey: 'buku_id', as: 'buku' });

// 4. Peminjaman -> Denda (One-to-Many)
Peminjaman.hasMany(Denda, { foreignKey: 'peminjaman_id', as: 'daftarDenda', onDelete: 'CASCADE' });
Denda.belongsTo(Peminjaman, { foreignKey: 'peminjaman_id', as: 'peminjaman' });

// 5. User -> Denda (One-to-Many)
User.hasMany(Denda, { foreignKey: 'user_id', as: 'dendaUser', onDelete: 'CASCADE' });
Denda.belongsTo(User, { foreignKey: 'user_id', as: 'anggota' });

// 6. User & Buku -> Ulasan (One-to-Many)
User.hasMany(Ulasan, { foreignKey: 'user_id', as: 'ulasanUser', onDelete: 'CASCADE' });
Ulasan.belongsTo(User, { foreignKey: 'user_id', as: 'pengulas' });

Buku.hasMany(Ulasan, { foreignKey: 'buku_id', as: 'daftarUlasan', onDelete: 'CASCADE' });
Ulasan.belongsTo(Buku, { foreignKey: 'buku_id', as: 'buku' });

module.exports = {
  sequelize,
  User,
  Kategori,
  Buku,
  Peminjaman,
  Denda,
  Ulasan
};
