/* =========================================================
   Learning Tracker — tracker de hábitos local
   Todo se guarda en este navegador (localStorage), por usuario.
   ========================================================= */
'use strict';

/* ---------- Constantes ---------- */
const APP_ID = 'learning-tracker';
const APP_VERSION = 1;
const DEFAULT_LOGO = 'assets/logo.png';
const DOW = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const DOW_FULL = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const MONTHS = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
const EMOJIS = ('🏋️ 💪 🏃 🚴 🧘 🤸 ⚽ 🏀 🏈 🥊 🏊 🚶 📚 📖 📝 ✍️ 💻 🧠 🎓 🗣️ 🎧 🎸 🎨 📷 ' +
  '💧 🥗 🍎 🥦 🍳 ☕ 🚭 🍺 😴 🛏️ 🌅 🌙 ☀️ ⏰ 📵 🧹 🧺 🪴 🐶 💰 💵 📈 🎯 🏆 ⭐ 🔥 ✅ ❤️ ' +
  '🙏 😊 🧴 🦷 🚿 💊 🩺 🌱 🌍 ✈️ 🏠 👨‍👩‍👧 📞 💬 🎮 🎬 🧩 ♟️ 🛠️ 🚀 💡 🕐').split(' ');

const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  calendar: '<rect x="3" y="4.5" width="18" height="16.5" rx="2"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="M7.5 13.5h.01M12 13.5h.01M16.5 13.5h.01M7.5 17h.01M12 17h.01"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  note: '<path d="M5 3h10l4 4v14H5z"/><path d="M14 3v5h5M8 12h8M8 16h6"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  logout: '<path d="M9 4H5v16h4"/><path d="M14 8l4 4-4 4M18 12H9"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  cloud: '<path d="M7 18a4.5 4.5 0 0 1-.5-9 6 6 0 0 1 11.5 1.5A3.75 3.75 0 0 1 17.5 18"/><path d="M12 11v8M9 16l3 3 3-3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  chevL: '<path d="m15 6-6 6 6 6"/>',
  chevR: '<path d="m9 6 6 6-6 6"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
};
const icon = (n, s = 20) => `<svg class="ic" width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;

/* ---------- Utilidades de fecha ---------- */
const pad = n => String(n).padStart(2, '0');
const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const today = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const todayStr = () => ymd(today());
const dowIdx = d => (d.getDay() + 6) % 7; // 0 = lunes
const weekStart = d => addDays(new Date(d.getFullYear(), d.getMonth(), d.getDate()), -dowIdx(d));
const daysInMonth = (y, m) => new Date(y, m + 1, 0).getDate();
const daysBetween = (a, b) => Math.round((parse(b) - parse(a)) / 86400000);
const fmtLong = d => `${DOW_FULL[dowIdx(d)]}, ${d.getDate()} de ${MONTHS[d.getMonth()].toLowerCase()}`;
const fmtShort = d => `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3).toLowerCase()}`;
const weekLabel = ws => { const we = addDays(ws, 6); return `${fmtShort(ws)} – ${fmtShort(we)} ${we.getFullYear()}`; };

/* ---------- Utilidades generales ---------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
let saveTimer = null;

function toast(msg, type = '') {
  const t = document.createElement('div');
  t.className = 'toast ' + type;
  t.textContent = msg;
  $('#toast-root').appendChild(t);
  setTimeout(() => t.remove(), 3200);
}

/* SHA-256 en JS puro (igual en cualquier navegador / ordenador) */
function sha256(str) {
  const rr = (v, a) => (v >>> a) | (v << (32 - a));
  const maxWord = 2 ** 32;
  const bytes = new TextEncoder().encode(str);
  const bitLen = bytes.length * 8;
  const H = [], K = [];
  let pc = 0;
  const comp = {};
  for (let c = 2; pc < 64; c++) {
    if (!comp[c]) {
      for (let i = 0; i < 313; i += c) comp[i] = c;
      H[pc] = (Math.pow(c, 0.5) * maxWord) | 0;
      K[pc++] = (Math.pow(c, 1 / 3) * maxWord) | 0;
    }
  }
  let hash = H.slice(0, 8);
  const data = [...bytes, 0x80];
  while (data.length % 64 !== 56) data.push(0);
  const words = [];
  for (let i = 0; i < data.length; i++) words[i >> 2] |= data[i] << ((3 - i) % 4) * 8;
  words.push((bitLen / maxWord) | 0, bitLen | 0);
  for (let j = 0; j < words.length;) {
    const w = words.slice(j, j += 16);
    const old = hash.slice(0);
    hash = hash.slice(0, 8);
    for (let i = 0; i < 64; i++) {
      const w15 = w[i - 15], w2 = w[i - 2];
      const a = hash[0], e = hash[4];
      const t1 = hash[7] + (rr(e, 6) ^ rr(e, 11) ^ rr(e, 25)) + ((e & hash[5]) ^ (~e & hash[6])) + K[i] +
        (w[i] = i < 16 ? w[i] : (w[i - 16] + (rr(w15, 7) ^ rr(w15, 18) ^ (w15 >>> 3)) + w[i - 7] + (rr(w2, 17) ^ rr(w2, 19) ^ (w2 >>> 10))) | 0);
      const t2 = (rr(a, 2) ^ rr(a, 13) ^ rr(a, 22)) + ((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
      hash = [(t1 + t2) | 0].concat(hash);
      hash[4] = (hash[4] + t1) | 0;
    }
    for (let i = 0; i < 8; i++) hash[i] = (hash[i] + old[i]) | 0;
  }
  return hash.slice(0, 8).map(h => (h >>> 0).toString(16).padStart(8, '0')).join('');
}
function hashPassword(pass, salt) {
  let h = salt + ':' + pass;
  for (let i = 0; i < 300; i++) h = sha256(h + salt);
  return h;
}

/* ---------- Almacenamiento ---------- */
const K_USERS = 'lt_users', K_SESSION = 'lt_session';
const kData = id => 'lt_data_' + id;
const getUsers = () => { try { return JSON.parse(localStorage.getItem(K_USERS) || '[]'); } catch { return []; } };
const setUsers = u => { localStorage.setItem(K_USERS, JSON.stringify(u)); markLocalChange(); };

function defaultTemplates() {
  return [
    { id: uid(), emoji: '☀️', name: 'Rutina de Mañana', habits: [
      { emoji: '💧', name: 'Beber agua al despertar', category: 'Mañana' },
      { emoji: '🧘', name: 'Meditar 10 min', category: 'Mañana' },
      { emoji: '🛏️', name: 'Tender la cama', category: 'Mañana' },
      { emoji: '📝', name: 'Planificar el día', category: 'Mañana' }] },
    { id: uid(), emoji: '🌙', name: 'Rutina de Noche', habits: [
      { emoji: '📵', name: 'Sin pantallas 1h antes de dormir', category: 'Noche' },
      { emoji: '📖', name: 'Leer 10 páginas', category: 'Noche' },
      { emoji: '✍️', name: 'Escribir en el diario', category: 'Noche' },
      { emoji: '😴', name: 'Dormir antes de las 11', category: 'Noche' }] },
    { id: uid(), emoji: '🏈', name: 'Plantilla Deportiva', habits: [
      { emoji: '🏋️', name: 'Ir al gimnasio', category: 'Deporte' },
      { emoji: '🏃', name: 'Cardio 20 min', category: 'Deporte' },
      { emoji: '🥗', name: 'Comer saludable', category: 'Salud' },
      { emoji: '💧', name: 'Beber 2 L de agua', category: 'Salud' }] },
    { id: uid(), emoji: '💻', name: 'Rutina de Estudio', habits: [
      { emoji: '💻', name: 'Estudiar Claude Code', category: 'Estudio' },
      { emoji: '📚', name: 'Leer 10 pág', category: 'Estudio' },
      { emoji: '🧠', name: 'Repasar apuntes', category: 'Estudio' }] },
  ];
}
function defaultData(user) {
  return {
    version: APP_VERSION, habits: [], checks: {}, notes: {}, weekNotes: {}, monthNotes: {},
    goals: [], templates: defaultTemplates(),
    settings: { displayName: user.displayName, logo: null, streakThreshold: 100 },
  };
}
function loadData(user) {
  const def = defaultData(user);
  let d = null;
  try { d = JSON.parse(localStorage.getItem(kData(user.id))); } catch { d = null; }
  if (!d) return def;
  const out = Object.assign(def, d);
  out.settings = Object.assign(defaultData(user).settings, d.settings || {});
  return out;
}
function save() {
  try { localStorage.setItem(kData(S.user.id), JSON.stringify(S.data)); markLocalChange(); }
  catch (e) { toast('No se pudo guardar (almacenamiento lleno). Prueba con un logo más pequeño.', 'err'); }
}
function saveSoon() { clearTimeout(saveTimer); saveTimer = setTimeout(save, 350); }

/* ---------- Sincronización ----------
   Dos modos: 'gdrive' (cuenta de Google, PC y móvil) o 'folder' (carpeta local, solo escritorio). */
const DESK = window.ltDesktop || null;
const K_SYNC_DIR = 'lt_sync_dir', K_LOCAL_TS = 'lt_local_ts', K_REMOTE_TS = 'lt_remote_ts', K_SYNC_MODE = 'lt_sync_mode';
const SYNC = { status: '', msg: '', last: null, timer: null, busy: false, suggested: null, pending: null };
const syncDir = () => (DESK ? localStorage.getItem(K_SYNC_DIR) : null);
const num = k => +(localStorage.getItem(k) || 0);
function syncMode() {
  if (localStorage.getItem(K_SYNC_MODE) === 'gdrive') return GD.available() ? 'gdrive' : null;
  return syncDir() ? 'folder' : null;
}
const srcCurrent = () => syncMode() === 'gdrive' ? { mode: 'gdrive' } : { mode: 'folder', dir: syncDir() };
async function transportWrite(src, text) { return src.mode === 'gdrive' ? GD.write(text) : DESK.write(src.dir, text); }

function markLocalChange() {
  localStorage.setItem(K_LOCAL_TS, String(Date.now()));
  if (syncMode()) { clearTimeout(SYNC.timer); SYNC.timer = setTimeout(syncPush, 1500); }
}
function snapshot() {
  const users = getUsers(), data = {};
  users.forEach(u => { const raw = localStorage.getItem(kData(u.id)); if (raw) data[u.id] = JSON.parse(raw); });
  return { app: APP_ID, kind: 'sync', version: APP_VERSION, updatedAt: num(K_LOCAL_TS) || Date.now(), users, data };
}
function applySnapshot(s) {
  getUsers().forEach(u => { if (!s.users.some(x => x.id === u.id)) localStorage.removeItem(kData(u.id)); });
  localStorage.setItem(K_USERS, JSON.stringify(s.users));
  for (const [id, d] of Object.entries(s.data || {})) localStorage.setItem(kData(id), JSON.stringify(d));
  localStorage.setItem(K_LOCAL_TS, String(s.updatedAt));
  localStorage.setItem(K_REMOTE_TS, String(s.updatedAt));
}
function reloadAfterPull() {
  if (!S.user) return;
  const u = getUsers().find(x => x.id === S.user.id);
  if (!u) { S.user = null; S.data = null; localStorage.removeItem(K_SESSION); }
  else { S.user = u; S.data = loadData(u); }
}
// src = { mode: 'folder', dir } | { mode: 'gdrive' }
async function readRemote(src) {
  const r = src.mode === 'gdrive' ? await GD.read() : await DESK.read(src.dir);
  if (r.error) throw new Error(r.error);
  if (!r.exists) return null;
  let s;
  try { s = JSON.parse(r.text); } catch { throw new Error('El archivo de sincronización está dañado o incompleto (¿Drive aún lo está descargando?)'); }
  if (s.app !== APP_ID || s.kind !== 'sync') throw new Error('El archivo de sincronización no es de Learning Tracker');
  return s;
}
async function syncPush() {
  if (!syncMode()) return;
  const snap = snapshot();
  try {
    const r = await transportWrite(srcCurrent(), JSON.stringify(snap));
    if (r && r.error) return setSyncStatus('error', r.error);
    localStorage.setItem(K_REMOTE_TS, String(snap.updatedAt));
    setSyncStatus('ok');
  } catch (e) { setSyncStatus(e.needAuth ? 'auth' : 'error', e.message); }
}
async function syncCheck({ initial = false } = {}) {
  if (!syncMode() || SYNC.busy) return;
  if (!initial && $('#modal-root .modal-bg')) return; // no interrumpir mientras editas
  SYNC.busy = true;
  try {
    const remote = await readRemote(srcCurrent());
    const local = num(K_LOCAL_TS), seen = num(K_REMOTE_TS);
    if (!remote) await syncPush();
    else if (remote.updatedAt > seen && !(local > seen && local > remote.updatedAt)) {
      applySnapshot(remote); reloadAfterPull(); setSyncStatus('ok');
      if (!initial) { render(); toast('☁️ Datos actualizados desde Google Drive', 'ok'); }
    } else if (local > seen) await syncPush();
    else setSyncStatus('ok');
  } catch (e) { setSyncStatus(e.needAuth ? 'auth' : 'error', e.message); }
  finally { SYNC.busy = false; }
}
function setSyncStatus(kind, msg = '') {
  const changed = (SYNC.status === 'auth') !== (kind === 'auth');
  SYNC.status = kind; SYNC.msg = msg;
  if (kind === 'ok') SYNC.last = new Date();
  const el = $('#sync-status');
  if (el) el.innerHTML = syncStatusText();
  const n = $('#sync-notice');
  if (n) n.outerHTML = syncNotice() || '<div id="sync-notice"></div>';
  else if (changed && S.user) render();
}
function syncStatusText() {
  if (!syncMode()) return DESK ? '☁️ Sin sincronizar' : '';
  if (SYNC.status === 'auth') return '🔑 Toca para reconectar Google';
  if (SYNC.status === 'error') return '⚠️ Error al sincronizar';
  if (SYNC.last) return `☁️ Sincronizado · ${pad(SYNC.last.getHours())}:${pad(SYNC.last.getMinutes())}`;
  return '☁️ Sincronizando…';
}
// Aviso visible en todas las pantallas cuando hay que reconectar (útil en el móvil, sin barra lateral)
function syncNotice() {
  if (!syncMode() || SYNC.status !== 'auth') return '';
  return `<div class="card sync-notice" id="sync-notice"><span>☁️ Google pide confirmar de nuevo para sincronizar tus datos.</span>
    <button class="btn primary sm" data-act="gd-reconnect">Reconectar</button></div>`;
}
// Conecta un origen (carpeta o Google Drive): si ya hay datos allí, pregunta con cuáles quedarse
async function connectSource(src) {
  let remote;
  try { remote = await readRemote(src); } catch (e) { toast(e.message, 'err'); return; }
  const activate = () => {
    if (src.mode === 'gdrive') { localStorage.setItem(K_SYNC_MODE, 'gdrive'); }
    else { localStorage.setItem(K_SYNC_MODE, 'folder'); localStorage.setItem(K_SYNC_DIR, src.dir); }
  };
  if (!remote) {
    activate(); markLocalChange(); await syncPush(); render();
    toast('Conectado ✅ Tus datos ahora se guardan también en Google Drive', 'ok');
    return;
  }
  if (!getUsers().length) return useRemote(src, remote);
  SYNC.pending = { src, remote, activate };
  const names = remote.users.map(u => u.username).join(', ');
  openModal(`${modalHead('☁️ Encontré datos en Google Drive')}
    <p class="muted">En tu Google Drive ya hay datos de Learning Tracker: ${remote.users.length} cuenta(s) (<b>${esc(names)}</b>), actualizados el ${esc(new Date(remote.updatedAt).toLocaleString('es'))}.</p>
    <p style="margin-top:10px">¿Con cuáles te quedas?</p>
    <div class="form" style="margin-top:14px">
      <button class="btn primary lg choice" data-act="sync-use-remote">⬇️ Usar los datos de Google Drive<small>Reemplaza lo que hay en este dispositivo</small></button>
      <button class="btn lg choice" data-act="sync-use-local">⬆️ Subir los datos de este dispositivo<small>Reemplaza lo que hay en Google Drive</small></button></div>
    <div class="modal-f"><button class="btn" data-act="modal-close">Cancelar</button></div>`);
}
function useRemote(src, remote) {
  if (src.mode === 'gdrive') localStorage.setItem(K_SYNC_MODE, 'gdrive');
  else { localStorage.setItem(K_SYNC_MODE, 'folder'); localStorage.setItem(K_SYNC_DIR, src.dir); }
  applySnapshot(remote); reloadAfterPull(); setSyncStatus('ok');
  closeModal(); render();
  toast(S.user ? 'Datos cargados desde Google Drive ✅' : 'Datos cargados ✅ Ahora inicia sesión con tu usuario', 'ok');
}

/* ---------- Versículo del día ---------- */
function verseOfDay() {
  if (typeof VERSES === 'undefined' || !VERSES.length) return null;
  const t = today();
  const doy = Math.round((t - new Date(t.getFullYear(), 0, 1)) / 86400000);
  return VERSES[doy % VERSES.length];
}

/* ---------- Estado ---------- */
const S = {
  user: null, data: null, view: 'dashboard',
  week: weekStart(today()),
  month: { y: today().getFullYear(), m: today().getMonth() },
  calMode: 'grid',
  prog: { period: 'week', week: weekStart(today()), month: { y: today().getFullYear(), m: today().getMonth() } },
  authTab: 'login', noteFilter: '',
};

/* ---------- Lógica de hábitos y estadísticas ---------- */
const habits = () => S.data.habits;
const habitById = id => S.data.habits.find(h => h.id === id);
const isDone = (ds, hid) => !!(S.data.checks[ds] && S.data.checks[ds][hid]);
function toggleCheck(ds, hid) {
  if (ds > todayStr()) { toast('No puedes marcar días futuros 😉'); return; }
  const c = S.data.checks;
  c[ds] = c[ds] || {};
  if (c[ds][hid]) delete c[ds][hid]; else c[ds][hid] = 1;
  if (!Object.keys(c[ds]).length) delete c[ds];
  save();
}
const habitActive = (h, ds) => h.start <= ds || isDone(ds, h.id);
const activeOn = ds => habits().filter(h => habitActive(h, ds));
function dayStat(ds) {
  const hs = activeOn(ds);
  return { done: hs.filter(h => isDone(ds, h.id)).length, total: hs.length };
}
const dayPct = ds => { const s = dayStat(ds); return s.total ? Math.round(s.done / s.total * 100) : null; };
function isStreakDay(ds) {
  const s = dayStat(ds);
  return s.total > 0 && (s.done / s.total * 100) >= (S.data.settings.streakThreshold || 100);
}
function* eachDay(from, to) { for (let d = parse(from); ymd(d) <= to; d = addDays(d, 1)) yield ymd(d); }
function rangeStats(from, to, habitId = null) {
  const t = todayStr(); let done = 0, total = 0, perfect = 0;
  for (const ds of eachDay(from, to < t ? to : t)) {
    if (habitId) {
      const h = habitById(habitId);
      if (h && habitActive(h, ds)) { total++; if (isDone(ds, habitId)) done++; }
    } else {
      const s = dayStat(ds); done += s.done; total += s.total;
      if (s.total && s.done === s.total) perfect++;
    }
  }
  return { done, total, perfect, pct: total ? Math.round(done / total * 100) : null };
}
function earliestDate() {
  let e = todayStr();
  habits().forEach(h => { if (h.start < e) e = h.start; });
  Object.keys(S.data.checks).forEach(k => { if (k < e) e = k; });
  return e;
}
function currentStreak() {
  let d = today();
  if (!isStreakDay(ymd(d))) d = addDays(d, -1);
  let n = 0;
  while (isStreakDay(ymd(d))) { n++; d = addDays(d, -1); }
  return n;
}
function bestStreak(from = earliestDate(), to = todayStr(), test = isStreakDay) {
  let best = 0, cur = 0;
  for (const ds of eachDay(from, to < todayStr() ? to : todayStr())) {
    if (test(ds)) { cur++; best = Math.max(best, cur); } else cur = 0;
  }
  return best;
}
function habitStreak(h) {
  let d = today();
  if (!isDone(ymd(d), h.id)) d = addDays(d, -1);
  let n = 0;
  while (isDone(ymd(d), h.id)) { n++; d = addDays(d, -1); }
  return n;
}
const habitBest = h => bestStreak(h.start < earliestDate() ? h.start : earliestDate(), todayStr(), ds => isDone(ds, h.id));
const getNote = (ds, key) => (S.data.notes[ds] && S.data.notes[ds][key]) || '';
function setNote(ds, key, text) {
  const n = S.data.notes;
  n[ds] = n[ds] || {};
  if (text.trim()) n[ds][key] = text; else delete n[ds][key];
  if (!Object.keys(n[ds]).length) delete n[ds];
  saveSoon();
}
const hasAnyNote = ds => !!(S.data.notes[ds] && Object.keys(S.data.notes[ds]).length);
const monthKey = (y, m) => `${y}-${pad(m + 1)}`;
const monthRange = (y, m) => [ymd(new Date(y, m, 1)), ymd(new Date(y, m, daysInMonth(y, m)))];

/* ---------- Charts (SVG) ---------- */
function barChart(items, { height = 220, showVals = true } = {}) {
  const W = 720, H = height, L = 36, R = 8, T = 18, B = 26;
  const pw = W - L - R, ph = H - T - B, n = items.length || 1;
  const step = pw / n, bw = Math.min(step * 0.62, 42);
  const every = n > 16 ? Math.ceil(n / 12) : 1;
  const gid = 'g' + uid();
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c084fc"/><stop offset="1" stop-color="#7e22ce"/></linearGradient></defs>`;
  [0, 25, 50, 75, 100].forEach(v => {
    const y = T + ph - ph * v / 100;
    s += `<line class="grid" x1="${L}" x2="${W - R}" y1="${y}" y2="${y}"/><text x="${L - 6}" y="${y + 4}" text-anchor="end">${v}%</text>`;
  });
  items.forEach((it, i) => {
    const x = L + step * i + (step - bw) / 2, cx = L + step * i + step / 2;
    if (it.value == null) {
      s += `<rect x="${x}" y="${T + ph - 3}" width="${bw}" height="3" rx="1.5" fill="rgba(168,85,247,.18)"/>`;
    } else {
      const h = Math.max(ph * it.value / 100, 3);
      s += `<rect x="${x}" y="${T + ph - h}" width="${bw}" height="${h}" rx="${Math.min(6, bw / 3)}" fill="url(#${gid})"><title>${esc(it.title || it.label)}: ${it.value}%</title></rect>`;
      if (showVals && n <= 14) s += `<text class="val" x="${cx}" y="${T + ph - h - 5}" text-anchor="middle">${it.value}%</text>`;
    }
    if (i % every === 0 || i === n - 1) s += `<text x="${cx}" y="${H - 8}" text-anchor="middle">${esc(it.label)}</text>`;
  });
  return s + '</svg>';
}
function lineChart(items, { height = 220 } = {}) {
  const W = 720, H = height, L = 36, R = 12, T = 16, B = 26;
  const pw = W - L - R, ph = H - T - B, n = items.length;
  const gid = 'a' + uid();
  const X = i => L + (n > 1 ? pw * i / (n - 1) : pw / 2);
  const Y = v => T + ph - ph * v / 100;
  let s = `<svg class="chart" viewBox="0 0 ${W} ${H}" role="img"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a855f7" stop-opacity=".45"/><stop offset="1" stop-color="#a855f7" stop-opacity="0"/></linearGradient></defs>`;
  [0, 25, 50, 75, 100].forEach(v => s += `<line class="grid" x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}"/><text x="${L - 6}" y="${Y(v) + 4}" text-anchor="end">${v}%</text>`);
  const pts = items.map((it, i) => it.value == null ? null : [X(i), Y(it.value), it]).filter(Boolean);
  if (pts.length) {
    const line = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
    s += `<path d="${line} L${pts[pts.length - 1][0].toFixed(1)} ${T + ph} L${pts[0][0].toFixed(1)} ${T + ph} Z" fill="url(#${gid})"/>`;
    s += `<path d="${line}" fill="none" stroke="#c084fc" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
    pts.forEach(p => s += `<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#1a0c2c" stroke="#e9d5ff" stroke-width="2"><title>${esc(p[2].title || p[2].label)}: ${p[2].value}%</title></circle>`);
  }
  const every = n > 16 ? Math.ceil(n / 12) : 1;
  items.forEach((it, i) => { if (i % every === 0 || i === n - 1) s += `<text x="${X(i)}" y="${H - 8}" text-anchor="middle">${esc(it.label)}</text>`; });
  return s + '</svg>';
}
function ring(pct, size = 190) {
  const r = size / 2 - 14, c = 2 * Math.PI * r, v = pct ?? 0;
  const gid = 'r' + uid();
  return `<div class="ring" style="width:${size}px;height:${size}px">
    <svg width="${size}" height="${size}"><defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d946ef"/><stop offset="1" stop-color="#7e22ce"/></linearGradient></defs>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="rgba(168,85,247,.15)" stroke-width="12"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="url(#${gid})" stroke-width="12" stroke-linecap="round"
        stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - v / 100)}" style="filter:drop-shadow(0 0 6px rgba(192,132,252,.6))"/></svg>
    <div class="ring-txt"><div class="big">${pct == null ? '—' : pct + '%'}</div><div class="lbl">Completado</div></div></div>`;
}

