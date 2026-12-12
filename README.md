# 流光笔记

好看又顺手的笔记应用。磨砂玻璃面板浮在暖色极光背景上，电脑、平板、手机都能用，也能离线用。

![图标](web/icons/icon-192.png)

## 功能

- **整理**：笔记本、`#标签`（正文里写了就自动归类）、置顶、6 种卡片颜色、回收站（可恢复）
- **写作**：Markdown，编辑 / 分屏 / 阅读三种视图，格式工具栏，列表回车自动续写，阅读模式直接勾选待办
- **模板**：待办清单、会议记录、今日日记、读书笔记
- **查找**：列表筛选，`Ctrl + K` 全局搜索笔记和命令
- **贴心细节**：自动保存，删除可撤销，字数和阅读时长，12 周写作热力图，专注模式，多个窗口之间自动同步
- **备份**：一键导出全部笔记为 JSON，在其他设备导入；导入时按笔记合并，较新的版本优先，不会覆盖成旧内容
- **单篇导出**：复制为 Markdown，或导出 `.md` 文件
- **长按 / 右键菜单**：手机和平板长按、电脑右键，弹出应用自己的菜单（不是网页默认菜单）：置顶、改颜色、移到笔记本、复制全文、复制为 Markdown、复制这段文字、创建副本、删除；笔记本可重命名，标签可一键新建。正文要选字复制时，切到编辑模式即可

## 安装

| 设备 | 怎么装 |
| --- | --- |
| Windows | 在 [Releases](https://github.com/OutakuGun/lumen-notes/releases) 下载 `LumenNotes-Setup-x.y.z.exe`，双击安装 |
| macOS | 下载 `LumenNotes-x.y.z-arm64.dmg`（Apple 芯片）或 `-x64.dmg`（Intel）。安装包没有签名，第一次打开时在“应用程序”里右键点应用，选“打开” |
| Linux | 下载 `LumenNotes-x.y.z.AppImage`，`chmod +x` 后直接运行 |
| 安卓手机 / 平板 | 用 Chrome 打开网页版，菜单里选“安装应用”或“添加到主屏幕” |
| iPhone / iPad | 用 Safari 打开网页版，点分享按钮，选“添加到主屏幕” |

网页版地址：<https://outakugun.github.io/lumen-notes/>

装到主屏幕之后，它像普通应用一样全屏打开，断网也能用。

应用不向任何外部服务器发请求：字体随应用打包，中文用系统自带字体。所以桌面版在任何网络环境都能正常打开；网页版装到主屏幕后直接从本机缓存启动，网络慢或连不上 GitHub 时也能秒开。第一次安装和获取新版本时，需要能访问上面的网页版地址（中国大陆访问 github.io 不稳定，建议在能访问时先装好）。

## 数据存在哪里

笔记只保存在当前设备上：桌面版存在系统的用户数据目录，网页版存在浏览器里。换设备时，在旧设备点左下角“导出备份”，再到新设备点“导入备份”。

## 快捷键

| 按键 | 作用 |
| --- | --- |
| `Ctrl + K` | 全局搜索与命令 |
| `Alt + N` | 新建笔记 |
| `Ctrl + E` | 切换编辑 / 阅读 |
| `Ctrl + .` | 专注模式 |
| `Ctrl + B` / `Ctrl + I` | 加粗 / 斜体 |
| `Tab` / `Shift + Tab` | 列表缩进 / 取消缩进 |
| `Esc` | 关闭弹窗、退出专注模式 |

macOS 上把 `Ctrl` 换成 `Cmd`。

## 开发

```bash
npm install
node node_modules/electron/install.js   # 本仓库的 .npmrc 关闭了安装脚本，需要手动下载 Electron
npm start          # 运行桌面版
npm run serve      # 在 http://localhost:5178 预览网页版（含离线缓存）
npm test           # 逻辑测试
npm run icon       # 重新生成全部图标
npm run build:win  # 打包 Windows 安装程序，输出到 dist/
```

目录：

- `web/`：应用本体（单个 `index.html`）、PWA 清单、离线缓存脚本、图标
- `electron/`：桌面版外壳
- `tools/`：图标生成、本地预览服务器、逻辑测试
- `web/fonts/`：内置字体 Outfit 和 JetBrains Mono（SIL Open Font License 1.1，许可证文本在同一目录）
- `.github/workflows/`：推送 `v*` 标签时自动打包三个平台的安装程序；推送到 `main` 时发布网页版

发布新版本：改 `package.json` 里的版本号，改 `web/sw.js` 里的缓存版本 `V`，然后：

```bash
git tag v1.0.1
git push origin v1.0.1
```
