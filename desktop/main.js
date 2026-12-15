/* Tile Tile desktop app (Windows, macOS, Linux) — the same game files in their own window. */
const { app, BrowserWindow, shell, Menu, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const ROOT = path.join(__dirname, '..');
let win = null;
if (!app.requestSingleInstanceLock()) app.quit();

function external(url) { if (/^(https?|mailto):/i.test(url)) shell.openExternal(url); }
function create() {
  win = new BrowserWindow({
    width: 460, height: 880, minWidth: 340, minHeight: 560, title: 'Tile Tile', backgroundColor: '#F2F2F7',
    icon: path.join(ROOT, 'icons', 'icon-512.png'), autoHideMenuBar: true, show: false,
    webPreferences: { contextIsolation: true, sandbox: true, spellcheck: false, preload: path.join(__dirname, 'preload.js') }
  });
  win.loadFile(path.join(ROOT, 'index.html'));
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(({ url }) => { external(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); external(url); } });
}
if (process.platform === 'darwin') {
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }]));
} else Menu.setApplicationMenu(null);
// Safe copy of the progress (after 100 puzzles the game asks first). It lives outside the app, so removing and
// installing the app again keeps it: Windows & Linux → Documents/Tile Tile, Mac → ~/Library/Application Support/Tile Tile Backup
// (that Mac folder needs no extra permission prompt). Only Tile Tile save files are written or read.
function backupPlace() {
  const dir = process.platform === 'darwin' ? path.join(app.getPath('appData'), 'Tile Tile Backup') : path.join(app.getPath('documents'), 'Tile Tile');
  return { dir, file: path.join(dir, 'TileTile-progress.tiletile') };
}
ipcMain.handle('tt-backup', async (e, op, text) => {
  try { if (!String(e.senderFrame && e.senderFrame.url || '').startsWith('file:')) return op === 'write' ? false : ''; } catch (x) { }
  const b = backupPlace();
  if (op === 'where') return b.dir;
  if (op === 'read') {
    try { const s = await fs.promises.readFile(b.file, 'utf8'); return s.length < 3000000 && s.startsWith('TILETILE1:') ? s : ''; } catch (x) { return ''; }
  }
  if (op === 'write') {
    if (typeof text !== 'string' || text.length > 3000000 || !text.startsWith('TILETILE1:')) return false;
    try {
      await fs.promises.mkdir(b.dir, { recursive: true });
      const tmp = b.file + '.tmp';
      await fs.promises.writeFile(tmp, text, 'utf8'); await fs.promises.rename(tmp, b.file);
      return true;
    } catch (x) { return false; }
  }
  return '';
});
app.whenReady().then(create);
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } });
app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) create(); });
app.on('window-all-closed', () => app.quit());