/* ---------- Render principal ---------- */
function render() {
  const app = $('#app');
  if (!S.user) { app.innerHTML = renderAuth(); return; }
  const views = {
    dashboard: renderDashboard, calendar: renderCalendar, progress: renderProgress,
    goals: renderGoals, templates: renderTemplates, notes: renderNotes, settings: renderSettings,
  };
  const scroll = window.scrollY;
  app.innerHTML = `<div class="shell">${renderSidebar()}<main class="main"><div class="view">${syncNotice()}${(views[S.view] || renderDashboard)()}</div></main></div>`;
  window.scrollTo(0, scroll);
}
function rerender() { render(); }

function renderSidebar() {
  const items = [
    ['dashboard', 'home', 'Dashboard', 'Inicio'], ['calendar', 'calendar', 'Calendario de Hábitos', 'Calendario'],
    ['progress', 'bolt', 'Progreso y Rachas', 'Progreso'], ['goals', 'target', 'Mis Metas', 'Metas'],
    ['templates', 'layers', 'Mis Plantillas', 'Plantillas'], ['notes', 'note', 'Notas y Reflexiones', 'Notas'], ['settings', 'gear', 'Ajustes', 'Ajustes'],
  ];
  const name = S.data.settings.displayName || S.user.username;
  return `<aside class="sidebar">
    <div class="logo-wrap"><img src="${esc(S.data.settings.logo || DEFAULT_LOGO)}" alt="Logo"><div class="app-name">Learning Tracker</div></div>
    <nav class="nav">${items.map(([v, ic, t, sh]) => `<button class="nav-item ${S.view === v ? 'active' : ''}" data-act="go" data-v="${v}">${icon(ic)}<span class="lbl">${t}</span><span class="lbl-s">${sh}</span></button>`).join('')}</nav>
    <div class="side-bottom">
      <button class="user-chip" data-act="go" data-v="settings"><div class="avatar">${esc(name.trim()[0] || '?').toUpperCase()}</div>
        <div><div class="u-name">${esc(name)}</div><div class="u-sub">Sesión iniciada · @${esc(S.user.username)}</div></div></button>
      ${DESK || syncMode() ? `<button class="sync-line" id="sync-status" data-act="${SYNC.status === 'auth' ? 'gd-reconnect' : 'go'}" data-v="settings" title="Sincronización con Google Drive">${syncStatusText()}</button>` : ''}
      <button class="nav-item" data-act="logout">${icon('logout')}Cerrar sesión</button>
    </div></aside>`;
}

