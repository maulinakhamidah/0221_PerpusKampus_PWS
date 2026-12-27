const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { validationResult } = require('express-validator');
const {
  idParam,
  registerRules,
  loginRules,
  kategoriUpdateRules,
  bukuCreateRules,
  bukuUpdateRules,
  peminjamanUpdateRules,
  dendaUpdateRules,
  ulasanCreateRules,
  ulasanUpdateRules,
  chatbotRules
} = require('../src/middlewares/validators');

async function runRules(rules, body = {}, params = {}) {
  const req = { body, params, query: {} };
  for (const rule of rules) {
    await rule.run(req);
  }
  return validationResult(req);
}

describe('Input Validators', () => {
  it('registerRules rejects short password and invalid email', async () => {
    const res = await runRules(registerRules, {
      nama: 'Budi',
      nim: '20240140999',
      email: 'bukan-email',
      password: '123'
    });
    assert.equal(res.isEmpty(), false);
    assert.ok(res.array().length >= 2);
  });

  it('bukuCreateRules accepts valid book payload', async () => {
    const res = await runRules(bukuCreateRules, {
      judul: 'Clean Code',
      penulis: 'Robert C. Martin',
      isbn: '978-0132350884',
      kategori_id: 1,
      stok_total: 3
    });
    assert.equal(res.isEmpty(), true);
  });

  it('ulasanCreateRules enforces rating range 1..5', async () => {
    const bad = await runRules(ulasanCreateRules, {
      buku_id: 1,
      rating: 7,
      komentar: 'Bagus'
    });
    assert.equal(bad.isEmpty(), false);

    const good = await runRules(ulasanCreateRules, {
      buku_id: 1,
      rating: 5,
      komentar: 'Sangat bagus'
    });
    assert.equal(good.isEmpty(), true);
  });

  it('chatbotRules requires either non-empty message or messages array', async () => {
    const bad = await runRules(chatbotRules, {});
    assert.equal(bad.isEmpty(), false);

    const good = await runRules(chatbotRules, { message: 'Cari buku SQL' });
    assert.equal(good.isEmpty(), true);
  });

  it('idParam validates positive integer route IDs', async () => {
    const invalid = await runRules(idParam, {}, { id: 'abc' });
    assert.equal(invalid.isEmpty(), false);

    const zero = await runRules(idParam, {}, { id: '0' });
    assert.equal(zero.isEmpty(), false);

    const valid = await runRules(idParam, {}, { id: '12' });
    assert.equal(valid.isEmpty(), true);
  });

  it('loginRules accepts NIM or email identifier with password', async () => {
    const withNim = await runRules(loginRules, { nim: '20240140221', password: 'secret' });
    assert.equal(withNim.isEmpty(), true);

    const missingId = await runRules(loginRules, { password: 'secret' });
    assert.equal(missingId.isEmpty(), false);
  });

  it('update rule sets reject invalid optional fields while allowing partial payloads', async () => {
    assert.equal((await runRules(kategoriUpdateRules, { kode_rak: 'RAK-B2' })).isEmpty(), true);
    assert.equal((await runRules(kategoriUpdateRules, { nama_kategori: '   ' })).isEmpty(), false);

    assert.equal((await runRules(bukuUpdateRules, { stok_total: 5 })).isEmpty(), true);
    assert.equal((await runRules(bukuUpdateRules, { stok_total: 0 })).isEmpty(), false);

    assert.equal((await runRules(peminjamanUpdateRules, { status: 'dikembalikan' })).isEmpty(), true);
    assert.equal((await runRules(peminjamanUpdateRules, { status: 'HILANG' })).isEmpty(), false);

    assert.equal((await runRules(dendaUpdateRules, { status_bayar: 'lunas' })).isEmpty(), true);
    assert.equal((await runRules(dendaUpdateRules, { status_bayar: 'PENDING' })).isEmpty(), false);

    assert.equal((await runRules(ulasanUpdateRules, { rating: 4 })).isEmpty(), true);
    assert.equal((await runRules(ulasanUpdateRules, { rating: 9 })).isEmpty(), false);
  });
});
