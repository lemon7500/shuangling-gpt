<div align="center">
  <h1>Shuangling GPT</h1>
  <p>A Windows desktop companion for Codex with task updates, usage tracking and a local journal.</p>
  <p><a href="../../README.md">简体中文</a> · <a href="../../docs/i18n/README.zh-TW.md">繁體中文</a> · <a href="../../docs/i18n/README.en.md">English</a></p>
  <p><strong><a href="https://github.com/lemon7500/shuangling-gpt/releases/download/v1.10.0/shuangling-gpt-1.10.0-windows-x64.zip">Download for Windows x64 · v1.10.0</a></strong>　·　<a href="https://github.com/lemon7500/shuangling-gpt/releases/download/v1.10.0/shuangling-gpt-1.10.0-windows-x64.zip.sha256">SHA-256</a>　·　<a href="https://github.com/lemon7500/shuangling-gpt/releases/tag/v1.10.0">Release notes</a></p>
</div>

<table align="center">
  <tr><td align="center"><img src="../../docs/media/frost-swing.gif" width="240" alt="Frost swing"><br><b>Frost swing</b></td><td align="center"><img src="../../docs/media/frost-butterfly.gif" width="240" alt="Ice butterfly"><br><b>Ice butterfly</b></td><td align="center"><img src="../../docs/media/flower-care.gif" width="240" alt="Tend flowers"><br><b>Tend flowers</b></td></tr>
</table>

Shuangling is a record keeper from the [Frostrealm Library](CHARACTER.en.md). She rests her chin in her hand while Codex works, looks up when a question needs your attention, and reads her journal in quieter moments. Right-click her to check usage, start a focus timer or bookmark where you left off.

**v1.10.0 · December 13, 2026**　The Windows download includes **22 actions**, including the three shown above. You can now name your companion, set action preferences, search journals and bookmarks, export Markdown and restore local backups.

## Quick start

Use Windows 10 or 11 x64 with the Codex desktop app installed. Shuangling connects through a local plugin. You don't need a separate API key.

1. **Extract the full archive.** Choose the asset ending in `windows-x64.zip`. Extract it to a permanent folder you can write to. The runtime is included.
2. **Install the plugin.** Double-click `Install plugin.vbs` or `安装Codex插件.vbs` at the root of the extracted folder. Check that **霜铃 GPT** is enabled in Codex.
3. **Restart Codex.** Close every Codex window and open Codex again. Shuangling appears automatically. Right-click her and open **设置** (Settings) to switch to English, change her size or turn off automatic startup.

Upgrading? Exit Shuangling, close Codex and back up the old `windows/data` folder. Copy it to the same location in the new folder before running the new installer. [Migration and removal](../../docs/INSTALL.md#english) · [Portable guide](../../docs/PORTABLE.md)

## At your desk

| Goal | How it works |
| --- | --- |
| Follow tasks | **Overview** combines top-level chat activity across the current Codex session. All windows share one companion. |
| Check usage | Choose a chat in **Overview** to see its remaining context and cumulative tokens. Quotas follow the signed-in account and stay independent of the chat selector. |
| Personalize Shuangling | Name her and choose an activity level in **Settings**. In **Action preferences**, tune how often she reads, looks around or stretches and choose preferred task variants. Click for a little bounce or drag to reposition her. |
| Time a focus session | **Focus** defaults to 25 minutes of work and a 5-minute break. Start each interval yourself. Closing the tool window leaves the timer running. |
| Save a moment | Read six stories in **Journal** or choose **Add a little moment** in **Our days together**. Revisit it the next day, add a reply or select **Keep for next time** and save the prefilled bookmark. |
| Review and back up | Find entries by date, keyword or linked bookmark and export them as Markdown. Use the JSON file from **Advanced settings → Backup and restore** to restore your journal, bookmarks and preferences. |

## Action library

<img align="right" width="238" src="../../docs/media/actions.en.png" alt="The Actions panel scrolled to the new entries" />

Right-click Shuangling, open **Actions** and scroll down to play a clip. Choose **Resume sync** in **Overview** to follow Codex again after taking manual control.

The **12 base actions** cover idle, thinking, checking, waiting, waving, jumping, running left or right, settling down, reading, looking around and stretching. Reading, looking around and stretching also play during idle time.

The **10 new actions in v1.10.0** play only when selected. They leave the idle schedule and task animations unchanged.

- **At rest and in motion** · Frost swing, Curtsy, Cushion nap, Two steps
- **Little rituals** · Tend flowers, Stamp a page, Sweep leaves
- **From the Frostrealm** · Ice butterfly, Tap the bell, Snowfinch

[View all ten animation stills](../../docs/media/action-library.png) · [Panels and animation gallery](../../docs/media/README.md)

<br clear="right" />

## Privacy and storage

Shuangling follows verified Codex events on your computer. Unavailable usage data appears as **Unknown**. Daily entries draw on local events and moments you choose to save. They require no additional model calls and do not copy conversation text. Automatic recording is optional.

Settings, journals and bookmarks stay on your computer. Remove chat names, usage and local paths before reporting a problem. Keep `windows/data`, logs and personal backups private. [Privacy guide](../../docs/PRIVACY.md#english) · [Journal and focus guide](../../docs/COMPANION-DESK.md#english)

## Build from source

Skip this section if you downloaded the portable package. To build v1.10.0 from source, use Git and an internet connection to run these commands in a writable folder.

```powershell
git clone --branch v1.10.0 --depth 1 https://github.com/lemon7500/shuangling-gpt.git
cd shuangling-gpt
powershell -NoProfile -ExecutionPolicy Bypass -File .\setup.ps1
```

Setup downloads and verifies the runtimes, installs locked dependencies and builds the desktop host. Double-click `安装Codex插件.vbs` in the repository root, then restart Codex. To inspect the preparation steps first, append `-Plan` to the PowerShell command.

<details>
<summary>Startup and sync troubleshooting</summary>

- **No companion on startup** — Check that the plugin and automatic launch are enabled. If your system blocks scheduled tasks for the current user, double-click `启动霜铃.vbs`.
- **Shuangling stays closed after you quit** — Manual exit lasts for the current Codex session. Close and reopen all Codex windows or start Shuangling manually.
- **Unknown chat usage** — Choose a local chat with readable usage records in **Overview**. The selector controls usage only. Task status still follows all of Codex.

</details>

[Changelog](../../docs/CHANGELOG.md) · [Local integration](../../BRIDGE.md) · [Windows build checks](https://github.com/lemon7500/shuangling-gpt/actions/workflows/windows.yml) · [Report an issue](https://github.com/lemon7500/shuangling-gpt/issues)

## Credits and licenses

- **Original reference artwork** by [@ZipZipPipe on Bilibili](https://space.bilibili.com/4168597). Shuangling’s chibi design and animations are adaptations for this project. Artwork is for noncommercial use only. Commercial use requires separate permission from the relevant rights holders. [Artwork terms](../../ASSETS.md)
- **Code and runtime** · Project code uses the [MIT License](../../LICENSE). The desktop runtime builds on [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet) and retains its [upstream license](../../vendor/dsh-pet/LICENSE). The code license excludes character artwork.
- **Typography** · LXGW WenKai is distributed under [SIL OFL 1.1](../../vendor/dsh-pet/runtime/electron-helper/fonts/wenkai/README.md). [Third-party notices](../../NOTICE.md) · [Upstream changes](../../UPSTREAM.md)