function banner() {
  const name = (S.data.settings.displayName || S.user.username).split(' ')[0];
  return `<section class="banner">
    <svg class="waves" viewBox="0 0 1000 220" preserveAspectRatio="none">
      <defs><linearGradient id="bw1" x1="0" x2="1"><stop offset="0" stop-color="#7e22ce" stop-opacity=".0"/><stop offset=".5" stop-color="#9333ea" stop-opacity=".75"/><stop offset="1" stop-color="#c026d3" stop-opacity=".55"/></linearGradient>
      <linearGradient id="bw2" x1="0" x2="1"><stop offset="0" stop-color="#a855f7" stop-opacity=".0"/><stop offset="1" stop-color="#a855f7" stop-opacity=".6"/></linearGradient></defs>
      <path d="M250 0 C420 0 560 60 600 0 Z" fill="url(#bw1)" opacity=".8"/>
      <path d="M560 220 C640 150 700 120 820 110 C920 100 960 40 1000 0 L1000 220 Z" fill="url(#bw1)"/>
      <path d="M700 0 C760 40 860 50 1000 30 L1000 0 Z" fill="url(#bw2)" opacity=".7"/>
    </svg>
    <div class="banner-text"><h1>¡Hola, ${esc(name)}! 👋</h1><p>Aquí tienes tu tracker de hoy · ${fmtLong(today())}</p></div>
    <div class="banner-actions">
      <button class="btn" data-act="go" data-v="settings">${icon('user')} Mi Cuenta</button>
      <button class="icon-btn" data-act="export" title="Descargar respaldo de mis datos">${icon('cloud', 26)}</button>
    </div></section>`;
}

function emptyHabits() {
  return `<div class="empty-state"><div class="big-e">🌱</div><div>Aún no tienes hábitos. Crea el primero o usa una plantilla.</div>
    <div class="toolbar"><button class="btn primary" data-act="habit-new">${icon('plus')} Añadir hábito</button><button class="btn" data-act="go" data-v="templates">${icon('layers')} Ver plantillas</button></div></div>`;
}

/* ---------- Dashboard ---------- */
function renderDashboard() {
  const ws = S.week, t = todayStr();
  const days = [...Array(7)].map((_, i) => addDays(ws, i));
  const we = ymd(days[6]);
  const wk = rangeStats(ymd(ws), we);
  const [mf, mt] = monthRange(today().getFullYear(), today().getMonth());
  const mo = rangeStats(mf, mt);
  const tp = dayPct(t);
  const streak = currentStreak();
  const isThisWeek = ymd(ws) === ymd(weekStart(today()));

  let table = emptyHabits();
  if (habits().length) {
    table = `<table class="week-table"><thead><tr><th></th>${days.map((d, i) => {
      const ds = ymd(d);
      return `<th class="day-h ${ds === t ? 'today' : ''}" data-act="day" data-d="${ds}" title="Abrir ${fmtLong(d)} (notas)">${DOW[i]}<span class="d-num">${d.getDate()}</span></th>`;
    }).join('')}<th class="small">Semana</th></tr></thead><tbody>
    ${habits().map(h => {
      const hs = rangeStats(ymd(ws), we, h.id);
      return `<tr><td class="h-name"><div class="h-cell"><span class="emoji">${esc(h.emoji)}</span><span class="nm" title="${esc(h.name)}">${esc(h.name)}</span>
        ${h.category ? `<span class="chip">${esc(h.category)}</span>` : ''}<button class="edit-h" data-act="habit-edit" data-id="${h.id}" title="Editar hábito">${icon('edit', 15)}</button></div></td>
        ${days.map(d => {
          const ds = ymd(d);
          const cls = ['chk', isDone(ds, h.id) ? 'on' : '', ds > t ? 'future' : '', ds < h.start && !isDone(ds, h.id) ? 'pre' : '', ds === t ? 'today-c' : ''].join(' ');
          return `<td><button class="${cls}" data-act="check" data-d="${ds}" data-id="${h.id}" title="${esc(h.name)} · ${fmtLong(d)}">${getNote(ds, h.id) ? '<span class="ndot"></span>' : ''}</button></td>`;
        }).join('')}<td class="h-pct">${hs.pct == null ? '—' : hs.pct + '%'}</td></tr>`;
    }).join('')}</tbody></table>
    <div class="hint">💡 Toca la letra del día (L, M, M…) para escribir notas de ese día o explicar por qué no cumpliste un hábito. El punto amarillo indica que hay nota.</div>`;
  }

  const wkKey = ymd(ws);
  const tpls = S.data.templates.slice(0, 3);
  const v = verseOfDay();
  return `${banner()}
  ${v ? `<section class="card verse-card"><div class="verse-label">📖 Versículo del día</div>
    <blockquote class="verse-text">“${esc(v.t)}”</blockquote>
    <div class="verse-ref">— ${esc(v.r)} <span class="muted small">· Reina-Valera 1909</span></div></section>` : ''}
  <div class="grid-dash">
    <section>
      <div class="section-title">Mis Hábitos de la Semana<span class="spacer"></span>
        <div class="nav-period"><button class="icon-btn" data-act="week-prev">${icon('chevL')}</button>
          <span class="label">${weekLabel(ws)}</span><button class="icon-btn" data-act="week-next">${icon('chevR')}</button>
          ${isThisWeek ? '' : `<button class="btn sm" data-act="week-today">Hoy</button>`}</div></div>
      <div class="card">${table}</div>
    </section>
    <section>
      <div class="section-title">Estadísticas y Progreso</div>
      <div class="stats-col">
        <div class="card ring-card">${ring(tp)}<div class="cap">Completado Hoy</div><div class="muted small">${dayStat(t).done} de ${dayStat(t).total} hábitos</div></div>
        <div class="card streak-card"><div class="flame">🔥</div><div><div class="lbl">Racha actual:</div><div class="val">${streak} ${streak === 1 ? 'día' : 'días'} 🔥</div>
          <div class="muted small">Mejor racha: ${bestStreak()} días</div></div></div>
        <div class="mini-stats">
          <div class="mini"><div class="v">${wk.pct == null ? '—' : wk.pct + '%'}</div><div class="l">Cumplimiento semanal</div></div>
          <div class="mini"><div class="v">${mo.pct == null ? '—' : mo.pct + '%'}</div><div class="l">Cumplimiento de ${MONTHS[today().getMonth()].toLowerCase()}</div></div>
        </div>
      </div>
    </section>
  </div>
  <section class="card">
    <h3>📝 Reflexión de la semana <span class="muted small">(${weekLabel(ws)})</span></h3>
    <textarea class="textarea" data-input="week-note" data-k="${wkKey}" placeholder="¿Cómo te fue esta semana? ¿Qué hábito te costó y por qué? ¿Qué vas a mejorar?">${esc(S.data.weekNotes[wkKey] || '')}</textarea>
  </section>
  <section class="card">
    <div class="section-title" style="margin-bottom:16px">Plantillas y Acciones</div>
    <div class="actions-row">
      <button class="btn" data-act="habit-new">${icon('plus')} Añadir nuevo hábito</button>
      ${tpls.map(tp => `<button class="btn" data-act="tpl-apply" data-id="${tp.id}">${esc(tp.emoji)} ${esc(tp.name)}</button>`).join('')}
    </div>
  </section>`;
}

