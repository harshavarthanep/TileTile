/* Tile Tile desktop — a tiny, safe bridge for the "safe copy" of your progress (nothing else is exposed). */
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('ttDesktop', {
  platform: process.platform,
  backup: {
    write: (text) => ipcRenderer.invoke('tt-backup', 'write', String(text || '')),
    read: () => ipcRenderer.invoke('tt-backup', 'read'),
    where: () => ipcRenderer.invoke('tt-backup', 'where')
  }
});
