const jwt = require('jsonwebtoken');
const { Buku, Kategori, Peminjaman, Denda } = require('../models');

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODELS = ['openai/gpt-4o-mini', 'google/gemini-2.5-flash'];

function extractOptionalUser(req) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  try {
    const secret = process.env.JWT_SECRET || 'perpus_kampus_pws_2026_access_secret';
    return jwt.verify(authHeader.split(' ')[1], secret);
  } catch {
    return null;
  }
}

async function buildLibraryContext(user) {
  const books = await Buku.findAll({
    include: [{ model: Kategori, as: 'kategori', attributes: ['nama_kategori', 'kode_rak'] }],
    order: [['id_buku', 'ASC']]
  });

  const catalogLines = books.map(
    (b) =>
      `- [${b.id_buku}] "${b.judul}" oleh ${b.penulis} (${b.tahun_terbit}) | Kategori: ${b.kategori?.nama_kategori || '-'} (${b.kategori?.kode_rak || '-'}) | Stok tersedia: ${b.stok_tersedia}/${b.stok_total}`
  );

  let personalInfo = '';
  if (user) {
    const loans = await Peminjaman.findAll({
      where: { user_id: user.id_user },
      include: [{ model: Buku, as: 'buku', attributes: ['judul'] }],
      limit: 5,
      order: [['id_peminjaman', 'DESC']]
    });
    const fines = await Denda.findAll({
      where: { user_id: user.id_user, status_bayar: 'BELUM_LUNAS' }
    });
    const totalFines = fines.reduce((sum, f) => sum + Number(f.jumlah_denda || 0), 0);
    personalInfo = `\nData pengguna yang sedang login (NIM ${user.nim}, Role ${user.role}):\n- Peminjaman terbaru: ${
      loans.length ? loans.map((l) => `${l.kode_pinjam} (${l.buku?.judul || 'Buku'}, status: ${l.status})`).join('; ') : 'Belum ada peminjaman'
    }\n- Total denda belum lunas: Rp${totalFines.toLocaleString('id-ID')}`;
  }

  return {
    books,
    systemPrompt: `Kamu adalah Asisten Pustakawan PerpusKampus (0221_PerpusKampus_PWS). Jawab pertanyaan mahasiswa/pengguna secara singkat, ramah, dan akurat dalam bahasa Indonesia berdasarkan data katalog nyata berikut. Jangan gunakan tanda markdown seperti ** atau # agar teks rapi saat ditampilkan di layar chat.

Aturan Perpustakaan:
- Masa peminjaman buku standar: 7 hari.
- Denda keterlambatan: Rp2.000 per hari.
- Endpoint API utama: /api/auth/register, /api/auth/login, /api/buku, /api/kategori, /api/peminjaman, /api/denda, /api/ulasan.

Katalog Buku Saat Ini (${books.length} judul):
${catalogLines.join('\n')}${personalInfo}`
  };
}

function buildFallbackReply(userText, books) {
  const q = String(userText || '').toLowerCase().trim();
  const greetings = ['halo', 'hai', 'hi', 'hello', 'selamat pagi', 'selamat siang', 'selamat sore', 'selamat malam', 'assalamualaikum', 'p'];
  if (greetings.includes(q) || q.split(/\s+/).every((w) => greetings.includes(w))) {
    return 'Halo! Saya Asisten PerpusKampus. Silakan tanya seputar katalog buku yang tersedia, lokasi rak, cara meminjam, atau aturan denda.';
  }
  if (q.includes('denda') || q.includes('telat') || q.includes('terlambat')) {
    return 'Aturan denda keterlambatan di PerpusKampus adalah Rp2.000 per hari setelah melewati tanggal jatuh tempo (masa pinjam standar 7 hari). Tagihan dapat dicek melalui endpoint GET /api/denda.';
  }
  if (q.includes('pinjam') || q.includes('cara')) {
    return 'Untuk meminjam buku: 1) Login di /api/auth/login untuk mendapat accessToken JWT, 2) Pilih buku yang stoknya tersedia di /api/buku, 3) Kirim POST /api/peminjaman dengan body { "buku_id": <id> }.';
  }

  const stopWords = new Set(['halo', 'saya', 'ingin', 'cari', 'mencari', 'buku', 'tentang', 'yang', 'ada', 'mana', 'apakah', 'tolong', 'dong']);
  const keywords = q.split(/\s+/).filter((w) => w.length >= 3 && !stopWords.has(w));
  const matched = keywords.length
    ? books.filter((b) => {
        const hay = `${b.judul} ${b.penulis} ${b.kategori?.nama_kategori || ''}`.toLowerCase();
        return keywords.some((k) => hay.includes(k));
      })
    : [];

  const list = matched.length ? matched : books.slice(0, 4);
  const lines = list.map(
    (b) =>
      `- "${b.judul}" (${b.penulis}) di ${b.kategori?.kode_rak || 'Rak'} [${b.kategori?.nama_kategori || '-'}], stok tersedia: ${b.stok_tersedia}/${b.stok_total}`
  );

  if (keywords.length && matched.length === 0) {
    return `Maaf, buku mengenai "${keywords.join(' ')}" belum tersedia di katalog kami.\n\nSaat ini koleksi buku yang tersedia adalah:\n${lines.join('\n')}`;
  }
  return `${matched.length ? 'Buku yang cocok di katalog:' : 'Berikut daftar buku di PerpusKampus:'}\n${lines.join('\n')}`;
}

exports.chat = async (req, res, next) => {
  try {
    const bodyMessages = Array.isArray(req.body.messages) ? req.body.messages : null;
    const singleMessage = req.body.message ? String(req.body.message).trim() : '';

    const normalizedMessages = bodyMessages
      ? bodyMessages.filter((m) => m && m.content).map((m) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: String(m.content).trim()
        }))
      : [{ role: 'user', content: singleMessage }];

    const lastUserMessage = normalizedMessages[normalizedMessages.length - 1]?.content || '';
    const user = extractOptionalUser(req);
    const { books, systemPrompt } = await buildLibraryContext(user);

    const apiKey = (process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY || '').trim();
    if (!apiKey) {
      return res.json({
        success: true,
        source: 'database-fallback',
        model: 'local-catalog-lookup',
        reply: buildFallbackReply(lastUserMessage, books),
        catalogCount: books.length
      });
    }

    const chatPayload = [{ role: 'system', content: systemPrompt }, ...normalizedMessages];
    let usedModel = MODELS[0];
    let aiReply = '';

    for (const model of MODELS) {
      usedModel = model;
      const response = await fetch(OPENROUTER_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`,
          'HTTP-Referer': 'https://perpus-kampus-pws.vercel.app',
          'X-Title': '0221_PerpusKampus_PWS'
        },
        body: JSON.stringify({
          model,
          messages: chatPayload,
          max_tokens: 600,
          temperature: 0.5
        })
      });

      if (response.ok) {
        const json = await response.json();
        aiReply = json.choices?.[0]?.message?.content?.trim() || '';
        if (aiReply) break;
      }
    }

    if (!aiReply) {
      return res.json({
        success: true,
        source: 'database-fallback',
        model: 'local-catalog-lookup',
        reply: buildFallbackReply(lastUserMessage, books),
        catalogCount: books.length
      });
    }

    return res.json({
      success: true,
      source: 'openrouter',
      model: usedModel,
      reply: aiReply,
      catalogCount: books.length
    });
  } catch (err) {
    return next(err);
  }
};
