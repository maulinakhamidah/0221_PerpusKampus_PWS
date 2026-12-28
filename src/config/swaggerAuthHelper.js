const swaggerAuthHelperJs = `(function () {
  function parseJwt(token) {
    try {
      const part = String(token || '').split('.')[1];
      if (!part) return null;
      const b64 = part.replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(b64));
    } catch {
      return null;
    }
  }

  // Hapus token kedaluwarsa atau refreshToken (7 hari) yang salah tersimpan di Authorize
  try {
    const raw = localStorage.getItem('authorized');
    if (raw) {
      const parsed = JSON.parse(raw);
      const val = parsed && parsed.bearerAuth && parsed.bearerAuth.value;
      const payload = parseJwt(val);
      const nowSec = Math.floor(Date.now() / 1000);
      const isRefreshToken = payload && payload.exp && payload.iat && payload.exp - payload.iat > 86400;
      const isExpired = !payload || (payload.exp && payload.exp <= nowSec);
      if (val && (isRefreshToken || isExpired)) {
        delete parsed.bearerAuth;
        if (Object.keys(parsed).length === 0) {
          localStorage.removeItem('authorized');
        } else {
          localStorage.setItem('authorized', JSON.stringify(parsed));
        }
      }
    }
  } catch {
    // Ignore localStorage parse errors
  }

  function showToast(text) {
    const existing = document.getElementById('perpus-auth-toast');
    if (existing) existing.remove();
    const el = document.createElement('div');
    el.id = 'perpus-auth-toast';
    el.textContent = text;
    el.style.cssText =
      'position:fixed;bottom:16px;right:16px;z-index:9999;background:#1e3a5f;color:#fff;padding:10px 14px;border-radius:6px;border-left:4px solid #22c55e;font:600 13px/1.4 sans-serif;box-shadow:0 4px 12px rgba(0,0,0,0.2);';
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 4000);
  }

  // Pasang accessToken otomatis ke Authorize setelah Login / Register / Refresh berhasil
  const origFetch = window.fetch.bind(window);
  window.fetch = async function (...args) {
    const res = await origFetch(...args);
    try {
      const url = typeof args[0] === 'string' ? args[0] : args[0] && args[0].url ? args[0].url : '';
      if (
        res.ok &&
        (url.endsWith('/api/auth/login') || url.endsWith('/api/auth/register') || url.endsWith('/api/auth/refresh'))
      ) {
        const data = await res.clone().json();
        if (data && data.accessToken && window.ui && typeof window.ui.preauthorizeApiKey === 'function') {
          window.ui.preauthorizeApiKey('bearerAuth', data.accessToken);
          const role = data.user && data.user.role ? ' (' + data.user.role + ')' : '';
          showToast('accessToken' + role + ' otomatis dipasang ke Authorize!');
        }
      }
    } catch {
      // Ignore inspection errors
    }
    return res;
  };
})();
`;

module.exports = swaggerAuthHelperJs;
