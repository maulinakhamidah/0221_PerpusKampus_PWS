const { describe, it } = require('node:test');
const assert = require('node:assert/strict');
const {
  buildFallbackReply,
  invalidateCatalogCache,
  isGreetingOnly,
  cleanBotText
} = require('../src/controllers/chatbot.controller');

const sampleBooks = [
  {
    id_buku: 1,
    judul: 'Database PostgreSQL Modern',
    penulis: 'Budi Raharjo',
    stok_tersedia: 3,
    stok_total: 5,
    kategori: { nama_kategori: 'Basis Data', kode_rak: 'RAK-B1' }
  },
  {
    id_buku: 2,
    judul: 'Mastering REST API Express.js',
    penulis: 'Eko Kurniawan',
    stok_tersedia: 2,
    stok_total: 4,
    kategori: { nama_kategori: 'Pemrograman Web', kode_rak: 'RAK-A2' }
  }
];

describe('Chatbot fallback & cache helper', () => {
  it('replies politely to common Indonesian greetings', () => {
    assert.equal(isGreetingOnly('halo min!'), true);
    assert.equal(isGreetingOnly('halo, cari buku sql'), false);
    const reply = buildFallbackReply('halo min', sampleBooks);
    assert.match(reply, /Asisten PerpusKampus/i);
  });

  it('explains borrowing and fine policy when asked about denda', () => {
    const reply = buildFallbackReply('aturan denda telat berapa?', sampleBooks);
    assert.match(reply, /Rp2\.000/);
  });

  it('matches books in catalog by title keyword and handles unknown topics gracefully', () => {
    const found = buildFallbackReply('cari buku postgresql', sampleBooks);
    assert.match(found, /Database PostgreSQL Modern/);

    const missing = buildFallbackReply('buku memasak kue bolu', sampleBooks);
    assert.match(missing, /belum tersedia/i);
  });

  it('exposes invalidateCatalogCache without throwing', () => {
    assert.doesNotThrow(() => invalidateCatalogCache());
  });

  it('strips markdown asterisks and headings cleanly with cleanBotText', () => {
    const raw = '### Daftar Buku\n- **Basis Data**:\n* "PostgreSQL Praktis"\n\n\n- **Web**';
    const cleaned = cleanBotText(raw);
    assert.equal(cleaned.includes('**'), false);
    assert.equal(cleaned.includes('###'), false);
    assert.match(cleaned, /Daftar Buku/);
    assert.match(cleaned, /- Basis Data:/);
  });
});
