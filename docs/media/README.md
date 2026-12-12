# 动作与面板图集 · 動作與面板圖集 · Gallery

[简体中文](../../README.md) · [繁體中文](../i18n/README.zh-TW.md) · [English](../i18n/README.en.md)

## [Windows v1.10.0](https://github.com/lemon7500/shuangling-gpt/releases/tag/v1.10.0) · 2026-12-13

![新增十个动作的桌宠实机渲染帧 / Ten new actions captured from the desktop renderer](action-library.png)

| 霜枝秋千 · Frost swing | 霜蝶来访 · Ice butterfly | 照料小花 · Tend flowers |
| --- | --- | --- |
| ![Swing](frost-swing.gif) | ![Butterfly](frost-butterfly.gif) | ![Flowers](flower-care.gif) |

Windows 免安装包内置 22 个点播动作，其中 10 个新增动作仅在手动点播时播放。上图取自桌宠实际渲染，三张 GIF 由原速动画按 12 fps 导出。桌宠播放带透明通道的 24 fps WebM。下方是三语动作页滚动至底部的画面，来自独立演示环境。[新增动作与校验值](../../windows/action-library.json)

Windows 免安裝包內建 22 個點播動作，其中 10 個新增動作僅在手動點播時播放。上圖取自桌寵實際算繪畫面，三張 GIF 以原速每秒 12 格匯出。桌寵播放含透明通道的 24 fps WebM。下方是獨立展示環境的三語動作頁，已捲動至底部。[新增動作與驗證值](../../windows/action-library.json)

The Windows download includes 22 actions. The ten additions play on demand only. The overview shows frames captured from the desktop renderer. The GIFs play at the original speed with 12 frames per second. The app uses transparent 24 fps WebM clips. The screenshots below show the bottom of the Actions panel with isolated demo data. [New actions and checksums](../../windows/action-library.json)

| 简体中文 | 繁體中文 | English |
| --- | --- | --- |
| ![动作页](actions.zh-CN.png) | ![動作頁](actions.zh-TW.png) | ![Actions](actions.en.png) |

## 历史版本 · 歷史版本 · Archive

- **v1.9.1** · 12 个动作的面板 / 12 個動作的面板 / 12-action panel — [简体中文](panel-v191.zh-CN.png) · [繁體中文](panel-v191.zh-TW.png) · [English](panel-v191.en.png)
- **v1.8.4** · [常态陪伴 / Idle](shuangling-demo.gif) · [开心挥手 / Wave](shuangling-wave.gif) · [认真思考 / Think](shuangling-thinking.gif) · [预览文件校验 / Checksums](animation-preview.json)
- **v1.8.4** · [总览 / Overview](panel-overview.png) · [动作 / Actions](panel-actions.png) · [设置 / Settings](panel-settings.png)

<details>
<summary>导出首页动图 · 匯出首頁動圖 · Export the homepage GIFs</summary>

Run the following from the repository root with Node.js and FFmpeg featuring libvpx-vp9, palettegen and paletteuse. Set `FFMPEG` to the executable path if necessary.

```powershell
node .\tools\preview-action-library.mjs
```

The exporter verifies input hashes and crop bounds before replacing the three preview GIFs. It leaves the runtime clips untouched. The historical [animation exporter](https://github.com/lemon7500/shuangling-gpt/blob/v1.10.0/tools/make-readme-demo.mjs) and [panel capture tool](https://github.com/lemon7500/shuangling-gpt/blob/v1.10.0/tools/capture-readme-panels.cjs) reflect the checkout they run against.

</details>

## 署名 · Credits

角色原始参考图 / 角色原始參考圖 / Original reference artwork · [@ZipZipPipe](https://space.bilibili.com/4168597)<br>
桌宠运行时 / 桌寵執行環境 / Desktop runtime · [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet)

角色美术仅限非商业使用。角色美術僅限非商業使用。Character artwork is for noncommercial use only. [素材许可 / Artwork terms](../../ASSETS.md) · [声明 / Notices](../../NOTICE.md)
