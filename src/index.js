const express = require('express');
const cors = require('cors');
const swaggerUi = require('swagger-ui-express');
require('dotenv').config();

const { sequelize, User, Buku, Kategori } = require('./models');
const { seedInitialData } = require('./utils/seed');
const swaggerSpec = require('./config/swagger');
const homeHtml = require('./config/homePage');
const chatbotHtml = require('./config/chatbotPage');
const swaggerAuthHelperJs = require('./config/swaggerAuthHelper');

const authRoutes = require('./routes/auth.routes');
const kategoriRoutes = require('./routes/kategori.routes');
const bukuRoutes = require('./routes/buku.routes');
const peminjamanRoutes = require('./routes/peminjaman.routes');
const dendaRoutes = require('./routes/denda.routes');
const ulasanRoutes = require('./routes/ulasan.routes');
const chatbotRoutes = require('./routes/chatbot.routes');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

let dbInitPromise = null;
function ensureDatabaseReady() {
  if (!dbInitPromise) {
    dbInitPromise = (async () => {
      try {
        const [users, books, categories] = await Promise.all([
          User.count(),
          Buku.count(),
          Kategori.count()
        ]);
        if (users > 0 && books >= 24 && categories >= 10) {
          return;
        }
      } catch {
        // Tables not created yet — run full sync and seed below
      }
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
  if (req.query.format === 'json' || (!req.accepts('html') && req.accepts('json'))) {
    return res.json({
      success: true,
      name: 'PerpusKampus REST API (0221_PerpusKampus_PWS)',
      docs: '/api-docs',
      openapiJson: '/api-docs.json',
      health: '/health'
    });
  }
  return res.type('html').send(homeHtml);
});

app.get('/api-docs.json', (req, res) => {
  res.json(swaggerSpec);
});

app.get('/chatbot', (req, res) => {
  res.type('html').send(chatbotHtml);
});

app.get('/swagger-auth-helper.js', (req, res) => {
  res.type('application/javascript').send(swaggerAuthHelperJs);
});

const swaggerUiOptions = {
  customSiteTitle: 'PerpusKampus API Docs',
  customCssUrl: 'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui.min.css',
  customCss: `
    body { background-color: #f4f6f9; }
    .swagger-ui .topbar { background-color: #1e3a5f; border-bottom: 3px solid #2563eb; padding: 8px 0; }
    .swagger-ui .topbar .download-url-wrapper { display: none; }
    .swagger-ui .wrapper { max-width: 1080px; padding: 0 14px; }
    .swagger-ui .info { margin: 14px 0; }
    .swagger-ui .info .title {
      color: #1e3a5f;
      font-size: 20px !important;
      line-height: 1.3;
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
    }
    .swagger-ui .info .title small { font-size: 10px !important; padding: 2px 6px !important; top: 0 !important; }
    .swagger-ui .info p { font-size: 13.5px; margin: 6px 0; }
    .swagger-ui .scheme-container { background: #ffffff; border-top: 1px solid #d9e2ec; border-bottom: 1px solid #d9e2ec; box-shadow: none; padding: 14px 0; }
    .swagger-ui .btn.authorize { color: #2563eb; border-color: #2563eb; }
    .swagger-ui .btn.authorize svg { fill: #2563eb; }
    @media (max-width: 640px) {
      .swagger-ui .info .title { font-size: 17px !important; }
      .swagger-ui .opblock-tag { font-size: 16px !important; }
      .swagger-ui .opblock .opblock-summary-path { font-size: 13px !important; }
    }
  `,
  customJs: [
    'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-bundle.min.js',
    'https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.17.14/swagger-ui-standalone-preset.min.js',
    '/swagger-auth-helper.js'
  ],
  swaggerOptions: {
    persistAuthorization: true
  }
};
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, swaggerUiOptions));

app.get('/health', async (req, res) => {
  try {
    await ensureDatabaseReady();
    res.json({
      status: 'UP',
      database: 'PostgreSQL Connected (PerpusKampus PWS)',
      environment: process.env.VERCEL ? 'vercel' : 'local',
      version: '1.0.0',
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
app.use('/api/chatbot', chatbotRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`
  });
});

app.use((err, req, res, next) => {
  if (err.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      success: false,
      message: err.errors?.[0]?.message || 'Data duplikat melanggar batasan unik'
    });
  }
  const status = err.statusCode || 500;
  if (status >= 500) {
    console.error('Server Error:', err);
  }
  res.status(status).json({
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