const { Sequelize } = require('sequelize');
const pg = require('pg');
require('dotenv').config();

const rawDatabaseUrl = (process.env.DATABASE_URL || process.env.POSTGRES_URL || '').trim();
let databaseUrl = '';
if (rawDatabaseUrl) {
  try {
    const parsed = new URL(rawDatabaseUrl);
    // Prevent pg-connection-string from overriding rejectUnauthorized: false via ?sslmode=require
    parsed.searchParams.delete('sslmode');
    databaseUrl = parsed.toString();
  } catch {
    databaseUrl = rawDatabaseUrl;
  }
}

const isCloudHost =
  Boolean(databaseUrl && !databaseUrl.includes('localhost') && !databaseUrl.includes('127.0.0.1')) ||
  process.env.DB_SSL === 'true';

const baseOptions = {
  dialect: 'postgres',
  dialectModule: pg,
  logging: false,
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  ...(isCloudHost
    ? {
        dialectOptions: {
          ssl: {
            require: true,
            rejectUnauthorized: false
          }
        }
      }
    : {})
};

const sequelize = databaseUrl
  ? new Sequelize(databaseUrl, baseOptions)
  : new Sequelize(
      process.env.DB_NAME || 'perpus_kampus_db',
      process.env.DB_USER || 'postgres',
      process.env.DB_PASS || '',
      {
        host: process.env.DB_HOST || 'localhost',
        port: Number(process.env.DB_PORT || 5432),
        ...baseOptions
      }
    );

module.exports = sequelize;
