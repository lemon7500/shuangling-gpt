# 安装、迁移与卸载 / 安裝、移轉與解除安裝 / Installation

[简体中文](#简体中文) · [繁體中文](#繁體中文) · [English](#english)

**[Windows v1.10.0](https://github.com/lemon7500/shuangling-gpt/releases/tag/v1.10.0)** · 2026-12-13 · [shuangling-gpt-1.10.0-windows-x64.zip](https://github.com/lemon7500/shuangling-gpt/releases/download/v1.10.0/shuangling-gpt-1.10.0-windows-x64.zip) · [SHA-256](https://github.com/lemon7500/shuangling-gpt/releases/download/v1.10.0/shuangling-gpt-1.10.0-windows-x64.zip.sha256)

## 简体中文

适用于 Windows 10 / 11 x64 和 Codex 桌面版。免安装包内含 22 项动作、Node.js、Electron、编译好的桌宠与观察器、运行依赖及相关许可证。无需另装开发工具。GitHub 的 **Source code** 压缩包只提供源码。

### 首次安装

1. 下载上方 ZIP。可在下载目录运行 `Get-FileHash .\shuangling-gpt-1.10.0-windows-x64.zip -Algorithm SHA256`，与同名 `.zip.sha256` 文件中的摘要核对。
2. 将 ZIP **完整解压**到当前用户可写入且打算长期保留的目录。请从解压后的文件夹运行程序。
3. 双击根目录的 `安装Codex插件.vbs` 或 `Install plugin.vbs`，确认 Codex 中的「霜铃 GPT」已启用。安装程序通过 Codex CLI 注册当前用户的本地插件市场，生成含本机路径的 `.mcp.json`。仓库中的模板仅供参考。
4. 关闭所有 Codex 窗口再打开，无需发消息。右键霜铃，在「总览」选择用量聊天，在「设置」切换界面语言、修改名字或调整动作偏好。「动作」页向下滚动可见 10 项新增的手动动作。

Windows 登录任务只启动观察器。启用插件和自动启动后，检测到 Codex 主窗口才启动霜铃。所有主窗口连续关闭 3 秒后，联动实例会退出。手动退出会在本次 Codex 会话中保持生效。

### 升级或搬移

1. 保存编辑，退出霜铃并关闭所有 Codex 窗口。将原目录的 `windows/data` 完整备份到私人目录。
2. 将新版完整解压到新目录，首次启动前把原数据复制到新目录的 `windows/data`。从 v1.9.2 升级也适用。只复制新动画无法更新菜单。
3. 在新目录重新运行安装入口，更新插件路径和观察器任务。请勿同时运行两套程序。若原插件已明确停用，安装程序会保留停用状态，按需在 Codex 中重新启用。
4. 重新打开 Codex，核对语言、位置、用量聊天、专注进度、手记和书签。原计时会以暂停状态恢复。v1.10.0 还支持从「高级设置」导出 [JSON 备份](COMPANION-DESK.md#备份与恢复)，其范围不含窗口位置。

### 停用与排查

- **停用或卸载**　在霜铃设置中关闭自动启动，再从 Codex 插件管理中停用或移除插件。观察器会停用登录任务。当前实例随 Codex 退出，也可双击 `退出霜铃.vbs`。本地目录和个人数据会保留。
- **无法安装或自动启动**　先运行一次 Codex 桌面版，再检查是否已完整解压、插件与自动启动是否已启用。若本机策略限制当前用户创建计划任务，可双击 `启动霜铃.vbs`。`霜铃设置.vbs` 可打开设置。安装报告 `reports/codex-plugin-install.json` 可能包含本机路径，请仅在本机检查。
- **用量未知**　在「总览」选择有可用记录的主聊天。缺少日志或无法获取账号额度时，对应项目保持未知。切换用量聊天不会切换账号。

[三语免安装包指南](PORTABLE.md) · [隐私与数据](PRIVACY.md#简体中文) · [从源码构建](../README.md#源码安装)

## 繁體中文

適用於 Windows 10 / 11 x64 與 Codex 桌面版。免安裝包內含 22 項動作、Node.js、Electron、已編譯的桌寵與觀察程式、執行所需的相依套件及授權文件。無須另裝開發工具。GitHub 的 **Source code** 壓縮檔只提供原始碼。

### 首次安裝

1. 下載上方 ZIP。可在下載目錄執行 `Get-FileHash .\shuangling-gpt-1.10.0-windows-x64.zip -Algorithm SHA256`，與同名 `.zip.sha256` 檔案中的雜湊值核對。
2. 將 ZIP **完整解壓縮**至目前使用者可寫入且打算長期保留的目錄。請從解壓縮後的資料夾執行程式。
3. 按兩下根目錄的 `安装Codex插件.vbs` 或 `Install plugin.vbs`，確認 Codex 中的「霜铃 GPT」已啟用。安裝程式會透過 Codex CLI 註冊目前使用者的本機外掛程式市集，產生含本機路徑的 `.mcp.json`。儲存庫中的範本僅供參考。
4. 關閉所有 Codex 視窗再開啟，無須傳送訊息。在霜鈴上按右鍵，從「總覽」選擇用量聊天，從「設定」切換介面語言、修改名字或調整動作偏好。在「動作」頁向下捲動可看到 10 項新增的手動動作。

Windows 登入工作只啟動觀察程式。啟用外掛程式及自動啟動後，偵測到 Codex 主視窗才啟動霜鈴。所有主視窗持續關閉 3 秒後，隨 Codex 啟動的霜鈴就會結束執行。手動結束後，本次 Codex 工作階段不會自動重新啟動霜鈴。

### 升級或移轉

1. 儲存編輯，結束霜鈴並關閉所有 Codex 視窗。將原目錄的 `windows/data` 完整備份至私人資料夾。
2. 將新版完整解壓縮至新目錄，首次啟動前把原資料複製到新目錄的 `windows/data`。從 v1.9.2 升級也適用。只複製新動畫無法更新選單。
3. 在新目錄重新執行安裝程式，更新外掛程式路徑與觀察程式的排程工作。請勿同時執行兩套程式。若原外掛程式已明確停用，安裝程式會保留停用狀態，可視需要在 Codex 中重新啟用。
4. 重新開啟 Codex，核對語言、位置、用量聊天、專注進度、手記與書籤。原計時會以暫停狀態復原。v1.10.0 也支援從「進階設定」匯出 [JSON 備份](COMPANION-DESK.md#備份與還原)，其範圍不含視窗位置。

### 停用與疑難排解

- **停用或解除安裝**　在霜鈴設定中關閉自動啟動，再從 Codex 外掛程式管理中停用或移除外掛程式。觀察程式會停用登入工作。目前執行的霜鈴會隨 Codex 結束，也可按兩下 `退出霜铃.vbs`。本機目錄與個人資料會保留。
- **無法安裝或自動啟動**　先執行一次 Codex 桌面版，再檢查是否已完整解壓縮、外掛程式與自動啟動是否已啟用。若本機原則限制目前使用者建立排程工作，可按兩下 `启动霜铃.vbs`。`霜铃设置.vbs` 可開啟設定。安裝報告 `reports/codex-plugin-install.json` 可能含有本機路徑，請只在本機檢查。
- **用量未知**　在「總覽」選擇有可用記錄的主聊天。缺少記錄檔或無法取得帳號額度時，對應項目會保持未知。切換用量聊天不會切換帳號。

[三語免安裝包指南](PORTABLE.md) · [隱私與資料](PRIVACY.md#繁體中文) · [從原始碼建置](i18n/README.zh-TW.md#原始碼安裝)

## English

Use Windows 10 or 11 x64 with the Codex desktop app. The portable package includes 22 menu actions, Node.js, Electron, the compiled desktop host and observer, production dependencies and licenses. No development tools are required. GitHub's **Source code** archives omit the portable runtime.

### Portable installation (recommended)

1. Download the ZIP above. To verify it, run `Get-FileHash .\shuangling-gpt-1.10.0-windows-x64.zip -Algorithm SHA256` in PowerShell from the download folder. Compare the hash with the digest in the matching `.zip.sha256` file.
2. **Extract the entire ZIP** to a permanent folder you can write to. Run the installer from the extracted folder.
3. Double-click `Install plugin.vbs` or `安装Codex插件.vbs` at the root. Check that **霜铃 GPT** is enabled in Codex. The installer uses the Codex CLI to register a local marketplace for the current Windows user and generate a private `.mcp.json` with local paths. The repository template is a disabled example.
4. Close every Codex window and reopen Codex. No message or plugin call is required. Right-click Shuangling and select a usage chat in **Overview**. In **设置** (Settings), choose English, change her name or adjust action preferences. Scroll down in **Actions** to find the ten new on-demand clips.

Signing into Windows starts only the scheduled observer. With the plugin and automatic launch enabled, the observer starts Shuangling when it detects a Codex main window. Closing all main windows for three seconds ends the managed session. Quitting manually suppresses relaunch for the rest of that Codex session.

### Move or upgrade

1. Save edits, quit Shuangling and close every Codex window. Back up the original `windows/data` directory to a private location outside Git.
2. Extract the entire new package into a fresh folder. Copy your original data to `windows/data` in that folder before first launch. These steps also work for v1.9.2 upgrades. Copying only the new clips cannot update the menu.
3. Run the installer from the final folder to update plugin paths and the observer task. Keep only one installation running at a time. The installer checks marketplace ownership, attempts rollback after a partial failure and respects an explicitly disabled plugin. Re-enable it in Codex if appropriate.
4. Reopen Codex and verify your language, position, usage chat, focus progress, journal and bookmarks. An active timer returns paused. Version 1.10.0 also offers [JSON backups](COMPANION-DESK.md#backup-and-restore) in **Advanced settings**. They exclude window position.

### Disable or uninstall

Turn off automatic launch in Settings, then use Codex's plugin manager to disable or remove **霜铃 GPT**. The observer disables its login task. A managed instance exits when Codex closes. Double-click `退出霜铃.vbs` to quit immediately. The folder and your local data remain in place.

### Troubleshooting

- **Installation or startup fails** · Launch the installed Codex desktop app once so the installer can locate its CLI. Check that the ZIP was fully extracted and the plugin and automatic launch are enabled. The installer runs as the current user without administrator privileges. If local policy restricts scheduled tasks, double-click `启动霜铃.vbs` for manual startup. Use `霜铃设置.vbs` for settings. Inspect `reports/codex-plugin-install.json` locally because it may contain private paths.
- **Unknown usage** · Choose a local root chat with readable records in **Overview**. Missing logs or unavailable native quota reads leave the corresponding fields unknown. Switching the usage chat doesn't change the signed-in account.

[Portable guide](PORTABLE.md) · [Privacy and data](PRIVACY.md#english) · [Build from source](i18n/README.en.md#build-from-source)

### Prepare from source (developers)

Use a fresh checkout of tag `v1.10.0` or extract the corresponding source archive. Keep the action registry, animation files and desktop host together. Run `powershell -NoProfile -ExecutionPolicy Bypass -File .\setup.ps1 -Plan` in the root directory to preview setup without writes or downloads. Remove `-Plan` to download and verify Node.js 24.19.0 and Electron 43.2.0, install locked dependencies, build the standalone host and compile the observer. Then run the root plugin installer.

Setup leaves plugin registration and startup to you. It refuses an existing `node_modules` directory, preserves runtime archives and earlier installations, and keeps the download cache available after a network failure.
