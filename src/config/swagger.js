const bearerAuth = [{ bearerAuth: [] }];
const jsonBody = (schema) => ({ 'application/json': { schema } });

const idParam = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'integer', minimum: 1 },
  description: 'ID numerik data'
};

const searchParam = (desc) => ({
  name: 'search',
  in: 'query',
  required: false,
  schema: { type: 'string' },
  description: desc
});

const errResponses = {
  400: { description: 'Validasi input gagal', content: jsonBody({ $ref: '#/components/schemas/ErrorResponse' }) },
  401: { description: 'Token autentikasi tidak ditemukan', content: jsonBody({ $ref: '#/components/schemas/ErrorResponse' }) },
  403: { description: 'Token tidak valid atau role tidak diizinkan', content: jsonBody({ $ref: '#/components/schemas/ErrorResponse' }) },
  404: { description: 'Data tidak ditemukan', content: jsonBody({ $ref: '#/components/schemas/ErrorResponse' }) }
};

function crudsPaths({
  tag,
  basePath,
  searchDesc,
  createSchema,
  updateSchema,
  publicRead = false,
  createAdminOnly = true,
  writeOwnerOrAdmin = false,
  extraQueryParams = []
}) {
  const readSec = publicRead ? [] : bearerAuth;
  const createSec = bearerAuth;
  const writeSec = bearerAuth;
  const roleNote = createAdminOnly ? ' (Khusus ADMIN)' : '';
  const writeNote = writeOwnerOrAdmin ? ' (Pemilik / ADMIN)' : ' (Khusus ADMIN)';

  return {
    [basePath]: {
      get: {
        tags: [tag],
        summary: `Daftar ${tag} + Search`,
        ...(readSec.length ? { security: readSec } : {}),
        parameters: [searchParam(searchDesc), ...extraQueryParams],
        responses: { 200: { description: `Daftar ${tag}` }, 401: errResponses[401] }
      },
      post: {
        tags: [tag],
        summary: `Tambah ${tag} baru${roleNote}`,
        security: createSec,
        requestBody: { required: true, content: jsonBody({ $ref: `#/components/schemas/${createSchema}` }) },
        responses: { 201: { description: `${tag} dibuat` }, 400: errResponses[400], 403: errResponses[403] }
      }
    },
    [`${basePath}/{id}`]: {
      get: {
        tags: [tag],
        summary: `Detail ${tag} berdasarkan ID`,
        ...(readSec.length ? { security: readSec } : {}),
        parameters: [idParam],
        responses: { 200: { description: `Detail ${tag}` }, 404: errResponses[404] }
      },
      put: {
        tags: [tag],
        summary: `Perbarui ${tag}${writeNote}`,
        security: writeSec,
        parameters: [idParam],
        requestBody: { required: true, content: jsonBody({ $ref: `#/components/schemas/${updateSchema || createSchema}` }) },
        responses: { 200: { description: `${tag} diperbarui` }, 403: errResponses[403], 404: errResponses[404] }
      },
      delete: {
        tags: [tag],
        summary: `Hapus ${tag}${writeNote}`,
        security: writeSec,
        parameters: [idParam],
        responses: { 200: { description: `${tag} dihapus` }, 403: errResponses[403], 404: errResponses[404] }
      }
    }
  };
}

