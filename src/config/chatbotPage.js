const chatbotHtml = `<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <title>Chatbot Pustakawan - PerpusKampus PWS</title>
  <style>
    * { box-sizing: border-box; }
    html, body {
      height: 100%;
      margin: 0;
    }
    body {
      display: flex;
      flex-direction: column;
      min-height: 100dvh;
      height: 100dvh;
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif;
      background-color: #f4f6f9;
      color: #1f2933;
      line-height: 1.5;
    }
    header {
      flex-shrink: 0;
      background-color: #1e3a5f;
      color: #ffffff;
      border-bottom: 3px solid #2563eb;
      padding: 12px 20px;
    }
    .wrap {
      width: 100%;
      max-width: 860px;
      margin: 0 auto;
    }
    .header-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
    }
    .header-title { min-width: 0; }
    header h1 {
      margin: 0;
      font-size: clamp(16px, 2.5vw, 20px);
      font-weight: 600;
    }
    header p {
      margin: 2px 0 0 0;
      font-size: 12.5px;
      color: #cbd5e1;
    }
    .nav-links {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .nav-links a,
    .nav-links button {
      color: #ffffff;
      text-decoration: none;
      font-size: 12.5px;
      padding: 6px 11px;
      border: 1px solid #476c9b;
      border-radius: 6px;
      background: #244773;
      cursor: pointer;
      font-family: inherit;
      white-space: nowrap;
    }
    .nav-links a:hover,
    .nav-links button:hover { background: #2c558a; }

    main {
      flex: 1;
      min-height: 0;
      display: flex;
      padding: 14px 16px;
    }
    .chat-card {
      width: 100%;
      flex: 1;
      min-height: 0;
      background: #ffffff;
      border: 1px solid #d9e2ec;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(15, 23, 42, 0.05);
      display: flex;
      flex-direction: column;
      overflow: hidden;
    }
    .quick-prompts {
      flex-shrink: 0;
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
      white-space: nowrap;
    }
    .chip {
      background: #ffffff;
      border: 1px solid #bcccdc;
      color: #1e3a5f;
      border-radius: 999px;
      padding: 5px 12px;
      font-size: 12.5px;
      cursor: pointer;
      white-space: nowrap;
      transition: background-color 0.15s ease, border-color 0.15s ease;
    }
    .chip:hover {
      background: #e6ecf2;
      border-color: #9fb3c8;
    }
    .chat-box {
      flex: 1;
      min-height: 0;
      overflow-y: auto;
      -webkit-overflow-scrolling: touch;
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
      scroll-behavior: smooth;
    }
    .msg {
      max-width: min(86%, 660px);
      padding: 11px 15px;
      border-radius: 10px;
      font-size: 14px;
      line-height: 1.55;
      overflow-wrap: anywhere;
      word-break: break-word;
    }
    .msg.user {
      align-self: flex-end;
      background-color: #2563eb;
      color: #ffffff;
      border-bottom-right-radius: 3px;
    }
    .msg.bot {
      align-self: flex-start;
      background-color: #f0f4f8;
      color: #1f2933;
      border: 1px solid #d9e2ec;
      border-bottom-left-radius: 3px;
    }
    .msg-text {
      white-space: pre-wrap;
      overflow-wrap: anywhere;
    }
    .meta {
      font-size: 11px;
      color: #627d98;
      margin-top: 5px;
    }
    .typing-dots {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 2px;
    }
    .typing-dots i {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background-color: #486581;
      display: inline-block;
      animation: bounceDot 1.1s infinite ease-in-out both;
    }
    .typing-dots i:nth-child(2) { animation-delay: 0.16s; }
    .typing-dots i:nth-child(3) { animation-delay: 0.32s; }
    @keyframes bounceDot {
      0%, 80%, 100% { transform: scale(0.65); opacity: 0.45; }
      40% { transform: scale(1); opacity: 1; }
    }
    .chat-form {
      flex-shrink: 0;
      display: flex;
      gap: 8px;
      padding: 10px 14px calc(10px + env(safe-area-inset-bottom));
      border-top: 1px solid #e6ecf2;
      background: #f8fafc;
      align-items: center;
    }
    .chat-form input {
      flex: 1;
      min-width: 0;
      min-height: 42px;
      padding: 10px 12px;
      border: 1px solid #bcccdc;
      border-radius: 6px;
      font-size: 14px;
      outline: none;
      background: #ffffff;
    }
    .chat-form input:focus { border-color: #2563eb; }
    .chat-form button {
      min-height: 42px;
      background-color: #2563eb;
      color: #ffffff;
      border: 1px solid #1d4ed8;
      border-radius: 6px;
      padding: 0 18px;
      font-size: 14px;
      font-weight: 600;
      cursor: pointer;
      white-space: nowrap;
      flex-shrink: 0;
    }
    .chat-form button:hover { background-color: #1d4ed8; }
    .chat-form button:disabled {
      background-color: #9aa5b1;
      border-color: #9aa5b1;
      cursor: not-allowed;
    }

    @media (max-width: 640px) {
      header { padding: 10px 12px; }
      header p { display: none; }
      main { padding: 8px; }
      .quick-prompts {
        flex-wrap: nowrap;
        overflow-x: auto;
        scrollbar-width: none;
        padding: 8px 10px;
      }
      .quick-prompts::-webkit-scrollbar { display: none; }
      .chat-box { padding: 12px; gap: 10px; }
      .msg { max-width: 90%; font-size: 14px; }
      .chat-form { padding: 8px 10px calc(8px + env(safe-area-inset-bottom)); }
      .chat-form input { font-size: 16px; }
      .chat-form button { padding: 0 14px; }
    }
  </style>
</head>
<body>
  <header>
    <div class="wrap header-row">
      <div class="header-title">
        <h1>Chatbot Asisten Perpustakaan</h1>
        <p>Terhubung dengan Katalog PostgreSQL &amp; OpenRouter AI (POST /api/chatbot)</p>
      </div>
      <div class="nav-links">
        <button id="reset-btn" type="button" title="Mulai percakapan baru">Reset</button>
        <a href="/">Beranda</a>
        <a href="/api-docs">Swagger UI</a>
      </div>
    </div>
  </header>

  <main class="wrap">
    <div class="chat-card">
      <div class="quick-prompts">
        <span>Contoh:</span>
        <button type="button" class="chip" data-q="Buku apa saja yang tersedia saat ini?">Daftar buku tersedia</button>
        <button type="button" class="chip" data-q="Ada buku tentang PostgreSQL di rak mana?">Cari buku PostgreSQL</button>
        <button type="button" class="chip" data-q="Bagaimana cara meminjam dan aturan dendanya?">Cara pinjam &amp; denda</button>
      </div>

      <div id="chat-box" class="chat-box">
        <div class="msg bot"><div class="msg-text">Halo! Saya asisten PerpusKampus. Silakan tanyakan ketersediaan buku, lokasi rak kategori, cara peminjaman, atau aturan denda.</div><div class="meta">Siap membantu</div></div>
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
    const resetBtn = document.getElementById('reset-btn');
    const WELCOME_TEXT = 'Halo! Saya asisten PerpusKampus. Silakan tanyakan ketersediaan buku, lokasi rak kategori, cara peminjaman, atau aturan denda.';
    const history = [];

    // Warm up database & catalog cache quietly while user opens the page
    fetch('/health').catch(() => {});

    function cleanDisplayText(text) {
      return String(text || '')
        .replace(/\\*\\*([\\s\\S]*?)\\*\\*/g, '$1')
        .replace(/\\*\\*/g, '')
        .replace(/__([\\s\\S]*?)__/g, '$1')
        .replace(/\\x60([^\\x60]+)\\x60/g, '$1')
        .replace(/^#{1,6}\\s+/gm, '')
        .replace(/^\\*\\s+/gm, '- ')
        .replace(/\\n{3,}/g, '\\n\\n')
        .trimStart();
    }

    function scrollToBottom() {
      chatBox.scrollTop = chatBox.scrollHeight;
    }

    function createMessage(role, text, metaText, showTyping = false) {
      const div = document.createElement('div');
      div.className = 'msg ' + role;

      const textEl = document.createElement('div');
      textEl.className = 'msg-text';
      if (showTyping) {
        textEl.innerHTML = '<span class="typing-dots" aria-label="Mengetik"><i></i><i></i><i></i></span>';
      } else {
        textEl.textContent = text;
      }
      div.appendChild(textEl);

      let metaEl = null;
      if (metaText) {
        metaEl = document.createElement('div');
        metaEl.className = 'meta';
        metaEl.textContent = metaText;
        div.appendChild(metaEl);
      }

      chatBox.appendChild(div);
      scrollToBottom();
      return { div, textEl, metaEl };
    }

    async function sendQuery(text) {
      const startedAt = performance.now();
      createMessage('user', text);
      history.push({ role: 'user', content: text });
      userInput.value = '';
      userInput.disabled = true;
      sendBtn.disabled = true;
      sendBtn.textContent = '...';

      const botMsg = createMessage('bot', '', 'Menghubungkan asisten...', true);

      try {
        const res = await fetch('/api/chatbot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ messages: history.slice(-6), stream: true })
        });

        if (!res.ok) {
          const errJson = await res.json().catch(() => ({}));
          throw new Error(errJson.message || 'Gagal menghubungi chatbot');
        }

        const contentType = res.headers.get('content-type') || '';
        let fullReply = '';
        let source = 'openrouter';
        let model = '';

        if (contentType.includes('text/event-stream') && res.body) {
          const reader = res.body.getReader();
          const decoder = new TextDecoder();
          let buffer = '';
          let firstChunk = true;

          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            const events = buffer.split('\\n\\n');
            buffer = events.pop() || '';

            for (const evt of events) {
              const line = evt.split('\\n').find((l) => l.startsWith('data:'));
              if (!line) continue;
              let payload;
              try {
                payload = JSON.parse(line.slice(5).trim());
              } catch {
                continue;
              }
              if (payload.type === 'chunk' && payload.content) {
                if (firstChunk) {
                  botMsg.textEl.textContent = '';
                  if (botMsg.metaEl) botMsg.metaEl.textContent = 'Mengetik...';
                  firstChunk = false;
                }
                fullReply += payload.content;
                botMsg.textEl.textContent = cleanDisplayText(fullReply);
                scrollToBottom();
              } else if (payload.type === 'done') {
                source = payload.source || source;
                model = payload.model || model;
              }
            }
          }
        } else {
          const data = await res.json();
          if (!data.success) throw new Error(data.message || 'Gagal menghubungi chatbot');
          fullReply = cleanDisplayText(data.reply || '').trim();
          source = data.source || source;
          model = data.model || model;
          botMsg.textEl.textContent = fullReply;
        }

        const cleanFinal = cleanDisplayText(fullReply).trim();
        botMsg.textEl.textContent = cleanFinal;
        const elapsed = ((performance.now() - startedAt) / 1000).toFixed(2);
        history.push({ role: 'assistant', content: cleanFinal });
        if (botMsg.metaEl) {
          botMsg.metaEl.textContent = 'Sumber: ' + source + (model ? ' (' + model + ')' : '') + ' • ' + elapsed + ' dtk';
        }
        scrollToBottom();
      } catch (err) {
        botMsg.textEl.textContent = 'Terjadi kesalahan: ' + err.message;
        if (botMsg.metaEl) botMsg.metaEl.textContent = 'Gagal memproses';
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

    resetBtn.addEventListener('click', () => {
      if (sendBtn.disabled) return;
      history.length = 0;
      chatBox.innerHTML = '';
      createMessage('bot', WELCOME_TEXT, 'Siap membantu');
      userInput.focus();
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