/* ---------- Calendario ---------- */
function renderCalendar() {
  const { y, m } = S.month, t = todayStr();
  const [mf, mt] = monthRange(y, m);
  const ms = rangeStats(mf, mt);
  const n = daysInMonth(y, m);
  const first = new Date(y, m, 1);
  const isNow = y === today().getFullYear() && m === today().getMonth();

  let body;
  if (!habits().length) body = `<div class="card">${emptyHabits()}</div>`;
  else if (S.calMode === 'grid') {
    let cells = DOW.map((d, i) => `<div class="cal-dow">${DOW_FULL[i].slice(0, 3)}</div>`).join('');
    for (let i = 0; i < dowIdx(first); i++) cells += '<div class="cal-day empty"></div>';
    for (let dnum = 1; dnum <= n; dnum++) {
      const d = new Date(y, m, dnum), ds = ymd(d), st = dayStat(ds), p = st.total ? st.done / st.total : 0;
      const doneEm = activeOn(ds).filter(h => isDone(ds, h.id)).map(h => esc(h.emoji)).join('');
      const bg = ds <= t && st.total ? `background:linear-gradient(160deg, rgba(147,51,234,${(0.08 + p * 0.5).toFixed(2)}), rgba(30,15,50,.55))` : '';
      cells += `<button class="cal-day ${ds === t ? 'today' : ''} ${ds > t ? 'future' : ''}" style="${bg}" data-act="day" data-d="${ds}">
        <div class="num">${dnum}<span class="frac">${ds <= t && st.total ? `${st.done}/${st.total}` : ''} ${hasAnyNote(ds) ? '<span class="ndot"></span>' : ''}</span></div>
        <div class="ems">${doneEm}</div>${ds <= t && st.total && st.done === st.total ? '<span class="perfect">⭐</span>' : ''}
        <div class="bar"><i style="width:${ds <= t ? Math.round(p * 100) : 0}%"></i></div></button>`;
    }
    body = `<div class="card"><div class="cal-grid">${cells}</div>
      <div class="legend" style="margin-top:14px"><span><span class="sw" style="background:rgba(147,51,234,.15)"></span>Poco</span><span><span class="sw" style="background:rgba(147,51,234,.58)"></span>Todo</span><span>⭐ Día perfecto</span><span><span class="ndot" style="width:9px;height:9px;border-radius:50%;background:var(--warn);display:inline-block;margin-right:5px"></span>Tiene notas</span><span>Toca un día para marcar hábitos y escribir notas</span></div></div>`;
  } else {
    const dates = [...Array(n)].map((_, i) => new Date(y, m, i + 1));
    body = `<div class="card"><div class="month-table-wrap"><table class="month-table"><thead><tr><th></th>
      ${dates.map(d => `<th class="${ymd(d) === t ? 'today' : ''}" data-act="day" data-d="${ymd(d)}" title="${fmtLong(d)}">${DOW[dowIdx(d)]}<br>${d.getDate()}</th>`).join('')}<th>%</th></tr></thead><tbody>
      ${habits().map(h => {
        const hs = rangeStats(mf, mt, h.id);
        return `<tr><td class="h-name">${esc(h.emoji)} ${esc(h.name)}</td>${dates.map(d => {
          const ds = ymd(d);
          return `<td><button class="chk sm ${isDone(ds, h.id) ? 'on' : ''} ${ds > t ? 'future' : ''} ${ds < h.start && !isDone(ds, h.id) ? 'pre' : ''}" data-act="check" data-d="${ds}" data-id="${h.id}" title="${esc(h.name)} · ${fmtLong(d)}">${getNote(ds, h.id) ? '<span class="ndot"></span>' : ''}</button></td>`;
        }).join('')}<td class="muted">${hs.pct == null ? '—' : hs.pct + '%'}</td></tr>`;
      }).join('')}
      <tr class="foot"><td class="h-name muted">Día %</td>${dates.map(d => { const p = ymd(d) <= t ? dayPct(ymd(d)) : null; return `<td>${p == null ? '' : p}</td>`; }).join('')}<td></td></tr>
      </tbody></table></div></div>`;
  }

  const items = [...Array(n)].map((_, i) => { const ds = ymd(new Date(y, m, i + 1)); return { label: String(i + 1), title: fmtLong(parse(ds)), value: ds <= t ? dayPct(ds) : null }; });
  const mk = monthKey(y, m);
  return `<div class="section-title">📅 Calendario de Hábitos<span class="spacer"></span>
    <div class="seg"><button class="${S.calMode === 'grid' ? 'on' : ''}" data-act="cal-mode" data-m="grid">Calendario</button><button class="${S.calMode === 'table' ? 'on' : ''}" data-act="cal-mode" data-m="table">Tabla mensual</button></div>
    <div class="nav-period"><button class="icon-btn" data-act="month-prev">${icon('chevL')}</button><span class="label">${MONTHS[m]} ${y}</span>
    <button class="icon-btn" data-act="month-next">${icon('chevR')}</button>${isNow ? '' : '<button class="btn sm" data-act="month-today">Hoy</button>'}</div></div>
  ${body}
  <div class="grid-4">
    <div class="card kpi"><div class="v">${ms.pct == null ? '—' : ms.pct + '%'}</div><div class="l">Cumplimiento mensual</div><div class="s">${ms.done} de ${ms.total} marcas</div></div>
    <div class="card kpi"><div class="v">${ms.perfect}</div><div class="l">Días perfectos ⭐</div></div>
    <div class="card kpi"><div class="v">${bestStreak(mf, mt)}</div><div class="l">Mejor racha del mes 🔥</div></div>
    <div class="card kpi"><div class="v">${currentStreak()}</div><div class="l">Racha actual</div></div>
  </div>
  <section class="card"><h3>📈 Progreso de ${MONTHS[m].toLowerCase()} ${y} (% completado por día)</h3>${lineChart(items)}</section>
  <section class="card"><h3>📝 Reflexión del mes · ${MONTHS[m]} ${y}</h3>
    <textarea class="textarea" data-input="month-note" data-k="${mk}" placeholder="Al cerrar el mes: ¿qué salió bien? ¿qué hábitos fallaron y por qué? ¿qué cambias para el próximo mes?">${esc(S.data.monthNotes[mk] || '')}</textarea></section>`;
}

/* ---------- Progreso y Rachas ---------- */
function renderProgress() {
  const P = S.prog, t = todayStr();
  let from, to, label, chart, trend;
  if (P.period === 'week') {
    from = ymd(P.week); to = ymd(addDays(P.week, 6)); label = weekLabel(P.week);
    chart = barChart([...Array(7)].map((_, i) => { const d = addDays(P.week, i), ds = ymd(d); return { label: `${DOW[i]} ${d.getDate()}`, title: fmtLong(d), value: ds <= t ? dayPct(ds) : null }; }));
    trend = barChart([...Array(8)].map((_, i) => { const w = addDays(P.week, (i - 7) * 7); const r = rangeStats(ymd(w), ymd(addDays(w, 6))); return { label: fmtShort(w), title: 'Semana del ' + fmtShort(w), value: ymd(w) <= t ? r.pct : null }; }));
  } else {
    const { y, m } = P.month;
    [from, to] = monthRange(y, m); label = `${MONTHS[m]} ${y}`;
    chart = lineChart([...Array(daysInMonth(y, m))].map((_, i) => { const ds = ymd(new Date(y, m, i + 1)); return { label: String(i + 1), title: fmtLong(parse(ds)), value: ds <= t ? dayPct(ds) : null }; }));
    trend = barChart([...Array(6)].map((_, i) => { const d = new Date(y, m - 5 + i, 1); const [a, b] = monthRange(d.getFullYear(), d.getMonth()); return { label: MONTHS[d.getMonth()].slice(0, 3), title: MONTHS[d.getMonth()] + ' ' + d.getFullYear(), value: a <= t ? rangeStats(a, b).pct : null }; }));
  }
  const r = rangeStats(from, to);
  const rows = habits().map(h => ({ h, st: rangeStats(from, to, h.id), cur: habitStreak(h), best: habitBest(h) }));
  return `<div class="section-title">⚡ Progreso y Rachas<span class="spacer"></span>
    <div class="seg"><button class="${P.period === 'week' ? 'on' : ''}" data-act="prog-period" data-p="week">Semanal</button><button class="${P.period === 'month' ? 'on' : ''}" data-act="prog-period" data-p="month">Mensual</button></div>
    <div class="nav-period"><button class="icon-btn" data-act="prog-prev">${icon('chevL')}</button><span class="label">${label}</span><button class="icon-btn" data-act="prog-next">${icon('chevR')}</button></div></div>
  <div class="grid-4">
    <div class="card kpi"><div class="v">${r.pct == null ? '—' : r.pct + '%'}</div><div class="l">Cumplimiento ${P.period === 'week' ? 'semanal' : 'mensual'}</div><div class="s">${r.done} de ${r.total} marcas</div></div>
    <div class="card kpi"><div class="v">🔥 ${currentStreak()}</div><div class="l">Racha actual (días)</div><div class="s">Cuenta días con ≥ ${S.data.settings.streakThreshold}% cumplido</div></div>
    <div class="card kpi"><div class="v">🏆 ${bestStreak()}</div><div class="l">Mejor racha histórica</div></div>
    <div class="card kpi"><div class="v">⭐ ${r.perfect}</div><div class="l">Días perfectos en el periodo</div></div>
  </div>
  <div class="grid-2">
    <section class="card"><h3>📊 ${P.period === 'week' ? 'Cumplimiento por día' : 'Evolución diaria del mes'}</h3>${chart}</section>
    <section class="card"><h3>📈 Tendencia ${P.period === 'week' ? 'de las últimas 8 semanas' : 'de los últimos 6 meses'}</h3>${trend}</section>
  </div>
  <section class="card"><h3>Detalle por hábito</h3>
    ${habits().length ? `<table class="htable"><thead><tr><th>Hábito</th><th>Cumplimiento</th><th></th><th>Racha actual</th><th>Mejor racha</th></tr></thead><tbody>
    ${rows.map(({ h, st, cur, best }) => `<tr><td>${esc(h.emoji)} ${esc(h.name)}</td><td class="num">${st.pct == null ? '—' : st.pct + '%'} <span class="muted small">(${st.done}/${st.total})</span></td>
      <td><div class="bar"><i style="width:${st.pct || 0}%"></i></div></td><td class="num">🔥 ${cur}</td><td class="num">🏆 ${best}</td></tr>`).join('')}
    </tbody></table>` : emptyHabits()}</section>`;
}

