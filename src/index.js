const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();

const { sequelize } = require('./models');
const { seedInitialData } = require('./utils/seed');
const swaggerSpec = require('./config/swagger');

const authRoutes = require('./routes/auth.routes');
const kategoriRoutes = require('./routes/kategori.routes');
const bukuRoutes = require('./routes/buku.routes');
const peminjamanRoutes = require('./routes/peminjaman.routes');
const dendaRoutes = require('./routes/denda.routes');
const ulasanRoutes = require('./routes/ulasan.routes');

const app = express();
app.use(cors());
app.use(express.json());

let dbInitPromise = null;
function ensureDatabaseReady() {
  if (!dbInitPromise) {
    dbInitPromise = (async () => {
      await sequelize.authenticate();
      await sequelize.sync();
      await seedInitialData();
    })().catch((err) => {
      dbInitPromise = null;
      throw err;
    });
  }
  return dbInitPromise;
}

app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ success: false, message: 'Format JSON tidak valid' });
  }
  return next(err);
});

app.get('/', (req, res) => {
  res.json({
    success: true,
    name: '0221_PerpusKampus_PWS — Perpustakaan Kampus REST API',
    docs: '/api-docs',
    openapiJson: '/api-docs.json',
    health: '/health'
  });
});

app.get('/api-docs.json', (req, res) => {
  res.json(swaggerSpec);
});

const swaggerUiOptions = {
  customSiteTitle: 'PerpusKampus PWS - Swagger UI',
  customCssUrl: 'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui.min.css',
  customJs: [
    'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-bundle.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-standalone-preset.min.js'
  ]
};
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));

app.get('/health', async (req, res) => {
  try {
    await ensureDatabaseReady();
    res.json({
      status: 'UP',
      database: 'PostgreSQL Connected (PerpusKampus PWS)',
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(503).json({ status: 'DOWN', message: err.message });
  }
});

app.use('/api', async (req, res, next) => {
  try {
    await ensureDatabaseReady();
    return next();
  } catch (err) {
    return next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/kategori', kategoriRoutes);
app.use('/api/buku', bukuRoutes);
app.use('/api/peminjaman', peminjamanRoutes);
app.use('/api/denda', dendaRoutes);
app.use('/api/ulasan', ulasanRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`
  });
});

app.use((err, req, res, next) => {
  console.error('Server Error:', err);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Terjadi kesalahan internal server'
  });
});

const PORT = Number(process.env.PORT || 3000);

if (require.main === module) {
  ensureDatabaseReady()
    .then(() => {
      console.log('PostgreSQL connected & PerpusKampus tables synced');
      app.listen(PORT, '0.0.0.0', () => {
        console.log(`PerpusKampus PWS API running at http://localhost:${PORT}`);
        console.log(`Swagger UI: http://localhost:${PORT}/api-docs`);
      });
    })
    .catch((err) => {
      console.error('Failed to start PerpusKampus API:', err);
      process.exit(1);
    });
}

module.exports = app;
