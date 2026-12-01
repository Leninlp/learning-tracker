// Learning Tracker — ventana de escritorio (Electron)
const { app, BrowserWindow, Menu, shell, dialog, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');

const gdrive = require('./gdrive-desktop');

const SYNC_FILE = 'LearningTracker-datos.json';
let win = null;
gdrive.register(() => win);

/* ---------- Sincronización por carpeta (Google Drive) ---------- */
const syncPath = dir => path.join(String(dir), SYNC_FILE);

ipcMain.handle('sync:choose', async () => {
  const r = await dialog.showOpenDialog(win, {
    title: 'Elige una carpeta dentro de tu Google Drive',
    properties: ['openDirectory', 'createDirectory'],
  });
  return r.canceled || !r.filePaths.length ? null : r.filePaths[0];
});

// Busca la carpeta de Google Drive para escritorio (normalmente G:\Mi unidad)
ipcMain.handle('sync:suggest', () => {
  const roots = [];
  for (const l of 'GHIJKLMNOPQRSTUVWXYZDEF') {
    roots.push(`${l}:\\Mi unidad`, `${l}:\\My Drive`);
  }
  const home = app.getPath('home');
  roots.push(path.join(home, 'Google Drive', 'Mi unidad'), path.join(home, 'Google Drive', 'My Drive'), path.join(home, 'Google Drive'));
  for (const r of roots) {
    try { if (fs.statSync(r).isDirectory()) return path.join(r, 'Learning Tracker'); } catch { /* no existe */ }
  }
  return null;
});

ipcMain.handle('sync:read', async (_e, dir) => {
  try {
    const f = syncPath(dir);
    const [text, st] = await Promise.all([fs.promises.readFile(f, 'utf8'), fs.promises.stat(f)]);
    return { exists: true, text, mtime: st.mtimeMs };
  } catch (e) {
    if (e.code === 'ENOENT') return { exists: false };
    return { error: e.message };
  }
});

ipcMain.handle('sync:write', async (_e, dir, text) => {
  try {
    await fs.promises.mkdir(String(dir), { recursive: true });
    await fs.promises.writeFile(syncPath(dir), String(text), 'utf8');
    return { ok: true };
  } catch (e) { return { error: e.message }; }
});

// Escritura inmediata al cerrar la ventana
ipcMain.on('sync:write-now', (e, dir, text) => {
  try {
    fs.mkdirSync(String(dir), { recursive: true });
    fs.writeFileSync(syncPath(dir), String(text), 'utf8');
    e.returnValue = { ok: true };
  } catch (err) { e.returnValue = { error: err.message }; }
});

/* ---------- Ventana ---------- */
// Solo una ventana abierta a la vez
if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (win) { if (win.isMinimized()) win.restore(); win.focus(); }
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    win = new BrowserWindow({
      width: 1440,
      height: 900,
      minWidth: 900,
      minHeight: 600,
      backgroundColor: '#0d0616',
      title: 'Learning Tracker',
      icon: path.join(__dirname, 'assets', 'icon.png'),
      autoHideMenuBar: true,
      show: false,
      webPreferences: {
        contextIsolation: true, nodeIntegration: false, sandbox: true,
        preload: path.join(__dirname, 'preload.js'),
      },
    });
    win.once('ready-to-show', () => { win.maximize(); win.show(); });
    win.loadFile(path.join(__dirname, 'index.html'));

    // Enlaces externos se abren en el navegador, nunca dentro de la app
    win.webContents.setWindowOpenHandler(({ url }) => {
      if (/^https?:/.test(url)) shell.openExternal(url);
      return { action: 'deny' };
    });
    win.webContents.on('will-navigate', (e, url) => {
      if (!url.startsWith('file://')) { e.preventDefault(); if (/^https?:/.test(url)) shell.openExternal(url); }
    });
  });

  // Antes de salir, espera a que termine la última subida a Google Drive (máx. 8 s)
  app.on('window-all-closed', () => { Promise.race([gdrive.waitFlush(), new Promise(r => setTimeout(r, 8000))]).then(() => app.quit()); });
}