/* ---------- Metas ---------- */
function goalProgress(g) {
  if (g.achieved) return 100;
  if (g.type === 'habit') {
    const end = g.deadline < todayStr() ? g.deadline : todayStr();
    let c = 0;
    if (g.start <= end) for (const ds of eachDay(g.start, end)) if (isDone(ds, g.habitId)) c++;
    return g.target ? clamp(Math.round(c / g.target * 100), 0, 100) : 0;
  }
  const ms = g.milestones || [];
  return ms.length ? Math.round(ms.filter(x => x.done).length / ms.length * 100) : 0;
}
function goalCount(g) {
  const end = g.deadline < todayStr() ? g.deadline : todayStr();
  let c = 0;
  if (g.start <= end) for (const ds of eachDay(g.start, end)) if (isDone(ds, g.habitId)) c++;
  return c;
}
function renderGoals() {
  const gs = [...S.data.goals].sort((a, b) => (a.achieved - b.achieved) || a.deadline.localeCompare(b.deadline));
  const card = g => {
    const p = goalProgress(g), left = daysBetween(todayStr(), g.deadline);
    let badge;
    if (g.achieved) badge = `<span class="badge ok">✅ Lograda</span>`;
    else if (p >= 100) badge = `<span class="badge ok">🎉 ¡Completada! Márcala como lograda</span>`;
    else if (left < 0) badge = `<span class="badge err">Venció hace ${-left} ${-left === 1 ? 'día' : 'días'}</span>`;
    else if (left === 0) badge = `<span class="badge warn">Vence hoy</span>`;
    else badge = `<span class="badge ${left <= 7 ? 'warn' : ''}">Faltan ${left} ${left === 1 ? 'día' : 'días'}</span>`;
    const h = g.type === 'habit' ? habitById(g.habitId) : null;
    return `<div class="card goal ${g.achieved ? 'done' : ''}">
      <div class="g-head"><div class="g-emoji">${esc(g.emoji)}</div><div style="flex:1;min-width:0"><div class="g-title">${esc(g.title)}</div>${g.desc ? `<div class="g-desc">${esc(g.desc)}</div>` : ''}</div>${badge}</div>
      ${g.type === 'habit' ? `<div class="muted small">Vinculada a: ${h ? esc(h.emoji + ' ' + h.name) : '<i>hábito borrado</i>'} · ${goalCount(g)} de ${g.target} veces</div>` : ''}
      ${g.type !== 'habit' && (g.milestones || []).length ? `<ul class="ms-list">${g.milestones.map(x => `<li class="${x.done ? 'd' : ''}"><button class="chk sm ${x.done ? 'on' : ''}" data-act="ms-toggle" data-g="${g.id}" data-id="${x.id}"></button><span>${esc(x.text)}</span></li>`).join('')}</ul>` : ''}
      <div><div class="g-meta" style="margin-bottom:6px"><span>${p}%</span><span>📅 ${fmtShort(parse(g.start))} → ${fmtShort(parse(g.deadline))} ${parse(g.deadline).getFullYear()}</span></div><div class="bar"><i style="width:${p}%"></i></div></div>
      <div class="g-actions"><button class="btn sm ${g.achieved ? '' : 'primary'}" data-act="goal-achieve" data-id="${g.id}">${g.achieved ? '↩️ Reabrir' : '✅ Marcar como lograda'}</button>
        <button class="btn sm" data-act="goal-edit" data-id="${g.id}">${icon('edit', 15)} Editar</button><button class="btn sm danger" data-act="goal-del" data-id="${g.id}">${icon('trash', 15)}</button></div></div>`;
  };
  return `<div class="section-title">🎯 Mis Metas<span class="spacer"></span><button class="btn primary" data-act="goal-new">${icon('plus')} Nueva meta</button></div>
    ${gs.length ? `<div class="goal-grid">${gs.map(card).join('')}</div>` :
      `<div class="card empty-state"><div class="big-e">🎯</div><div>Crea una meta con fecha límite. Puede ser con pasos que vas marcando, o vinculada a un hábito (ej: “Ir al gym 20 veces antes del 31 de diciembre”).</div><button class="btn primary" data-act="goal-new">${icon('plus')} Crear mi primera meta</button></div>`}`;
}

/* ---------- Plantillas ---------- */
function renderTemplates() {
  return `<div class="section-title">📚 Mis Plantillas<span class="spacer"></span>
    <button class="btn" data-act="tpl-from-current" ${habits().length ? '' : 'disabled'}>💾 Guardar mis hábitos como plantilla</button>
    <button class="btn primary" data-act="tpl-new">${icon('plus')} Nueva plantilla</button></div>
    <p class="muted" style="margin-top:-6px">Una plantilla es un grupo de hábitos que puedes añadir de un clic. Los hábitos que ya tienes no se duplican.</p>
    <div class="tpl-grid">${S.data.templates.map(tp => `<div class="card tpl-card">
      <div class="t-head"><span class="e">${esc(tp.emoji)}</span>${esc(tp.name)}</div>
      <ul>${tp.habits.map(h => `<li>${esc(h.emoji)} ${esc(h.name)}</li>`).join('') || '<li><i>Sin hábitos</i></li>'}</ul>
      <div class="t-actions"><button class="btn sm primary" data-act="tpl-apply" data-id="${tp.id}">${icon('plus', 15)} Añadir a mis hábitos</button>
        <button class="btn sm" data-act="tpl-edit" data-id="${tp.id}">${icon('edit', 15)}</button><button class="btn sm danger" data-act="tpl-del" data-id="${tp.id}">${icon('trash', 15)}</button></div></div>`).join('')}
    </div>`;
}

/* ---------- Notas ---------- */
function collectNotes() {
  const out = [];
  for (const [ds, obj] of Object.entries(S.data.notes)) {
    for (const [k, text] of Object.entries(obj)) {
      const h = k === '_day' ? null : habitById(k);
      out.push({ sort: ds, ds, kind: 'day', text, label: k === '_day' ? '🗒️ Nota del día' : (h ? `${h.emoji} ${h.name}` : 'Hábito borrado'), date: fmtLong(parse(ds)) + ' ' + parse(ds).getFullYear() });
    }
  }
  for (const [k, text] of Object.entries(S.data.weekNotes)) if (text.trim()) out.push({ sort: ymd(addDays(parse(k), 6)), kind: 'week', text, label: '📝 Reflexión semanal', date: weekLabel(parse(k)) });
  for (const [k, text] of Object.entries(S.data.monthNotes)) if (text.trim()) {
    const [y, m] = k.split('-').map(Number);
    out.push({ sort: monthRange(y, m - 1)[1], kind: 'month', text, label: '📅 Reflexión mensual', date: `${MONTHS[m - 1]} ${y}`, y, m: m - 1 });
  }
  return out.sort((a, b) => b.sort.localeCompare(a.sort));
}
function renderNotes() {
  const f = S.noteFilter.toLowerCase();
  const list = collectNotes().filter(n => !f || (n.text + ' ' + n.label).toLowerCase().includes(f));
  return `<div class="section-title">🗒️ Notas y Reflexiones<span class="spacer"></span>
    <input class="input" style="max-width:320px" placeholder="Buscar en mis notas…" data-input="note-filter" value="${esc(S.noteFilter)}"></div>
    <p class="muted" style="margin-top:-6px">Aquí se juntan todas tus notas: las de cada hábito por día, las notas del día y tus reflexiones semanales y mensuales.</p>
    ${list.length ? `<div class="note-list">${list.map(n => `<div class="card note-item" data-act="note-open" data-kind="${n.kind}" data-d="${n.ds || ''}" data-y="${n.y ?? ''}" data-m="${n.m ?? ''}" data-w="${n.kind === 'week' ? ymd(addDays(parse(n.sort), -6)) : ''}">
      <div class="n-head"><span class="badge">${esc(n.label)}</span><span>${esc(n.date)}</span></div><div class="n-body">${esc(n.text)}</div></div>`).join('')}</div>`
      : `<div class="card empty-state"><div class="big-e">✍️</div><div>${f ? 'No hay notas que coincidan.' : 'Todavía no tienes notas. Abre un día desde el Dashboard o el Calendario para escribir una.'}</div></div>`}`;
}

/* ---------- Ajustes ---------- */
function renderSettings() {
  const st = S.data.settings;
  return `<div class="section-title">⚙️ Ajustes y Mi Cuenta</div>
  <div class="grid-2">
    <section class="card"><h3>👤 Perfil</h3><div class="form">
      <div class="field"><label>Usuario (para iniciar sesión)</label><input class="input" value="${esc(S.user.username)}" disabled></div>
      <div class="field"><label>Nombre que se muestra</label><input class="input" id="set-name" value="${esc(st.displayName || '')}" maxlength="40"></div>
      <div class="toolbar"><button class="btn primary" data-act="save-name">Guardar nombre</button><button class="btn" data-act="logout">${icon('logout', 16)} Cerrar sesión</button></div></div></section>
    <section class="card"><h3>🖼️ Logo</h3><div class="row" style="align-items:center">
      <img class="logo-preview" src="${esc(st.logo || DEFAULT_LOGO)}" alt="Logo" style="flex:none">
      <div class="form"><label class="btn" style="cursor:pointer">Cambiar logo<input type="file" accept="image/*" class="hidden" data-input="logo-file"></label>
        <button class="btn ghost" data-act="logo-reset" ${st.logo ? '' : 'disabled'}>Restaurar logo original</button></div></div>
      <p class="muted small" style="margin-top:10px">El logo es solo para tu cuenta.</p></section>
    <section class="card"><h3>🔥 Rachas</h3><div class="form">
      <div class="field"><label>Un día cuenta para la racha si cumples al menos…</label>
        <select class="select" data-input="streak-th">${[100, 90, 80, 75, 70, 60, 50].map(v => `<option value="${v}" ${st.streakThreshold == v ? 'selected' : ''}>${v}% de tus hábitos${v === 100 ? ' (todos)' : ''}</option>`).join('')}</select></div></div></section>
    <section class="card"><h3>🔒 Cambiar contraseña</h3><div class="form">
      <input class="input" type="password" id="pw-old" placeholder="Contraseña actual">
      <div class="row"><input class="input" type="password" id="pw-new" placeholder="Nueva contraseña"><input class="input" type="password" id="pw-new2" placeholder="Repetir nueva"></div>
      <div class="err-msg" id="pw-err"></div><div><button class="btn primary" data-act="change-pw">Cambiar contraseña</button></div></div></section>
  </div>
  <section class="card"><div class="section-title" style="font-size:17px;margin-bottom:8px">✅ Mis hábitos<span class="spacer"></span><button class="btn sm primary" data-act="habit-new">${icon('plus', 15)} Añadir</button></div>
    ${habits().length ? habits().map((h, i) => `<div class="list-row"><span style="font-size:20px">${esc(h.emoji)}</span><div class="grow"><div>${esc(h.name)}</div><div class="muted small">${h.category ? esc(h.category) + ' · ' : ''}desde ${fmtShort(parse(h.start))} ${parse(h.start).getFullYear()}</div></div>
      <button class="icon-btn" data-act="habit-up" data-id="${h.id}" ${i === 0 ? 'disabled' : ''} title="Subir">${icon('up', 18)}</button>
      <button class="icon-btn" data-act="habit-down" data-id="${h.id}" ${i === habits().length - 1 ? 'disabled' : ''} title="Bajar">${icon('down', 18)}</button>
      <button class="icon-btn" data-act="habit-edit" data-id="${h.id}" title="Editar">${icon('edit', 18)}</button>
      <button class="icon-btn" data-act="habit-del" data-id="${h.id}" title="Borrar">${icon('trash', 18)}</button></div>`).join('') : '<p class="muted">No tienes hábitos todavía.</p>'}</section>
  ${renderSyncCard()}
  <div class="grid-2">
    <section class="card"><h3>💾 Respaldo manual</h3>
      <p class="muted small" style="margin-bottom:12px">Tus datos viven en este ordenador. Para llevarlos a otro ordenador: descarga tu respaldo aquí y, en la otra laptop, en la pantalla de inicio pulsa <b>“Importar respaldo”</b>. Hazlo de vez en cuando para no perder nada.</p>
      <div class="toolbar"><button class="btn primary" data-act="export">${icon('cloud', 18)} Descargar respaldo</button>
        <label class="btn" style="cursor:pointer">Restaurar desde respaldo<input type="file" accept=".json,application/json" class="hidden" data-input="import-in-app"></label></div></section>
    <section class="card"><h3>⚠️ Zona peligrosa</h3><p class="muted small" style="margin-bottom:12px">Borra tu cuenta y todos sus datos de este ordenador. No se puede deshacer (descarga un respaldo antes).</p>
      <button class="btn danger" data-act="delete-account">${icon('trash', 18)} Borrar mi cuenta</button></section>
  </div>`;
}

