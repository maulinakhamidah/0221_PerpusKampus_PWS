const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
require('dotenv').config();

const app = require('../src/index');
const { sequelize, User } = require('../src/models');

let server;
let baseUrl;
let adminToken;
let anggotaToken;
let tempEmail;

async function request(method, path, body = null, token = null) {
  const headers = {};
  if (body !== null) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined
  });
  const json = await res.json();
  return { status: res.status, json };
}

describe('PerpusKampus REST API Integration', () => {
  before(async () => {
    server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    baseUrl = `http://127.0.0.1:${server.address().port}`;

    const health = await request('GET', '/health');
    assert.equal(health.status, 200);
    assert.equal(health.json.status, 'UP');
    assert.equal(health.json.version, '1.0.0');
    assert.ok(['local', 'vercel'].includes(health.json.environment));
  });

  after(async () => {
    if (tempEmail) {
      await User.destroy({ where: { email: tempEmail } }).catch(() => {});
    }
    await sequelize.close();
    await new Promise((resolve) => server.close(resolve));
  });

  it('serves OpenAPI specification JSON on /api-docs.json', async () => {
    const { status, json } = await request('GET', '/api-docs.json');
    assert.equal(status, 200);
    assert.ok(Object.keys(json.paths).length >= 10);

    const helperRes = await fetch(`${baseUrl}/swagger-auth-helper.js`);
    assert.equal(helperRes.status, 200);
    assert.match(helperRes.headers.get('content-type') || '', /javascript/);
  });

  it('authenticates ADMIN & ANGGOTA, supports register, /me, and refresh token', async () => {
    const ts = Date.now();
    tempEmail = `test.${ts}@student.umy.ac.id`;

    const reg = await request('POST', '/api/auth/register', {
      nama: 'User Automated Test',
      nim: `2024${String(ts).slice(-6)}`,
      email: tempEmail,
      password: 'password123',
      prodi: 'Teknologi Informasi'
    });
    assert.equal(reg.status, 201);
    assert.equal(reg.json.user.role, 'ANGGOTA');

    const adm = await request('POST', '/api/auth/login', {
      email: 'maulina.admin@perpus.umy.ac.id',
      password: 'pustakawan221'
    });
    assert.equal(adm.status, 200);
    adminToken = adm.json.accessToken;

    const ang = await request('POST', '/api/auth/login', {
      email: 'rania@student.umy.ac.id',
      password: 'anggota123'
    });
    assert.equal(ang.status, 200);
    anggotaToken = ang.json.accessToken;

    const me = await request('GET', '/api/auth/me', null, adminToken);
    assert.equal(me.status, 200);
    assert.equal(me.json.data.role, 'ADMIN');

    const ref = await request('POST', '/api/auth/refresh', { refreshToken: adm.json.refreshToken });
    assert.equal(ref.status, 200);
    assert.ok(ref.json.accessToken);
  });

  it('enforces JWT authentication (401) and RBAC role check (403)', async () => {
    const unauth = await request('GET', '/api/peminjaman');
    assert.equal(unauth.status, 401);

    const forbidden = await request(
      'POST',
      '/api/kategori',
      { nama_kategori: 'Blocked RBAC', kode_rak: 'RAK-Z' },
      anggotaToken
    );
    assert.equal(forbidden.status, 403);
  });

  it('completes full CRUDS lifecycle across Kategori, Buku, Peminjaman, Denda, and Ulasan', async () => {
    const ts = Date.now();

    // Kategori CRUDS + 409 unique check on duplicate name update
    const katCreate = await request(
      'POST',
      '/api/kategori',
      { nama_kategori: `KatTest ${ts}`, kode_rak: 'RAK-T1' },
      adminToken
    );
    assert.equal(katCreate.status, 201);
    const katId = katCreate.json.data.id_kategori;

    const katSearch = await request('GET', `/api/kategori?search=KatTest%20${ts}`);
    assert.equal(katSearch.status, 200);
    assert.equal(katSearch.json.total, 1);

    const katDup = await request(
      'PUT',
      `/api/kategori/${katId}`,
      { nama_kategori: 'Basis Data' },
      adminToken
    );
    assert.equal(katDup.status, 409);

    // Buku CRUDS
    const bukuCreate = await request(
      'POST',
      '/api/buku',
      {
        judul: `Buku Test ${ts}`,
        penulis: 'Tim PWS',
        isbn: `978-602-${ts}`,
        stok_total: 4,
        kategori_id: katId
      },
      adminToken
    );
    assert.equal(bukuCreate.status, 201);
    const bukuId = bukuCreate.json.data.id_buku;

    // Peminjaman & Pengembalian terlambat (denda otomatis Rp4.000)
    const pjmCreate = await request(
      'POST',
      '/api/peminjaman',
      {
        buku_id: bukuId,
        tanggal_pinjam: '2026-12-01',
        tanggal_jatuh_tempo: '2026-12-08',
        catatan: 'Automated integration test'
      },
      anggotaToken
    );
    assert.equal(pjmCreate.status, 201);
    const pjmId = pjmCreate.json.data.id_peminjaman;

    const pjmReturn = await request(
      'PUT',
      `/api/peminjaman/${pjmId}`,
      { status: 'DIKEMBALIKAN', tanggal_kembali: '2026-12-10' },
      adminToken
    );
    assert.equal(pjmReturn.status, 200);
    assert.equal(pjmReturn.json.data.status, 'DIKEMBALIKAN');

    // Denda CRUDS
    const dendaCreate = await request(
      'POST',
      '/api/denda',
      { peminjaman_id: pjmId, jumlah_denda: 4000, keterangan: 'Denda test otomatis' },
      adminToken
    );
    assert.equal(dendaCreate.status, 201);
    const dendaId = dendaCreate.json.data.id_denda;

    const dendaPay = await request('PUT', `/api/denda/${dendaId}`, { status_bayar: 'LUNAS' }, adminToken);
    assert.equal(dendaPay.status, 200);
    assert.equal(dendaPay.json.data.status_bayar, 'LUNAS');

    // Ulasan CRUDS
    const ulCreate = await request(
      'POST',
      '/api/ulasan',
      { buku_id: bukuId, rating: 5, komentar: 'Test ulasan' },
      anggotaToken
    );
    assert.equal(ulCreate.status, 201);
    const ulId = ulCreate.json.data.id_ulasan;

    // Cleanup in reverse FK order
    assert.equal((await request('DELETE', `/api/ulasan/${ulId}`, null, anggotaToken)).status, 200);
    assert.equal((await request('DELETE', `/api/denda/${dendaId}`, null, adminToken)).status, 200);
    assert.equal((await request('DELETE', `/api/peminjaman/${pjmId}`, null, adminToken)).status, 200);
    assert.equal((await request('DELETE', `/api/buku/${bukuId}`, null, adminToken)).status, 200);
    assert.equal((await request('DELETE', `/api/kategori/${katId}`, null, adminToken)).status, 200);
  });

  it('returns 400 on invalid query filters or update payloads and 404 on unknown IDs', async () => {
    const badFilter = await request('GET', '/api/buku?kategori_id=bukan_angka');
    assert.equal(badFilter.status, 400);

    const badUlasanFilter = await request('GET', '/api/ulasan?buku_id=0');
    assert.equal(badUlasanFilter.status, 400);

    const badKatUpdate = await request('PUT', '/api/kategori/1', { nama_kategori: '   ' }, adminToken);
    assert.equal(badKatUpdate.status, 400);

    const notFoundBook = await request('GET', '/api/buku/999999');
    assert.equal(notFoundBook.status, 404);
  });

  it('returns instant greeting reply and SSE stream on POST /api/chatbot', async () => {
    const instant = await request('POST', '/api/chatbot', { message: 'halo min' });
    assert.equal(instant.status, 200);
    assert.equal(instant.json.source, 'instant-greeting');

    const streamRes = await fetch(`${baseUrl}/api/chatbot`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'halo min', stream: true })
    });
    assert.equal(streamRes.status, 200);
    assert.match(streamRes.headers.get('content-type') || '', /text\/event-stream/);
    const sseText = await streamRes.text();
    assert.match(sseText, /"type":"chunk"/);
    assert.match(sseText, /"type":"done"/);
  });
});
