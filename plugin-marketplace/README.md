# 霜铃 GPT · Codex local plugin

[简体中文](../README.md#快速开始) · [繁體中文](../docs/i18n/README.zh-TW.md#快速開始) · [English](../docs/i18n/README.en.md#quick-start)

| | |
| --- | --- |
| Plugin ID | `shuangling-gpt@shuangling-local` |
| Platform | Windows 10 / 11 x64 · Codex desktop |
| Installation | Current Windows user · local marketplace |

完整解压 Windows 免安装包，或在全新的源码目录运行 `setup.ps1`。在最终目录双击 `安装Codex插件.vbs`，确认插件启用后关闭所有 Codex 窗口并重新打开。移动目录或升级前，请先退出并备份 `windows/data`。

完整解壓縮 Windows 免安裝包，或在全新的原始碼目錄執行 `setup.ps1`。在最終目錄按兩下 `安装Codex插件.vbs`，確認外掛啟用後關閉所有 Codex 視窗再重新開啟。移動目錄或升級前，請先退出並備份 `windows/data`。

Extract the portable package or prepare a fresh checkout with `setup.ps1`. Run `安装Codex插件.vbs` from its permanent folder, enable the plugin, then close and reopen all Codex windows. Exit and back up `windows/data` before moving or upgrading.

The installer generates a private `.mcp.json` with local paths and registers the marketplace through the Codex CLI. The template is a disabled example. A per-user scheduled task starts a window observer at sign-in. Automatic launch requires a Codex window, an enabled plugin and the startup preference.

[Installation, migration and removal](../docs/INSTALL.md) · [Local integration](../BRIDGE.md) · [Privacy](../docs/PRIVACY.md)