function renderSyncCard() {
  const mode = syncMode();
  const statusLine = () => `<div class="muted small" style="margin:4px 0 12px">${SYNC.status === 'error' ? '⚠️ ' + esc(SYNC.msg) : SYNC.status === 'auth' ? '🔑 Google pide confirmar de nuevo. Toca "Reconectar".' : (SYNC.last ? 'Última sincronización: ' + SYNC.last.toLocaleTimeString('es') : 'Sincronizando…')}</div>`;
  const badge = () => `<span class="badge ${SYNC.status === 'error' ? 'err' : SYNC.status === 'auth' ? 'warn' : 'ok'}">${SYNC.status === 'error' ? 'Error' : SYNC.status === 'auth' ? 'Reconectar' : 'Activa'}</span>`;
  // Modo cuenta de Google (PC y móvil)
  if (mode === 'gdrive') return `<section class="card sync-card"><h3>☁️ Sincronización con Google Drive ${badge()}</h3>
    <div class="muted small">Cuenta: <b style="color:var(--text)">${esc(GD.email() || 'Google')}</b> · copia en la carpeta privada de la app en tu Drive</div>${statusLine()}
    <div class="toolbar">${SYNC.status === 'auth' ? '<button class="btn primary" data-act="gd-reconnect">🔑 Reconectar</button>' : '<button class="btn primary" data-act="sync-now">🔄 Sincronizar ahora</button>'}
      <button class="btn danger" data-act="sync-disconnect">Desconectar</button></div>
    <p class="hint">Cada cambio se sube solo y, al abrir la app en cualquier dispositivo, se descarga lo más reciente. Usa la app en un dispositivo a la vez para evitar que un cambio pise a otro.</p></section>`;
  const gdBlock = GD.available() ? `<p class="muted" style="margin-bottom:12px">Conecta tu cuenta de Google y tus datos se guardarán solos en tu Drive. Al abrir la app en la laptop o en el teléfono, se carga lo más reciente.</p>
    <div class="toolbar"><button class="btn primary" data-act="gd-connect">🔗 Conectar con Google Drive</button></div>`
    : DESK ? `<p class="muted">Esta versión de escritorio no incluye la conexión directa con tu cuenta de Google. Para sincronizar con el móvil usa la versión web
        (<b>leninlp.github.io/learning-tracker</b>), o sincroniza este PC con una carpeta de Google Drive aquí abajo.</p>`
      : `<p class="muted">La conexión con tu cuenta de Google no está disponible ahora mismo. Mientras tanto usa el respaldo manual.</p>`;
  if (mode === 'folder') return `<section class="card sync-card"><h3>☁️ Sincronización con carpeta ${badge()}</h3>
    <div class="muted small">Carpeta: <b style="color:var(--text)">${esc(syncDir())}</b></div>${statusLine()}
    <div class="toolbar"><button class="btn primary" data-act="sync-now">🔄 Sincronizar ahora</button><button class="btn" data-act="sync-choose">📁 Cambiar carpeta</button><button class="btn danger" data-act="sync-disconnect">Desconectar</button></div>
    ${GD.available() ? '<p class="hint">Novedad: puedes pasarte a la sincronización con tu cuenta de Google (funciona también en el teléfono). Desconecta la carpeta y pulsa "Conectar con Google Drive".</p>' : ''}</section>`;
  return `<section class="card sync-card"><h3>☁️ Sincronización con Google Drive</h3>${gdBlock}
    ${DESK ? `<details style="margin-top:14px" ${GD.available() ? '' : 'open'}><summary class="muted small" style="cursor:pointer">Otra opción: sincronizar con una carpeta del ordenador</summary>
      <div class="toolbar" style="margin-top:10px">${SYNC.suggested ? `<button class="btn" data-act="sync-suggest">✨ Usar ${esc(SYNC.suggested)}</button>` : ''}<button class="btn" data-act="sync-choose">📁 Elegir carpeta…</button></div></details>` : ''}</section>`;
}

/* ---------- Auth ---------- */
function renderAuth() {
  const reg = S.authTab === 'register';
  return `<div class="auth"><div class="card auth-card">
    <div class="logo-wrap"><img src="${DEFAULT_LOGO}" alt="Logo"></div>
    <h1>Learning Tracker</h1><div class="sub">Tu tracker de hábitos personal</div>
    <div class="tabs"><button class="${reg ? '' : 'on'}" data-act="auth-tab" data-t="login">Iniciar sesión</button><button class="${reg ? 'on' : ''}" data-act="auth-tab" data-t="register">Crear cuenta</button></div>
    <form class="form" id="auth-form" autocomplete="on">
      <div class="field"><label>Usuario</label><input class="input" name="username" autocomplete="username" required maxlength="30" placeholder="ej: lenin"></div>
      ${reg ? `<div class="field"><label>Tu nombre</label><input class="input" name="displayName" required maxlength="40" placeholder="ej: Lenin"></div>` : ''}
      <div class="field"><label>Contraseña</label><input class="input" type="password" name="password" autocomplete="${reg ? 'new-password' : 'current-password'}" required></div>
      ${reg ? `<div class="field"><label>Repetir contraseña</label><input class="input" type="password" name="password2" autocomplete="new-password" required></div>` : ''}
      <div class="err-msg" id="auth-err"></div>
      <button class="btn primary lg" type="submit">${reg ? 'Crear cuenta' : 'Entrar'}</button>
    </form>
    ${syncMode() ? `<div class="auth-foot">☁️ Sincronizado con Google Drive</div>`
      : GD.available() ? `<div class="auth-foot">¿Ya usas la app en otro dispositivo? <span class="link" data-act="gd-connect">Conectar mi Google Drive</span></div>`
        : DESK ? `<div class="auth-foot">¿Ya usas la app en otra laptop? <span class="link" data-act="${SYNC.suggested ? 'sync-suggest' : 'sync-choose'}">Conectar mi carpeta de Drive</span></div>` : ''}
    <div class="auth-foot">¿Vienes de otro dispositivo? <label class="link">Importar respaldo<input type="file" accept=".json,application/json" class="hidden" data-input="import-login"></label></div>
    <div class="auth-foot">Cada persona tiene su cuenta y sus datos separados. Todo se guarda solo en este dispositivo.</div>
  </div></div>`;
}
function handleAuth(form) {
  const f = Object.fromEntries(new FormData(form));
  const err = m => { $('#auth-err').textContent = m; };
  const username = (f.username || '').trim().toLowerCase();
  if (!/^[a-z0-9._-]{3,30}$/.test(username)) return err('El usuario debe tener 3–30 caracteres: letras, números, punto, guion.');
  const users = getUsers();
  if (S.authTab === 'register') {
    if (users.some(u => u.username === username)) return err('Ese usuario ya existe en este ordenador.');
    if ((f.password || '').length < 4) return err('La contraseña debe tener al menos 4 caracteres.');
    if (f.password !== f.password2) return err('Las contraseñas no coinciden.');
    const salt = uid() + uid();
    const user = { id: uid(), username, displayName: f.displayName.trim() || username, salt, hash: hashPassword(f.password, salt), createdAt: todayStr() };
    users.push(user); setUsers(users);
    login(user);
    toast(`¡Bienvenido, ${user.displayName}! Crea tu primer hábito 🚀`, 'ok');
  } else {
    const user = users.find(u => u.username === username);
    if (!user || hashPassword(f.password, user.salt) !== user.hash) return err('Usuario o contraseña incorrectos.');
    login(user);
  }
}
function login(user) {
  S.user = user; S.data = loadData(user); S.view = 'dashboard';
  S.week = weekStart(today());
  localStorage.setItem(K_SESSION, user.id);
  save(); render();
}
function logout() {
  save();
  localStorage.removeItem(K_SESSION);
  S.user = null; S.data = null; S.authTab = 'login';
  render();
}

/* ---------- Modales ---------- */
function openModal(html, { wide = false, onClose } = {}) {
  const root = $('#modal-root');
  root.innerHTML = `<div class="modal-bg"><div class="modal ${wide ? 'wide' : ''}">${html}</div></div>`;
  const bg = root.firstElementChild;
  bg._onClose = onClose;
  bg.addEventListener('mousedown', e => { if (e.target === bg) closeModal(); });
  const first = root.querySelector('input:not([type=file]):not([type=date]), textarea');
  if (first) setTimeout(() => first.focus(), 30);
  return root.querySelector('.modal');
}
function closeModal() {
  const bg = $('#modal-root .modal-bg');
  if (!bg) return;
  const cb = bg._onClose;
  $('#modal-root').innerHTML = '';
  if (cb) cb();
}
const modalHead = title => `<div class="modal-h"><h2>${title}</h2><button class="icon-btn" data-act="modal-close">${icon('x')}</button></div>`;
function emojiPicker(cur) {
  return `<div class="emoji-pick"><div class="emoji-top"><div class="emoji-cur" id="emoji-cur">${esc(cur)}</div>
    <input class="input" id="emoji-in" value="${esc(cur)}" maxlength="8" placeholder="Pega cualquier emoji" style="max-width:200px"><span class="muted small">o elige uno:</span></div>
    <div class="emoji-grid">${EMOJIS.map(e => `<button type="button" class="${e === cur ? 'on' : ''}" data-act="emoji" data-e="${e}">${e}</button>`).join('')}</div></div>`;
}
const pickedEmoji = (fallback = '⭐') => ($('#emoji-in').value.trim() || fallback);

/* Hábito */
function habitModal(id) {
  const h = id ? habitById(id) : { emoji: '⭐', name: '', category: '', start: ymd(weekStart(today())) };
  const cats = [...new Set(habits().map(x => x.category).filter(Boolean))];
  openModal(`${modalHead(id ? 'Editar hábito' : 'Nuevo hábito')}
    <form class="form" id="habit-form">
      <div class="field"><label>Icono / emoji</label>${emojiPicker(h.emoji)}</div>
      <div class="field"><label>Nombre del hábito</label><input class="input" name="name" value="${esc(h.name)}" maxlength="60" required placeholder="ej: Leer 10 páginas"></div>
      <div class="row"><div class="field"><label>Categoría (opcional)</label><input class="input" name="category" list="cat-list" value="${esc(h.category)}" maxlength="24" placeholder="ej: Salud, Estudio">
        <datalist id="cat-list">${cats.map(c => `<option value="${esc(c)}">`).join('')}</datalist></div>
        <div class="field"><label>Empieza a contar desde</label><input class="input" type="date" name="start" value="${h.start}" required></div></div>
      <div class="modal-f">${id ? `<button type="button" class="btn danger left" data-act="habit-del" data-id="${id}">${icon('trash', 16)} Borrar</button>` : ''}
        <button type="button" class="btn" data-act="modal-close">Cancelar</button><button class="btn primary" type="submit">${id ? 'Guardar cambios' : 'Crear hábito'}</button></div>
    </form>`);
  $('#habit-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const name = f.name.trim();
    if (!name) return;
    if (id) Object.assign(h, { name, emoji: pickedEmoji(), category: f.category.trim(), start: f.start || h.start });
    else S.data.habits.push({ id: uid(), name, emoji: pickedEmoji(), category: f.category.trim(), start: f.start || todayStr(), createdAt: todayStr() });
    save(); closeModal(); render();
    toast(id ? 'Hábito actualizado' : 'Hábito creado ✅', 'ok');
  });
}
function deleteHabit(id) {
  const h = habitById(id);
  if (!h || !confirm(`¿Borrar "${h.name}"?\nSe borrará también todo su historial y sus notas.`)) return;
  S.data.habits = S.data.habits.filter(x => x.id !== id);
  for (const ds of Object.keys(S.data.checks)) { delete S.data.checks[ds][id]; if (!Object.keys(S.data.checks[ds]).length) delete S.data.checks[ds]; }
  for (const ds of Object.keys(S.data.notes)) { delete S.data.notes[ds][id]; if (!Object.keys(S.data.notes[ds]).length) delete S.data.notes[ds]; }
  save(); closeModal(); render(); toast('Hábito borrado');
}
function moveHabit(id, dir) {
  const a = S.data.habits, i = a.findIndex(h => h.id === id), j = i + dir;
  if (i < 0 || j < 0 || j >= a.length) return;
  [a[i], a[j]] = [a[j], a[i]]; save(); render();
}

