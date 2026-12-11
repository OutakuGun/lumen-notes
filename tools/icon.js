'use strict';
/* 生成全部图标：npm run icon
   web/icons/icon.svg、icon-192.png、icon-512.png、maskable-512.png、apple-touch-icon.png
   build/icon.png（512，macOS / Linux 安装包用）和 build/icon.ico（Windows 安装包用） */
const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const os = require('os');
const path = require('path');

const ART = `<path d="M176 128h128l72 72v184H176z" fill="#fff"/>
<path d="M304 128v72h72" fill="#ffd9d2"/>
<path d="M304 128v72h72" fill="none" stroke="#ff5a45" stroke-width="10" stroke-linejoin="round"/>
<rect x="212" y="238" width="128" height="18" rx="9" fill="#ff5a45"/>
<rect x="212" y="282" width="92" height="18" rx="9" fill="#ff3d8b" opacity=".75"/>
<rect x="212" y="326" width="110" height="18" rx="9" fill="#ffae2b" opacity=".8"/>
<path d="M392 92l9 22 22 9-22 9-9 22-9-22-22-9 22-9z" fill="#fff"/>`;
const DEFS = `<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffae2b"/><stop offset=".5" stop-color="#ff5a45"/><stop offset="1" stop-color="#ff3d8b"/></linearGradient>
<radialGradient id="hi" cx=".25" cy=".15" r=".8"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>`;
/* 普通图标：圆角方块 */
const ICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${DEFS}
<rect x="16" y="16" width="480" height="480" rx="112" fill="url(#bg)"/><rect x="16" y="16" width="480" height="480" rx="112" fill="url(#hi)"/>${ART}</svg>`;
/* 可裁切图标（安卓自适应图标）：铺满底色，图案缩进安全区 */
const MASK = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">${DEFS}
<rect width="512" height="512" fill="url(#bg)"/><rect width="512" height="512" fill="url(#hi)"/><g transform="translate(51 51) scale(.8)">${ART}</g></svg>`;
/* iOS 主屏幕图标：iOS 自己加圆角，所以底色铺满 */
const APPLE = MASK.replace('translate(51 51) scale(.8)', 'translate(26 26) scale(.9)');

const root = path.join(__dirname, '..');
app.setPath('userData', fs.mkdtempSync(path.join(os.tmpdir(), 'lumen-icon-')));
app.whenReady().then(async () => {
  const win = new BrowserWindow({ show: false });
  await win.loadURL('data:text/html,<meta charset=utf-8>');
  const render = (svg, sizes) => win.webContents.executeJavaScript(`(async () => {
    const img = new Image(); img.src = 'data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}'; await img.decode();
    return ${JSON.stringify(sizes)}.map((n) => { let c = document.createElement('canvas'); c.width = c.height = 1024; c.getContext('2d').drawImage(img, 0, 0, 1024, 1024);
      while (c.width / 2 >= n) { const d = document.createElement('canvas'); d.width = d.height = c.width / 2; const g = d.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, d.width, d.width); c = d; }
      if (c.width !== n) { const d = document.createElement('canvas'); d.width = d.height = n; const g = d.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, n, n); c = d; }
      return c.toDataURL('image/png'); });
  })()`).then((urls) => urls.map((u) => Buffer.from(u.split(',')[1], 'base64')));

  const sizes = [16, 24, 32, 48, 64, 128, 192, 256, 512];
  const png = await render(ICON, sizes);
  const by = (n) => png[sizes.indexOf(n)];
  const web = path.join(root, 'web', 'icons'), build = path.join(root, 'build');
  fs.mkdirSync(web, { recursive: true }); fs.mkdirSync(build, { recursive: true });
  fs.writeFileSync(path.join(web, 'icon.svg'), ICON);
  fs.writeFileSync(path.join(web, 'icon-192.png'), by(192));
  fs.writeFileSync(path.join(web, 'icon-512.png'), by(512));
  fs.writeFileSync(path.join(build, 'icon.png'), by(512));
  fs.writeFileSync(path.join(web, 'maskable-512.png'), (await render(MASK, [512]))[0]);
  fs.writeFileSync(path.join(web, 'apple-touch-icon.png'), (await render(APPLE, [180]))[0]);

  /* .ico 里放 16～256 各尺寸的 PNG */
  const icoSizes = [16, 24, 32, 48, 64, 128, 256], list = icoSizes.map(by), head = Buffer.alloc(6 + list.length * 16);
  head.writeUInt16LE(1, 2); head.writeUInt16LE(list.length, 4);
  let off = head.length;
  list.forEach((b, i) => { const p = 6 + i * 16, n = icoSizes[i]; head[p] = head[p + 1] = n === 256 ? 0 : n; head.writeUInt16LE(1, p + 4); head.writeUInt16LE(32, p + 6); head.writeUInt32LE(b.length, p + 8); head.writeUInt32LE(off, p + 12); off += b.length; });
  fs.writeFileSync(path.join(build, 'icon.ico'), Buffer.concat([head, ...list]));
  console.log('图标已生成');
  app.exit(0);
});