const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'PerpusKampus REST API',
    version: '1.0.0',
    description:
      'Dokumentasi endpoint Sistem Perpustakaan Kampus (Node.js, Express, Sequelize, PostgreSQL, JWT & RBAC).'
  },
  servers: [{ url: '/', description: 'Server Aktif (Local / Vercel)' }],
  tags: [
    { name: 'Health', description: 'Status server dan koneksi database' },
    { name: 'Auth', description: 'Register, Login, Refresh Token, dan Profil' },
    { name: 'Kategori', description: 'CRUDS Kategori Buku & Lokasi Rak' },
    { name: 'Buku', description: 'CRUDS Katalog Buku & Stok' },
    { name: 'Peminjaman', description: 'CRUDS Peminjaman & Pengembalian Buku' },
    { name: 'Denda', description: 'CRUDS Pencatatan & Pelunasan Denda' },
    { name: 'Ulasan', description: 'CRUDS Ulasan & Rating Buku oleh Anggota' },
    { name: 'Chatbot', description: 'Asisten AI Pustakawan terintegrasi OpenRouter & katalog PostgreSQL' }
  ],
  components: {
    securitySchemes: {
      bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }
    },
    schemas: {
      ErrorResponse: {
        type: 'object',
        properties: { success: { type: 'boolean', example: false }, message: { type: 'string' } }
      },
      RegisterRequest: {
        type: 'object',
        required: ['nama', 'nim', 'email', 'password'],
        properties: {
          nama: { type: 'string', example: 'Maulina Khamidah' },
          nim: { type: 'string', example: '20240140310' },
          email: { type: 'string', example: 'mhs310@student.umy.ac.id' },
          password: { type: 'string', example: 'rahasia123' },
          role: { type: 'string', enum: ['ANGGOTA', 'ADMIN'], example: 'ANGGOTA' },
          prodi: { type: 'string', example: 'Teknologi Informasi' }
        }
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', example: 'maulina.admin@perpus.umy.ac.id', description: 'Bisa diisi email atau NIM' },
          password: { type: 'string', example: 'pustakawan221' }
        }
      },
      RefreshRequest: {
        type: 'object',
        required: ['refreshToken'],
        properties: { refreshToken: { type: 'string', example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' } }
      },
      KategoriRequest: {
        type: 'object',
        required: ['nama_kategori'],
        properties: {
          nama_kategori: { type: 'string', example: 'Jaringan Komputer' },
          kode_rak: { type: 'string', example: 'RAK-E1' },
          deskripsi: { type: 'string', example: 'Buku jaringan, SDN, dan keamanan jaringan' }
        }
      },
      KategoriUpdateRequest: {
        type: 'object',
        properties: {
          nama_kategori: { type: 'string', example: 'Pemrograman Web & API' },
          kode_rak: { type: 'string', example: 'RAK-A1' },
          deskripsi: { type: 'string', example: 'Buku pemrograman web, REST API, dan Express.js' }
        }
      },
      BukuRequest: {
        type: 'object',
        required: ['judul', 'penulis', 'isbn', 'kategori_id'],
        properties: {
          judul: { type: 'string', example: 'Arsitektur Microservices & API' },
          penulis: { type: 'string', example: 'Sam Newman' },
          penerbit: { type: 'string', example: 'O Reilly' },
          tahun_terbit: { type: 'integer', example: 2024 },
          isbn: { type: 'string', example: '978-149-2034-02-5' },
          stok_total: { type: 'integer', example: 5 },
          kategori_id: { type: 'integer', example: 1 }
        }
      },
      BukuUpdateRequest: {
        type: 'object',
        properties: {
          stok_total: { type: 'integer', example: 6 },
          stok_tersedia: { type: 'integer', example: 4 }
        }
      },
      PeminjamanCreateRequest: {
        type: 'object',
        required: ['buku_id'],
        properties: {
          buku_id: { type: 'integer', example: 1 },
          catatan: { type: 'string', example: 'Untuk referensi tugas akhir' }
        }
      },
      PeminjamanUpdateRequest: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['DIPINJAM', 'DIKEMBALIKAN', 'TERLAMBAT'], example: 'DIKEMBALIKAN' },
          tanggal_kembali: { type: 'string', format: 'date', example: '2026-12-23' },
          catatan: { type: 'string', example: 'Buku dikembalikan dalam kondisi baik' }
        }
      },
      DendaRequest: {
        type: 'object',
        required: ['peminjaman_id', 'jumlah_denda', 'keterangan'],
        properties: {
          peminjaman_id: { type: 'integer', example: 1 },
          jumlah_denda: { type: 'integer', example: 4000 },
          keterangan: { type: 'string', example: 'Terlambat 2 hari' },
          status_bayar: { type: 'string', enum: ['BELUM_LUNAS', 'LUNAS'], example: 'LUNAS' }
        }
      },
      DendaUpdateRequest: {
        type: 'object',
        properties: {
          status_bayar: { type: 'string', enum: ['BELUM_LUNAS', 'LUNAS'], example: 'LUNAS' },
          keterangan: { type: 'string', example: 'Denda sudah dilunasi di loket' }
        }
      },
      UlasanRequest: {
        type: 'object',
        required: ['buku_id', 'rating', 'komentar'],
        properties: {
          buku_id: { type: 'integer', example: 1 },
          rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
          komentar: { type: 'string', example: 'Materinya jelas dan langsung praktik!' }
        }
      },
      UlasanUpdateRequest: {
        type: 'object',
        properties: {
          rating: { type: 'integer', minimum: 1, maximum: 5, example: 5 },
          komentar: { type: 'string', example: 'Ulasan diperbarui, sangat direkomendasikan!' }
        }
      },
      ChatbotRequest: {
        type: 'object',
        properties: {
          message: { type: 'string', example: 'Buku tentang PostgreSQL dan REST API ada di rak mana?' }
        }
      }
    }
  },
  paths: {
    '/health': {
      get: {
        tags: ['Health'],
        summary: 'Cek status server & database PostgreSQL',
        responses: { 200: { description: 'Server aktif dan database terhubung' }, 503: { description: 'Database offline' } }
      }
    },
    '/api/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Registrasi akun baru',
        requestBody: { required: true, content: jsonBody({ $ref: '#/components/schemas/RegisterRequest' }) },
        responses: { 201: { description: 'Berhasil daftar' }, 400: errResponses[400], 409: { description: 'NIM/Email sudah terdaftar' } }
      }
    },
    '/api/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login akun (menghasilkan accessToken & refreshToken)',
        requestBody: { required: true, content: jsonBody({ $ref: '#/components/schemas/LoginRequest' }) },
        responses: { 200: { description: 'Berhasil login' }, 401: { description: 'Kredensial salah' } }
      }
    },
    '/api/auth/refresh': {
      post: {
        tags: ['Auth'],
        summary: 'Perbarui accessToken menggunakan refreshToken',
        requestBody: { required: true, content: jsonBody({ $ref: '#/components/schemas/RefreshRequest' }) },
        responses: { 200: { description: 'Token baru diterbitkan' }, 403: errResponses[403] }
      }
    },
    '/api/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Lihat profil user yang sedang login',
        security: bearerAuth,
        responses: { 200: { description: 'Profil pengguna' }, 401: errResponses[401] }
      }
    },
    ...crudsPaths({
      tag: 'Kategori',
      basePath: '/api/kategori',
      searchDesc: 'Cari nama kategori, kode rak, atau deskripsi',
      createSchema: 'KategoriRequest',
      updateSchema: 'KategoriUpdateRequest',
      publicRead: true
    }),
    ...crudsPaths({
      tag: 'Buku',
      basePath: '/api/buku',
      searchDesc: 'Cari judul, penulis, penerbit, atau ISBN',
      createSchema: 'BukuRequest',
      updateSchema: 'BukuUpdateRequest',
      publicRead: true,
      extraQueryParams: [
        {
          name: 'kategori_id',
          in: 'query',
          required: false,
          schema: { type: 'integer', minimum: 1 },
          description: 'Filter buku berdasarkan ID kategori'
        }
      ]
    }),
    ...crudsPaths({
      tag: 'Peminjaman',
      basePath: '/api/peminjaman',
      searchDesc: 'Cari kode_pinjam, status, atau catatan',
      createSchema: 'PeminjamanCreateRequest',
      updateSchema: 'PeminjamanUpdateRequest',
      createAdminOnly: false
    }),
    ...crudsPaths({
      tag: 'Denda',
      basePath: '/api/denda',
      searchDesc: 'Cari status_bayar atau keterangan denda',
      createSchema: 'DendaRequest',
      updateSchema: 'DendaUpdateRequest'
    }),
    ...crudsPaths({
      tag: 'Ulasan',
      basePath: '/api/ulasan',
      searchDesc: 'Cari kata kunci pada komentar ulasan',
      createSchema: 'UlasanRequest',
      updateSchema: 'UlasanUpdateRequest',
      publicRead: true,
      createAdminOnly: false,
      writeOwnerOrAdmin: true,
      extraQueryParams: [
        {
          name: 'buku_id',
          in: 'query',
          required: false,
          schema: { type: 'integer', minimum: 1 },
          description: 'Filter ulasan berdasarkan ID buku'
        }
      ]
    }),
    '/api/chatbot': {
      post: {
        tags: ['Chatbot'],
        summary: 'Tanya asisten pustakawan berbasis katalog buku & OpenRouter AI',
        requestBody: { required: true, content: jsonBody({ $ref: '#/components/schemas/ChatbotRequest' }) },
        responses: {
          200: { description: 'Jawaban asisten chatbot (OpenRouter / fallback database)' },
          400: errResponses[400]
        }
      }
    }
  }
};

module.exports = swaggerSpec;