/* Día (marcar + notas) */
function dayModal(ds) {
  const d = parse(ds), future = ds > todayStr();
  const list = habits();
  const body = () => list.map(h => `<div class="day-habit"><div class="dh-top">
      <button class="chk ${isDone(ds, h.id) ? 'on' : ''} ${future ? 'future' : ''}" data-act="day-check" data-d="${ds}" data-id="${h.id}"></button>
      <span style="font-size:20px">${esc(h.emoji)}</span><span>${esc(h.name)}</span></div>
      <textarea class="textarea" data-input="habit-note" data-d="${ds}" data-k="${h.id}" placeholder="Nota: ¿cómo te fue? Si no lo cumpliste, ¿por qué?">${esc(getNote(ds, h.id))}</textarea></div>`).join('');
  const st = dayStat(ds);
  openModal(`${modalHead(`${fmtLong(d)} de ${d.getFullYear()}`)}
    <div class="muted" id="day-sum" style="margin-top:-10px;margin-bottom:6px">${future ? 'Día futuro: puedes dejar notas, pero no marcar hábitos.' : `${st.done} de ${st.total} hábitos completados`}</div>
    ${list.length ? body() : '<p class="muted">No tienes hábitos todavía.</p>'}
    <div class="field" style="margin-top:14px"><label>🗒️ Nota general del día</label>
      <textarea class="textarea" data-input="habit-note" data-d="${ds}" data-k="_day" placeholder="¿Qué pasó hoy? Cualquier cosa que quieras recordar.">${esc(getNote(ds, '_day'))}</textarea></div>
    <div class="modal-f"><button class="btn primary" data-act="modal-close">Listo</button></div>`, { wide: true, onClose: () => { save(); render(); } });
}

/* Meta */
function goalModal(id) {
  const g = id ? S.data.goals.find(x => x.id === id) : { emoji: '🎯', title: '', desc: '', start: todayStr(), deadline: ymd(addDays(today(), 30)), type: 'manual', habitId: habits()[0]?.id || '', target: 20, milestones: [] };
  openModal(`${modalHead(id ? 'Editar meta' : 'Nueva meta')}
    <form class="form" id="goal-form">
      <div class="field"><label>Icono</label>${emojiPicker(g.emoji)}</div>
      <div class="field"><label>¿Qué quieres lograr?</label><input class="input" name="title" value="${esc(g.title)}" required maxlength="80" placeholder="ej: Terminar el curso de Claude Code"></div>
      <div class="field"><label>Descripción / por qué es importante (opcional)</label><textarea class="textarea" name="desc" style="min-height:60px">${esc(g.desc)}</textarea></div>
      <div class="row"><div class="field"><label>Fecha de inicio</label><input class="input" type="date" name="start" value="${g.start}" required></div>
        <div class="field"><label>Fecha límite</label><input class="input" type="date" name="deadline" value="${g.deadline}" required></div></div>
      <div class="field"><label>¿Cómo se mide?</label><div class="radio-row">
        <label><input type="radio" name="type" value="manual" ${g.type !== 'habit' ? 'checked' : ''}> Pasos que voy marcando</label>
        <label><input type="radio" name="type" value="habit" ${g.type === 'habit' ? 'checked' : ''} ${habits().length ? '' : 'disabled'}> Contar un hábito</label></div></div>
      <div class="field" id="g-manual"><label>Pasos / hitos (uno por línea)</label><textarea class="textarea" name="milestones" placeholder="Módulo 1&#10;Módulo 2&#10;Proyecto final">${esc((g.milestones || []).map(m => m.text).join('\n'))}</textarea></div>
      <div class="row" id="g-habit"><div class="field"><label>Hábito</label><select class="select" name="habitId">${habits().map(h => `<option value="${h.id}" ${h.id === g.habitId ? 'selected' : ''}>${esc(h.emoji + ' ' + h.name)}</option>`).join('')}</select></div>
        <div class="field"><label>¿Cuántas veces?</label><input class="input" type="number" name="target" min="1" max="1000" value="${g.target || 20}"></div></div>
      <div class="err-msg" id="goal-err"></div>
      <div class="modal-f"><button type="button" class="btn" data-act="modal-close">Cancelar</button><button class="btn primary" type="submit">${id ? 'Guardar' : 'Crear meta'}</button></div>
    </form>`);
  const form = $('#goal-form');
  const sync = () => { const t = form.type.value; $('#g-manual').classList.toggle('hidden', t === 'habit'); $('#g-habit').classList.toggle('hidden', t !== 'habit'); };
  form.addEventListener('change', sync); sync();
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(form));
    if (f.deadline < f.start) { $('#goal-err').textContent = 'La fecha límite no puede ser antes del inicio.'; return; }
    const old = g.milestones || [];
    const milestones = (f.milestones || '').split('\n').map(s => s.trim()).filter(Boolean)
      .map(text => { const prev = old.find(m => m.text === text); return { id: prev?.id || uid(), text, done: prev?.done || false }; });
    const data = { emoji: pickedEmoji('🎯'), title: f.title.trim(), desc: f.desc.trim(), start: f.start, deadline: f.deadline, type: f.type, habitId: f.habitId || '', target: Math.max(1, parseInt(f.target) || 1), milestones };
    if (id) Object.assign(g, data); else S.data.goals.push({ id: uid(), achieved: false, ...data });
    save(); closeModal(); render(); toast(id ? 'Meta actualizada' : 'Meta creada 🎯', 'ok');
  });
}

/* Plantilla */
const EMOJI_RE = /^(\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}|\p{Emoji_Modifier})*)\s*(.*)$/u;
function tplModal(id, preset) {
  const tp = id ? S.data.templates.find(x => x.id === id) : (preset || { emoji: '📋', name: '', habits: [] });
  openModal(`${modalHead(id ? 'Editar plantilla' : 'Nueva plantilla')}
    <form class="form" id="tpl-form">
      <div class="field"><label>Icono</label>${emojiPicker(tp.emoji)}</div>
      <div class="field"><label>Nombre</label><input class="input" name="name" value="${esc(tp.name)}" required maxlength="40" placeholder="ej: Rutina de Domingo"></div>
      <div class="field"><label>Hábitos (uno por línea, empieza con un emoji si quieres)</label>
        <textarea class="textarea" name="habits" style="min-height:150px" placeholder="🏃 Correr 20 min&#10;📖 Leer 10 páginas">${esc(tp.habits.map(h => `${h.emoji} ${h.name}`).join('\n'))}</textarea></div>
      <div class="modal-f"><button type="button" class="btn" data-act="modal-close">Cancelar</button><button class="btn primary" type="submit">Guardar plantilla</button></div>
    </form>`);
  $('#tpl-form').addEventListener('submit', e => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.target));
    const prevCats = Object.fromEntries((tp.habits || []).map(h => [h.name, h.category]));
    const hs = f.habits.split('\n').map(s => s.trim()).filter(Boolean).map(line => {
      const m = line.match(EMOJI_RE);
      const emoji = m ? m[1] : '⭐', name = (m ? m[2] : line).trim() || line;
      return { emoji, name, category: prevCats[name] || '' };
    });
    const data = { emoji: pickedEmoji('📋'), name: f.name.trim(), habits: hs };
    if (id) Object.assign(tp, data); else S.data.templates.push({ id: uid(), ...data });
    save(); closeModal(); render(); toast('Plantilla guardada', 'ok');
  });
}
function applyTemplate(id) {
  const tp = S.data.templates.find(x => x.id === id);
  if (!tp) return;
  const have = new Set(habits().map(h => h.name.toLowerCase()));
  let n = 0;
  tp.habits.forEach(h => {
    if (have.has(h.name.toLowerCase())) return;
    S.data.habits.push({ id: uid(), name: h.name, emoji: h.emoji, category: h.category || '', start: ymd(weekStart(today())), createdAt: todayStr() });
    n++;
  });
  save(); render();
  toast(n ? `Se añadieron ${n} hábitos de “${tp.name}” ✅` : 'Ya tenías todos los hábitos de esta plantilla', n ? 'ok' : '');
}

