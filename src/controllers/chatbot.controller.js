const jwt = require('jsonwebtoken');
const { Buku, Kategori, Peminjaman, Denda } = require('../models');

const OPENROUTER_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODELS = ['openai/gpt-4o-mini', 'google/gemini-2.5-flash'];
const CATALOG_CACHE_TTL_MS = 120000;
const GREETING_WORDS = new Set([
  'halo',
  'hai',
  'hi',
  'hello',
  'selamat',
  'pagi',
  'siang',
  'sore',
  'malam',
  'assalamualaikum',
  'p',
  'min',
  'admin',
  'kak',
  'bot'
]);
const INSTANT_GREETING_REPLY =
  'Halo! Saya Asisten PerpusKampus. Silakan tanya seputar katalog buku yang tersedia, lokasi rak, cara meminjam, atau aturan denda.';
let catalogCache = { expiresAt: 0, books: null, catalogText: '' };

function cleanBotText(text) {
  return String(text || '')
    .replace(/\*\*(.*?)\*\*/gs, '$1')
    .replace(/\*\*/g, '')
    .replace(/__(.*?)__/gs, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^\*\s+/gm, '- ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
exports.cleanBotText = cleanBotText;

function isGreetingOnly(text) {
  const words = String(text || '')
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return words.length > 0 && words.every((w) => GREETING_WORDS.has(w));
}
exports.isGreetingOnly = isGreetingOnly;

function invalidateCatalogCache() {
  catalogCache = { expiresAt: 0, books: null, catalogText: '' };
}
exports.invalidateCatalogCache = invalidateCatalogCache;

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

async function getCachedCatalog() {
  if (catalogCache.books && Date.now() < catalogCache.expiresAt) {
    return catalogCache;
  }
  const books = await Buku.findAll({
    attributes: ['id_buku', 'judul', 'penulis', 'tahun_terbit', 'stok_tersedia', 'stok_total'],
    include: [{ model: Kategori, as: 'kategori', attributes: ['nama_kategori', 'kode_rak'] }],
    order: [['id_buku', 'ASC']]
  });
  const catalogText = books
    .map(
      (b) =>
        `[${b.id_buku}] "${b.judul}" - ${b.penulis} (${b.tahun_terbit}) | ${b.kategori?.nama_kategori || '-'} (${b.kategori?.kode_rak || '-'}) | Stok: ${b.stok_tersedia}/${b.stok_total}`
    )
    .join('\n');

  catalogCache = {
    expiresAt: Date.now() + CATALOG_CACHE_TTL_MS,
    books,
    catalogText
  };
  return catalogCache;
}

async function buildLibraryContext(user) {
  const catalogPromise = getCachedCatalog();
  const userInfoPromise = user
    ? Promise.all([
        Peminjaman.findAll({
          where: { user_id: user.id_user },
          include: [{ model: Buku, as: 'buku', attributes: ['judul'] }],
          limit: 5,
          order: [['id_peminjaman', 'DESC']]
        }),
        Denda.findAll({
          where: { user_id: user.id_user, status_bayar: 'BELUM_LUNAS' }
        })
      ])
    : Promise.resolve(null);

  const [{ books, catalogText }, userData] = await Promise.all([catalogPromise, userInfoPromise]);

  let personalInfo = '';
  if (userData) {
    const [loans, fines] = userData;
    const totalFines = fines.reduce((sum, f) => sum + Number(f.jumlah_denda || 0), 0);
    personalInfo = `\nUser (NIM ${user.nim}, ${user.role}): Pinjam terbaru: ${
      loans.length ? loans.map((l) => `${l.kode_pinjam} (${l.buku?.judul || 'Buku'}: ${l.status})`).join('; ') : 'Belum ada'
    } | Denda belum lunas: Rp${totalFines.toLocaleString('id-ID')}`;
  }

  return {
    books,
    systemPrompt: `Kamu Asisten Pustakawan PerpusKampus (0221_PerpusKampus_PWS). Jawab singkat, rapi, ramah dalam bahasa Indonesia.
FORMAT WAJIB: Teks biasa saja. JANGAN PERNAH memakai tanda bintang (* atau **), pagar (#), atau backtick (\`). Untuk daftar, cukup pakai angka (1. 2. 3.) atau strip (- ) satu spasi tanpa baris kosong berlebihan.
Aturan: pinjam maks 7 hari, denda Rp2.000/hari. Jika user minta semua buku (24 buku), tulis daftar singkat per judul/kategori sampai selesai tanpa terpotong.
Endpoint: /api/auth/login, /api/buku, /api/kategori, /api/peminjaman, /api/denda, /api/ulasan.

Katalog (${books.length} buku):
${catalogText}${personalInfo}`
  };
}

function buildFallbackReply(userText, books) {
  const q = String(userText || '').toLowerCase().trim();
  if (isGreetingOnly(q)) {
    return INSTANT_GREETING_REPLY;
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
exports.buildFallbackReply = buildFallbackReply;

function openRouterHeaders(apiKey) {
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${apiKey}`,
    'HTTP-Referer': 'https://0221perpuskampuspws.vercel.app',
    'X-Title': '0221_PerpusKampus_PWS'
  };
}

function sendSse(res, payload) {
  res.write(`data: ${JSON.stringify(payload)}\n\n`);
}

async function streamFromOpenRouter(model, messages, apiKey, res) {
  const response = await fetch(OPENROUTER_URL, {
    method: 'POST',
    signal: AbortSignal.timeout(12000),
    headers: openRouterHeaders(apiKey),
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 450,
      temperature: 0.4,
      stream: true
    })
  });

  if (!response.ok || !response.body) {
    return false;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let emitted = false;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const raw of lines) {
      const line = raw.trim();
      if (!line.startsWith('data:')) continue;
      const payload = line.slice(5).trim();
      if (payload === '[DONE]') {
        return emitted;
      }
      try {
        const parsed = JSON.parse(payload);
        const delta = parsed.choices?.[0]?.delta?.content;
        if (delta) {
          emitted = true;
          sendSse(res, { type: 'chunk', content: delta });
        }
      } catch {
        // Ignore non-JSON keepalive lines
      }
    }
  }
  return emitted;
}

exports.chat = async (req, res, next) => {
  try {
    const bodyMessages = Array.isArray(req.body.messages) ? req.body.messages : null;
    const singleMessage = req.body.message ? String(req.body.message).trim() : '';
    const wantsStream = Boolean(req.body.stream);

    const normalizedMessages = bodyMessages
      ? bodyMessages.filter((m) => m && m.content).map((m) => ({
          role: m.role === 'assistant' ? 'assistant' : 'user',
          content: String(m.content).trim()
        }))
      : [{ role: 'user', content: singleMessage }];

    const lastUserMessage = normalizedMessages[normalizedMessages.length - 1]?.content || '';

    // Instant fast-path for pure greetings so users get sub-100ms replies
    if (isGreetingOnly(lastUserMessage)) {
      if (wantsStream) {
        res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        res.setHeader('Connection', 'keep-alive');
        res.setHeader('X-Accel-Buffering', 'no');
        res.flushHeaders?.();
        sendSse(res, { type: 'chunk', content: INSTANT_GREETING_REPLY });
        sendSse(res, { type: 'done', source: 'instant-greeting', model: 'perpus-fast-path' });
        return res.end();
      }
      return res.json({
        success: true,
        source: 'instant-greeting',
        model: 'perpus-fast-path',
        reply: INSTANT_GREETING_REPLY
      });
    }

    const user = extractOptionalUser(req);
    const { books, systemPrompt } = await buildLibraryContext(user);
    const apiKey = (process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY || '').trim();
    const chatPayload = [{ role: 'system', content: systemPrompt }, ...normalizedMessages.slice(-6)];

    if (wantsStream) {
      res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache, no-transform');
      res.setHeader('Connection', 'keep-alive');
      res.setHeader('X-Accel-Buffering', 'no');
      res.flushHeaders?.();

      if (apiKey) {
        for (const model of MODELS) {
          try {
            const streamed = await streamFromOpenRouter(model, chatPayload, apiKey, res);
            if (streamed) {
              sendSse(res, { type: 'done', source: 'openrouter', model, catalogCount: books.length });
              return res.end();
            }
          } catch {
            // Timeout or transient stream error — fall through to next model or local fallback
          }
        }
      }

      sendSse(res, { type: 'chunk', content: buildFallbackReply(lastUserMessage, books) });
      sendSse(res, {
        type: 'done',
        source: 'database-fallback',
        model: 'local-catalog-lookup',
        catalogCount: books.length
      });
      return res.end();
    }

    if (!apiKey) {
      return res.json({
        success: true,
        source: 'database-fallback',
        model: 'local-catalog-lookup',
        reply: buildFallbackReply(lastUserMessage, books),
        catalogCount: books.length
      });
    }

    let usedModel = MODELS[0];
    let aiReply = '';

    for (const model of MODELS) {
      usedModel = model;
      try {
        const response = await fetch(OPENROUTER_URL, {
          method: 'POST',
          signal: AbortSignal.timeout(6000),
          headers: openRouterHeaders(apiKey),
          body: JSON.stringify({
            model,
            messages: chatPayload,
            max_tokens: 450,
            temperature: 0.4
          })
        });

        if (response.ok) {
          const json = await response.json();
          aiReply = cleanBotText(json.choices?.[0]?.message?.content || '');
          if (aiReply) break;
        }
      } catch {
        // Timeout or transient network failure — fall through to next model or local fallback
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
