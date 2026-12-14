/* Tile Tile desktop app (Windows, macOS, Linux) — the same game files in their own window. */
const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');
const ROOT = path.join(__dirname, '..');
let win = null;
if (!app.requestSingleInstanceLock()) app.quit();

function external(url) { if (/^(https?|mailto):/i.test(url)) shell.openExternal(url); }
function create() {
  win = new BrowserWindow({
    width: 460, height: 880, minWidth: 340, minHeight: 560, title: 'Tile Tile', backgroundColor: '#F2F2F7',
    icon: path.join(ROOT, 'icons', 'icon-512.png'), autoHideMenuBar: true, show: false,
    webPreferences: { contextIsolation: true, sandbox: true, spellcheck: false }
  });
  win.loadFile(path.join(ROOT, 'index.html'));
  win.once('ready-to-show', () => win.show());
  win.webContents.setWindowOpenHandler(({ url }) => { external(url); return { action: 'deny' }; });
  win.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); external(url); } });
}
if (process.platform === 'darwin') {
  Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'windowMenu' }]));
} else Menu.setApplicationMenu(null);
app.whenReady().then(create);
app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } });
app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) create(); });
app.on('window-all-closed', () => app.quit());
