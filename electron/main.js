'use strict';
/* 流光笔记桌面版：把 web/ 里的页面装进一个原生窗口。笔记存在本机用户数据目录（localStorage）。 */
const { app, BrowserWindow, Menu, shell, nativeTheme, screen } = require('electron');
const fs = require('fs');
const path = require('path');

if (!app.requestSingleInstanceLock()) app.quit();

const stateFile = () => path.join(app.getPath('userData'), 'window-state.json');
function readState() {
  try {
    const s = JSON.parse(fs.readFileSync(stateFile(), 'utf8'));
    /* 上次的位置如果已经不在任何屏幕上（比如拔掉了外接显示器），就不用它 */
    const onScreen = screen.getAllDisplays().some(({ workArea: a }) => s.x >= a.x - 40 && s.y >= a.y - 40 && s.x < a.x + a.width - 80 && s.y < a.y + a.height - 80);
    return onScreen ? s : { width: s.width, height: s.height, max: s.max };
  } catch { return {}; }
}

let win = null;
function create() {
  const s = readState();
  win = new BrowserWindow({
    width: s.width || 1360, height: s.height || 860, x: s.x, y: s.y,
    minWidth: 380, minHeight: 560,
    title: '流光笔记',
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#0e0c10' : '#f4efe9',
    icon: path.join(__dirname, '..', 'web', 'icons', 'icon-512.png'),
    autoHideMenuBar: true,
    show: false,
    webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false, spellcheck: false }
  });
  if (s.max) win.maximize();
  win.loadFile(path.join(__dirname, '..', 'web', 'index.html'));
  win.once('ready-to-show', () => win.show());

  /* 笔记里的网页链接用系统浏览器打开，应用窗口本身不离开笔记页面 */
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (url.startsWith('file:')) return;
    e.preventDefault();
    if (/^https?:\/\//.test(url)) shell.openExternal(url);
  });

  const save = () => {
    if (!win || win.isDestroyed() || win.isMinimized()) return;
    const b = win.getNormalBounds();
    try { fs.writeFileSync(stateFile(), JSON.stringify({ ...b, max: win.isMaximized() })); } catch { /* 写不进去就下次用默认大小 */ }
  };
  win.on('close', save);
  win.on('closed', () => { win = null; });
}

app.on('second-instance', () => {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.focus();
});

app.whenReady().then(() => {
  /* macOS 没有菜单时复制粘贴快捷键会失效，所以保留系统标准菜单；其他系统隐藏菜单栏 */
  if (process.platform === 'darwin') {
    Menu.setApplicationMenu(Menu.buildFromTemplate([{ role: 'appMenu' }, { role: 'editMenu' }, { role: 'viewMenu' }, { role: 'windowMenu' }]));
  } else {
    Menu.setApplicationMenu(null);
  }
  create();
  app.on('activate', () => { if (!BrowserWindow.getAllWindows().length) create(); });
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
