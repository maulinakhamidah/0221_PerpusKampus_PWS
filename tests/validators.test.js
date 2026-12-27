const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const { validationResult } = require('express-validator');
const {
  registerRules,
  bukuCreateRules,
  ulasanCreateRules,
  chatbotRules
} = require('../src/middlewares/validators');

async function runRules(rules, body) {
  const req = { body, params: {}, query: {} };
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
});
