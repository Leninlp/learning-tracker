// Puente seguro entre la app (página) y Windows: solo leer/escribir el archivo de sincronización.
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('ltDesktop', {
  isDesktop: true,
  choose: () => ipcRenderer.invoke('sync:choose'),
  suggest: () => ipcRenderer.invoke('sync:suggest'),
  read: dir => ipcRenderer.invoke('sync:read', dir),
  write: (dir, text) => ipcRenderer.invoke('sync:write', dir, text),
  writeNow: (dir, text) => ipcRenderer.sendSync('sync:write-now', dir, text),
});
