// Puente seguro entre la app (página) y Windows: archivo de sincronización y conexión con Google Drive.
const { contextBridge, ipcRenderer } = require('electron');

const gdConfigured = ipcRenderer.sendSync('gd:configured');

contextBridge.exposeInMainWorld('ltDesktop', {
  isDesktop: true,
  choose: () => ipcRenderer.invoke('sync:choose'),
  suggest: () => ipcRenderer.invoke('sync:suggest'),
  read: dir => ipcRenderer.invoke('sync:read', dir),
  write: (dir, text) => ipcRenderer.invoke('sync:write', dir, text),
  writeNow: (dir, text) => ipcRenderer.sendSync('sync:write-now', dir, text),
  gdrive: gdConfigured ? {
    connect: () => ipcRenderer.invoke('gd:connect'),
    disconnect: () => ipcRenderer.invoke('gd:disconnect'),
    request: req => ipcRenderer.invoke('gd:request', req),
    flush: text => ipcRenderer.send('gd:flush', text),
  } : null,
});
