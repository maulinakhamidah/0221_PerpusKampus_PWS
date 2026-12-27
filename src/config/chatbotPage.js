const chatbotHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Chatbot Pustakawan - PerpusKampus PWS</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      background-color: #f4f6f9;
      color: #1f2933;
      line-height: 1.5;
    }
    header {
      background-color: #1e3a5f;
      color: #ffffff;
      border-bottom: 3px solid #2563eb;
      padding: 16px 24px;
    }
    .wrap {
      max-width: 820px;
      margin: 0 auto;
    }
    .header-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 12px;
      flex-wrap: wrap;
    }
    header h1 {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
    }
    header p {
      margin: 2px 0 0 0;
      font-size: 13px;
      color: #cbd5e1;
    }
    .nav-links {
      display: flex;
      gap: 8px;
    }
    .nav-links a {
      color: #ffffff;
      text-decoration: none;
      font-size: 13px;
      padding: 6px 12px;
      border: 1px solid #476c9b;
      border-radius: 5px;
      background: #244773;
    }
    .nav-links a:hover { background: #2c558a; }
    main {
      padding: 16px 20px;
    }
    .chat-card {
      background: #ffffff;
      border: 1px solid #d9e2ec;
      border-radius: 6px;
      display: flex;
      flex-direction: column;
      height: calc(100vh - 140px);
      min-height: 420px;
      max-height: 620px;
    }
    @media (max-width: 600px) {
      header { padding: 12px 14px; }
      main { padding: 10px 12px; }
      .chat-card { height: calc(100vh - 130px); }
      .msg { max-width: 92%; }
    }
    .quick-prompts {
      padding: 10px 14px;
      background: #f8fafc;
      border-bottom: 1px solid #e6ecf2;
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
    }
    .quick-prompts span {
      font-size: 12.5px;
      color: #52606d;
      font-weight: 600;
    }
    .chip {
      background: #ffffff;
      border: 1px solid #bcccdc;
      color: #1e3a5f;
      border-radius: 4px;
      padding: 4px 10px;
      font-size: 12.5px;
      cursor: pointer;
    }
    .chip:hover { background: #e6ecf2; }
    .chat-box {
      flex: 1;
      overflow-y: auto;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .msg {
      max-width: 82%;
      padding: 10px 14px;
      border-radius: 6px;
      font-size: 14px;
      white-space: pre-wrap;
    }
    .msg.user {
      align-self: flex-end;
      background-color: #2563eb;
      color: #ffffff;
    }
    .msg.bot {
      align-self: flex-start;
      background-color: #f0f4f8;
      color: #1f2933;
      border: 1px solid #d9e2ec;
    }
    .meta {
      font-size: 11px;
      color: #627d98;
      margin-top: 4px;
    }
    .chat-form {
      display: flex;
      gap: 8px;
      padding: 12px 14px;
      border-top: 1px solid #e6ecf2;
      background: #f8fafc;
    }
    .chat-form input {
      flex: 1;
      padding: 10px 12px;
      border: 1px solid #bcccdc;
      border-radius: 5px;
      font-size: 14px;
      outline: none;
    }
    .chat-form input:focus { border-color: #2563eb; }
    .chat-form button {
      background-color: #2563eb;
      color: #ffffff;
      border: 1px solid #1d4ed8;
      border-radius: 5px;
      padding: 10px 18px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
    }
    .chat-form button:hover { background-color: #1d4ed8; }
    .chat-form button:disabled { background-color: #9aa5b1; border-color: #9aa5b1; cursor: not-allowed; }
  </style>
</head>
<body>
  <header>
    <div class="wrap header-row">
      <div>
        <h1>Chatbot Asisten Perpustakaan</h1>
        <p>Terhubung dengan Katalog PostgreSQL &amp; OpenRouter AI (POST /api/chatbot)</p>
      </div>
      <div class="nav-links">
        <a href="/">Beranda</a>
        <a href="/api-docs">Swagger UI</a>
      </div>
    </div>
  </header>

  <main class="wrap">
    <div class="chat-card">
      <div class="quick-prompts">
        <span>Contoh tanya:</span>
        <button type="button" class="chip" data-q="Buku apa saja yang tersedia saat ini?">Daftar buku tersedia</button>
        <button type="button" class="chip" data-q="Ada buku tentang PostgreSQL di rak mana?">Cari buku PostgreSQL</button>
        <button type="button" class="chip" data-q="Bagaimana cara meminjam dan aturan dendanya?">Cara pinjam &amp; denda</button>
      </div>

      <div id="chat-box" class="chat-box">
        <div class="msg bot">Halo! Saya asisten PerpusKampus. Silakan tanyakan ketersediaan buku, lokasi rak kategori, cara peminjaman, atau aturan denda.<div class="meta">Siap membantu</div></div>
      </div>

      <form id="chat-form" class="chat-form">
        <input id="user-input" type="text" placeholder="Ketik pertanyaan seputar perpustakaan..." autocomplete="off" required />
        <button id="send-btn" type="submit">Kirim</button>
      </form>
    </div>
  </main>

  <script>
    const chatBox = document.getElementById('chat-box');
    const chatForm = document.getElementById('chat-form');
    const userInput = document.getElementById('user-input');
    const sendBtn = document.getElementById('send-btn');
    const history = [];

    function appendMessage(role, text, metaText) {
      const div = document.createElement('div');
      div.className = 'msg ' + role;
      div.textContent = text;
      if (metaText) {
        const meta = document.createElement('div');
        meta.className = 'meta';
        meta.textContent = metaText;
        div.appendChild(meta);
      }
      chatBox.appendChild(div);
      chatBox.scrollTop = chatBox.scrollHeight;
      return div;
    }

    async function sendQuery(text) {
      appendMessage('user', text);
      history.push({ role: 'user', content: text });
      userInput.value = '';
      userInput.disabled = true;
      sendBtn.disabled = true;
      sendBtn.textContent = 'Mengirim...';

      const typingEl = appendMessage('bot', 'Sedang mengetik jawaban...', 'Memproses katalog & OpenRouter AI');

      try {
        const res = await fetch('/api/chatbot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: history.slice(-6) })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.message || 'Gagal menghubungi chatbot');
        }
        typingEl.remove();
        history.push({ role: 'assistant', content: data.reply });
        appendMessage('bot', data.reply, 'Sumber: ' + data.source + ' (' + data.model + ')');
      } catch (err) {
        typingEl.remove();
        appendMessage('bot', 'Terjadi kesalahan: ' + err.message);
      } finally {
        userInput.disabled = false;
        sendBtn.disabled = false;
        sendBtn.textContent = 'Kirim';
        userInput.focus();
      }
    }

    chatForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = userInput.value.trim();
      if (text) sendQuery(text);
    });

    document.querySelectorAll('.chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (!sendBtn.disabled) sendQuery(btn.dataset.q);
      });
    });
  </script>
</body>
</html>
`;

module.exports = chatbotHtml;
