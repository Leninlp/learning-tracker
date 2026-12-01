/* =========================================================
   Learning Tracker — sincronización con Google Drive (API)
   Guarda los datos en la carpeta oculta de la app dentro de tu Drive
   (appDataFolder): la app no puede ver ni tocar tus otros archivos.
   - Web / móvil: inicio de sesión con Google Identity Services.
   - Escritorio: el proceso principal de Electron hace el login y las peticiones.
   ========================================================= */
'use strict';

const GD_FILE = 'learning-tracker-sync.json';
const GD_SCOPE = 'https://www.googleapis.com/auth/drive.appdata openid email';
const K_GD_TOKEN = 'lt_gd_token', K_GD_FILE = 'lt_gd_file', K_GD_EMAIL = 'lt_gd_email', K_GD_CONSENT = 'lt_gd_consent';

class NeedAuth extends Error { constructor() { super('Hay que reconectar con Google'); this.needAuth = true; } }

const GD = {
  desk() { return window.ltDesktop && window.ltDesktop.gdrive; },
  // Escritorio: solo si el instalador trae la llave de Google. Web/móvil: si hay Client ID web.
  available() { return window.ltDesktop ? !!this.desk() : !!(typeof LT_CONFIG !== 'undefined' && LT_CONFIG.googleWebClientId); },
  email() { return localStorage.getItem(K_GD_EMAIL) || ''; },

  /* ---------- Token (solo web) ---------- */
  savedToken() {
    try { const t = JSON.parse(localStorage.getItem(K_GD_TOKEN)); return t && Date.now() < t.exp - 60000 ? t.token : null; } catch { return null; }
  },
  loadGis() {
    if (window.google && google.accounts && google.accounts.oauth2) return Promise.resolve();
    return new Promise((res, rej) => {
      const s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client'; s.async = true;
      s.onload = () => res(); s.onerror = () => rej(new Error('No se pudo cargar el inicio de sesión de Google (¿sin internet?)'));
      document.head.appendChild(s);
    });
  },
  // interactive=true solo como respuesta a un toque del usuario (si no, el navegador bloquea la ventana)
  async webToken(interactive) {
    const t = this.savedToken();
    if (t) return t;
    if (!interactive) throw new NeedAuth();
    await this.loadGis();
    return new Promise((res, rej) => {
      const client = google.accounts.oauth2.initTokenClient({
        client_id: LT_CONFIG.googleWebClientId, scope: GD_SCOPE,
        callback: async r => {
          if (r.error) return rej(new Error(r.error_description || r.error));
          localStorage.setItem(K_GD_TOKEN, JSON.stringify({ token: r.access_token, exp: Date.now() + (r.expires_in || 3600) * 1000 }));
          localStorage.setItem(K_GD_CONSENT, '1');
          try {
            const u = await (await fetch('https://www.googleapis.com/oauth2/v3/userinfo', { headers: { Authorization: 'Bearer ' + r.access_token } })).json();
            if (u.email) localStorage.setItem(K_GD_EMAIL, u.email);
          } catch { /* sin correo */ }
          res(r.access_token);
        },
        error_callback: e => rej(new Error(e && e.type === 'popup_closed' ? 'Cerraste la ventana de Google' : 'No se pudo abrir la ventana de Google')),
      });
      client.requestAccessToken({ prompt: localStorage.getItem(K_GD_CONSENT) ? '' : 'consent', login_hint: this.email() || undefined });
    });
  },

  /* ---------- Conexión ---------- */
  async connect() {
    if (this.desk()) {
      const r = await this.desk().connect();
      if (r.error) throw new Error(r.error);
      if (r.email) localStorage.setItem(K_GD_EMAIL, r.email);
      return;
    }
    localStorage.removeItem(K_GD_TOKEN);
    await this.webToken(true);
  },
  async reconnect() { return this.desk() ? this.connect() : this.webToken(true); },
  // Desconecta SOLO este dispositivo. No se revoca el permiso en Google porque eso
  // desconectaría también los demás dispositivos (el permiso es uno para toda la app).
  // Para quitar el acceso por completo: myaccount.google.com/connections
  async disconnect() {
    if (this.desk()) await this.desk().disconnect();
    [K_GD_TOKEN, K_GD_FILE, K_GD_EMAIL, K_GD_CONSENT].forEach(k => localStorage.removeItem(k));
  },

  /* ---------- Peticiones a la API de Drive ---------- */
  async api(method, path, { headers = {}, body } = {}) {
    let status, text;
    if (this.desk()) {
      const r = await this.desk().request({ method, path, headers, body });
      if (r.needAuth) throw new NeedAuth();
      if (r.error) throw new Error(r.error);
      ({ status, text } = r);
    } else {
      const token = await this.webToken(false);
      const r = await fetch('https://www.googleapis.com' + path, { method, headers: { ...headers, Authorization: 'Bearer ' + token }, body });
      status = r.status; text = await r.text();
      if (status === 401) { localStorage.removeItem(K_GD_TOKEN); throw new NeedAuth(); }
    }
    return { status, text, json: () => JSON.parse(text || '{}') };
  },
  async findFile() {
    const cached = localStorage.getItem(K_GD_FILE);
    if (cached) return cached;
    const q = encodeURIComponent(`name='${GD_FILE}' and trashed=false`);
    const r = await this.api('GET', `/drive/v3/files?spaces=appDataFolder&q=${q}&orderBy=modifiedTime%20desc&fields=files(id,modifiedTime)`);
    if (r.status >= 300) throw new Error('Drive respondió ' + r.status);
    const f = (r.json().files || [])[0];
    if (f) localStorage.setItem(K_GD_FILE, f.id);
    return f ? f.id : null;
  },
  async read() {
    const id = await this.findFile();
    if (!id) return { exists: false };
    const r = await this.api('GET', `/drive/v3/files/${id}?alt=media`);
    if (r.status === 404) { localStorage.removeItem(K_GD_FILE); return this.read(); }
    if (r.status >= 300) throw new Error('Drive respondió ' + r.status);
    return { exists: true, text: r.text };
  },
  async write(text) {
    let id = await this.findFile();
    if (id) {
      const r = await this.api('PATCH', `/upload/drive/v3/files/${id}?uploadType=media`, { headers: { 'Content-Type': 'application/json' }, body: text });
      if (r.status === 404) { localStorage.removeItem(K_GD_FILE); id = null; }
      else if (r.status >= 300) throw new Error('Drive respondió ' + r.status);
      else return { ok: true };
    }
    const boundary = 'lt' + Date.now().toString(36);
    const meta = JSON.stringify({ name: GD_FILE, parents: ['appDataFolder'], mimeType: 'application/json' });
    const body = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${text}\r\n--${boundary}--`;
    const r = await this.api('POST', '/upload/drive/v3/files?uploadType=multipart&fields=id', { headers: { 'Content-Type': `multipart/related; boundary=${boundary}` }, body });
    if (r.status >= 300) throw new Error('Drive respondió ' + r.status);
    localStorage.setItem(K_GD_FILE, r.json().id);
    return { ok: true };
  },
};