/* ---------- Respaldo ---------- */
function exportBackup() {
  save();
  const payload = { app: APP_ID, version: APP_VERSION, exportedAt: new Date().toISOString(), user: S.user, data: S.data };
  const blob = new Blob([JSON.stringify(payload, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `learning-tracker-${S.user.username}-${todayStr()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  toast('Respaldo descargado ☁️ (búscalo en tu carpeta de Descargas)', 'ok');
}
function readBackup(file, cb) {
  const r = new FileReader();
  r.onload = () => {
    let p;
    try { p = JSON.parse(r.result); } catch { toast('El archivo no es un respaldo válido', 'err'); return; }
    if (p.app !== APP_ID || !p.user || !p.data) { toast('Este archivo no es un respaldo de Learning Tracker', 'err'); return; }
    cb(p);
  };
  r.readAsText(file);
}
function importAtLogin(p) {
  const users = getUsers();
  const existing = users.find(u => u.username === p.user.username);
  if (existing && !confirm(`Ya existe la cuenta "${p.user.username}" en este ordenador.\n¿Reemplazar sus datos por los del respaldo? (Se usará la contraseña del respaldo.)`)) return;
  const user = { ...p.user, id: existing ? existing.id : p.user.id || uid() };
  const list = existing ? users.map(u => u.id === existing.id ? user : u) : [...users, user];
  setUsers(list);
  localStorage.setItem(kData(user.id), JSON.stringify(p.data));
  toast(`Cuenta “${user.username}” importada. Inicia sesión con tu contraseña.`, 'ok');
  S.authTab = 'login'; render();
  const inp = $('#auth-form [name=username]'); if (inp) inp.value = user.username;
}
function importInApp(p) {
  if (!confirm('¿Reemplazar TODOS tus datos actuales por los del respaldo?\nEsto no se puede deshacer.')) return;
  S.data = Object.assign(defaultData(S.user), p.data);
  save(); render(); toast('Datos restaurados desde el respaldo ✅', 'ok');
}
function setLogo(file) {
  const r = new FileReader();
  r.onload = () => {
    const img = new Image();
    img.onload = () => {
      const max = 400, k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      S.data.settings.logo = c.toDataURL('image/png');
      save(); render(); toast('Logo actualizado', 'ok');
    };
    img.src = r.result;
  };
  r.readAsDataURL(file);
}

/* ---------- Acciones (delegación de eventos) ---------- */
const ACT = {
  go: el => { S.view = el.dataset.v; window.scrollTo(0, 0); render(); },
  logout: () => logout(),
  'auth-tab': el => { S.authTab = el.dataset.t; render(); },
  check: el => { toggleCheck(el.dataset.d, el.dataset.id); render(); },
  day: el => dayModal(el.dataset.d),
  'day-check': el => {
    toggleCheck(el.dataset.d, el.dataset.id);
    el.classList.toggle('on', isDone(el.dataset.d, el.dataset.id));
    const st = dayStat(el.dataset.d), sum = $('#day-sum');
    if (sum && el.dataset.d <= todayStr()) sum.textContent = `${st.done} de ${st.total} hábitos completados`;
  },
  'week-prev': () => { S.week = addDays(S.week, -7); render(); },
  'week-next': () => { S.week = addDays(S.week, 7); render(); },
  'week-today': () => { S.week = weekStart(today()); render(); },
  'month-prev': () => { const d = new Date(S.month.y, S.month.m - 1, 1); S.month = { y: d.getFullYear(), m: d.getMonth() }; render(); },
  'month-next': () => { const d = new Date(S.month.y, S.month.m + 1, 1); S.month = { y: d.getFullYear(), m: d.getMonth() }; render(); },
  'month-today': () => { S.month = { y: today().getFullYear(), m: today().getMonth() }; render(); },
  'cal-mode': el => { S.calMode = el.dataset.m; render(); },
  'prog-period': el => { S.prog.period = el.dataset.p; render(); },
  'prog-prev': () => shiftProg(-1), 'prog-next': () => shiftProg(1),
  'habit-new': () => habitModal(null),
  'habit-edit': el => habitModal(el.dataset.id),
  'habit-del': el => deleteHabit(el.dataset.id),
  'habit-up': el => moveHabit(el.dataset.id, -1),
  'habit-down': el => moveHabit(el.dataset.id, 1),
  emoji: el => {
    $$('.emoji-grid button').forEach(b => b.classList.toggle('on', b === el));
    $('#emoji-in').value = el.dataset.e; $('#emoji-cur').textContent = el.dataset.e;
  },
  'modal-close': () => closeModal(),
  'goal-new': () => goalModal(null),
  'goal-edit': el => goalModal(el.dataset.id),
  'goal-del': el => {
    const g = S.data.goals.find(x => x.id === el.dataset.id);
    if (g && confirm(`¿Borrar la meta "${g.title}"?`)) { S.data.goals = S.data.goals.filter(x => x !== g); save(); render(); }
  },
  'goal-achieve': el => {
    const g = S.data.goals.find(x => x.id === el.dataset.id);
    g.achieved = !g.achieved; g.achievedAt = g.achieved ? todayStr() : null;
    save(); render(); if (g.achieved) toast(`¡Meta lograda! ${g.emoji} 🎉`, 'ok');
  },
  'ms-toggle': el => {
    const g = S.data.goals.find(x => x.id === el.dataset.g), m = g.milestones.find(x => x.id === el.dataset.id);
    m.done = !m.done; save(); render();
  },
  'tpl-new': () => tplModal(null),
  'tpl-edit': el => tplModal(el.dataset.id),
  'tpl-del': el => {
    const tp = S.data.templates.find(x => x.id === el.dataset.id);
    if (tp && confirm(`¿Borrar la plantilla "${tp.name}"? (Tus hábitos no se borran.)`)) { S.data.templates = S.data.templates.filter(x => x !== tp); save(); render(); }
  },
  'tpl-apply': el => applyTemplate(el.dataset.id),
  'tpl-from-current': () => tplModal(null, { emoji: '💾', name: 'Mis hábitos', habits: habits().map(h => ({ emoji: h.emoji, name: h.name, category: h.category })) }),
  'note-open': el => {
    const k = el.dataset.kind;
    if (k === 'day') dayModal(el.dataset.d);
    else if (k === 'week') { S.week = parse(el.dataset.w); S.view = 'dashboard'; render(); }
    else { S.month = { y: +el.dataset.y, m: +el.dataset.m }; S.view = 'calendar'; render(); }
  },
  export: () => exportBackup(),
  'sync-choose': async () => { const dir = await DESK.choose(); if (dir) { localStorage.removeItem(K_SYNC_MODE); connectSource({ mode: 'folder', dir }); } },
  'sync-suggest': () => connectSource({ mode: 'folder', dir: SYNC.suggested }),
  'sync-use-remote': () => { const p = SYNC.pending; if (p) useRemote(p.src, p.remote); },
  'sync-use-local': async () => {
    const p = SYNC.pending; if (!p) return;
    p.activate(); markLocalChange(); await syncPush();
    closeModal(); render(); toast('Datos de este dispositivo subidos a Google Drive ✅', 'ok');
  },
  'sync-now': async () => {
    if (S.user) save();
    clearTimeout(SYNC.timer);
    await syncCheck({ initial: true });
    if (num(K_LOCAL_TS) > num(K_REMOTE_TS)) await syncPush();
    render();
    toast(SYNC.status === 'error' ? 'No se pudo sincronizar: ' + SYNC.msg : SYNC.status === 'auth' ? 'Google pide reconectar' : 'Sincronizado ☁️', SYNC.status === 'ok' ? 'ok' : 'err');
  },
  'sync-disconnect': async () => {
    if (!confirm('¿Dejar de sincronizar ESTE dispositivo con Google Drive?\nTus datos se quedan aquí y en Drive. Tus otros dispositivos siguen conectados.')) return;
    if (syncMode() === 'gdrive') await GD.disconnect().catch(() => {});
    localStorage.removeItem(K_SYNC_DIR); localStorage.removeItem(K_SYNC_MODE); SYNC.status = ''; SYNC.last = null; render();
  },
  'gd-connect': async () => {
    try { await GD.connect(); } catch (e) { toast(e.message, 'err'); return; }
    if (syncDir()) localStorage.removeItem(K_SYNC_DIR); // pasa de carpeta a cuenta de Google
    toast('Conectado con Google ✅ Buscando tus datos…', 'ok');
    await connectSource({ mode: 'gdrive' });
  },
  'gd-reconnect': async () => {
    try { await GD.reconnect(); } catch (e) { toast(e.message, 'err'); return; }
    SYNC.status = ''; await syncCheck({ initial: true });
    if (num(K_LOCAL_TS) > num(K_REMOTE_TS)) await syncPush();
    render(); if (SYNC.status === 'ok') toast('Sincronizado ☁️', 'ok');
  },
  'save-name': () => {
    const v = $('#set-name').value.trim();
    if (!v) return toast('El nombre no puede estar vacío', 'err');
    S.data.settings.displayName = v; save(); render(); toast('Nombre guardado', 'ok');
  },
  'logo-reset': () => { S.data.settings.logo = null; save(); render(); },
  'change-pw': () => {
    const o = $('#pw-old').value, n1 = $('#pw-new').value, n2 = $('#pw-new2').value, err = $('#pw-err');
    if (hashPassword(o, S.user.salt) !== S.user.hash) { err.textContent = 'La contraseña actual no es correcta.'; return; }
    if (n1.length < 4) { err.textContent = 'La nueva contraseña debe tener al menos 4 caracteres.'; return; }
    if (n1 !== n2) { err.textContent = 'Las contraseñas nuevas no coinciden.'; return; }
    const salt = uid() + uid();
    S.user.salt = salt; S.user.hash = hashPassword(n1, salt);
    setUsers(getUsers().map(u => u.id === S.user.id ? S.user : u));
    render(); toast('Contraseña cambiada 🔒', 'ok');
  },
  'delete-account': () => {
    openModal(`${modalHead('⚠️ Borrar mi cuenta')}
      <form class="form" id="del-form"><p class="muted">Esto borrará tu cuenta y <b>todos</b> tus datos de este ordenador. No se puede deshacer.
        Escribe tu usuario <b>${esc(S.user.username)}</b> para confirmar:</p>
        <input class="input" name="u" autocomplete="off"><div class="err-msg" id="del-err"></div>
        <div class="modal-f"><button type="button" class="btn" data-act="modal-close">Cancelar</button><button class="btn danger" type="submit">Borrar definitivamente</button></div></form>`);
    $('#del-form').addEventListener('submit', e => {
      e.preventDefault();
      if (e.target.u.value.trim().toLowerCase() !== S.user.username) { $('#del-err').textContent = 'El usuario no coincide.'; return; }
      closeModal(); ACT['delete-account-confirmed']();
    });
  },
  'delete-account-confirmed': () => {
    localStorage.removeItem(kData(S.user.id));
    setUsers(getUsers().filter(u => u.id !== S.user.id));
    localStorage.removeItem(K_SESSION);
    S.user = null; S.data = null; render(); toast('Cuenta borrada');
  },
};
function shiftProg(dir) {
  const P = S.prog;
  if (P.period === 'week') P.week = addDays(P.week, 7 * dir);
  else { const d = new Date(P.month.y, P.month.m + dir, 1); P.month = { y: d.getFullYear(), m: d.getMonth() }; }
  render();
}

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]');
  if (!el || el.disabled) return;
  const fn = ACT[el.dataset.act];
  if (fn) { if (el.tagName === 'BUTTON' && el.type !== 'submit') e.preventDefault(); fn(el, e); }
});
document.addEventListener('submit', e => {
  if (e.target.id === 'auth-form') { e.preventDefault(); handleAuth(e.target); }
});
document.addEventListener('input', e => {
  const el = e.target, k = el.dataset.input;
  if (!k) return;
  if (k === 'week-note') { const v = el.value; if (v.trim()) S.data.weekNotes[el.dataset.k] = v; else delete S.data.weekNotes[el.dataset.k]; saveSoon(); }
  else if (k === 'month-note') { const v = el.value; if (v.trim()) S.data.monthNotes[el.dataset.k] = v; else delete S.data.monthNotes[el.dataset.k]; saveSoon(); }
  else if (k === 'habit-note') setNote(el.dataset.d, el.dataset.k, el.value);
  else if (k === 'note-filter') {
    S.noteFilter = el.value; render();
    const inp = $('[data-input="note-filter"]'); inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length);
  }
  else if (el.id === 'emoji-in') { /* handled below */ }
});
document.addEventListener('input', e => {
  if (e.target.id === 'emoji-in') { $('#emoji-cur').textContent = e.target.value.trim() || '⭐'; $$('.emoji-grid button').forEach(b => b.classList.remove('on')); }
});
document.addEventListener('change', e => {
  const el = e.target, k = el.dataset.input;
  if (!k) return;
  const file = el.files && el.files[0];
  if (k === 'streak-th') { S.data.settings.streakThreshold = +el.value; save(); toast('Ajuste de racha guardado', 'ok'); }
  else if (k === 'logo-file' && file) setLogo(file);
  else if (k === 'import-login' && file) readBackup(file, importAtLogin);
  else if (k === 'import-in-app' && file) readBackup(file, importInApp);
  if (el.type === 'file') el.value = '';
});
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });
window.addEventListener('beforeunload', () => {
  if (S.user) { clearTimeout(saveTimer); save(); }
  const mode = syncMode(), pending = num(K_LOCAL_TS) > num(K_REMOTE_TS);
  if (!pending) return;
  clearTimeout(SYNC.timer);
  if (mode === 'folder') DESK.writeNow(syncDir(), JSON.stringify(snapshot()));
  else if (mode === 'gdrive' && DESK && DESK.gdrive) DESK.gdrive.flush(JSON.stringify(snapshot())); // el escritorio termina la subida antes de cerrar
});
// En el móvil la app se "cierra" pasando a segundo plano: sube lo pendiente en ese momento
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden' && syncMode() && num(K_LOCAL_TS) > num(K_REMOTE_TS)) {
    if (S.user) { clearTimeout(saveTimer); save(); }
    clearTimeout(SYNC.timer); syncPush();
  } else if (document.visibilityState === 'visible') syncCheck();
});
window.addEventListener('focus', () => syncCheck());
setInterval(() => {
  const a = document.activeElement;
  if (!document.hidden && !(a && /TEXTAREA|INPUT/.test(a.tagName))) syncCheck();
}, 120000);

/* ---------- Inicio ---------- */
(async function init() {
  if (DESK) { try { SYNC.suggested = await DESK.suggest(); } catch { SYNC.suggested = null; } }
  if (syncMode()) await syncCheck({ initial: true }); // al abrir: trae lo más reciente de Drive
  const sid = localStorage.getItem(K_SESSION);
  const user = sid && getUsers().find(u => u.id === sid);
  if (user) { S.user = user; S.data = loadData(user); }
  render();
  // Si la app queda abierta al pasar la medianoche, refresca la vista
  let lastDay = todayStr();
  setInterval(() => { if (todayStr() !== lastDay) { lastDay = todayStr(); if (S.user && !$('#modal-root .modal-bg')) { S.week = weekStart(today()); render(); } } }, 60000);
  // Versión web/móvil: se instala como app y funciona sin internet
  if (!DESK && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch(() => { /* sin service worker: la app funciona igual */ });
  }
})();
