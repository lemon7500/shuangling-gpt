# 霜铃 GPT v1.10.0 · Windows x64

[简体中文](#简体中文) · [繁體中文](#繁體中文) · [English](#english)

[**shuangling-gpt-1.10.0-windows-x64.zip**](https://github.com/lemon7500/shuangling-gpt/releases/download/v1.10.0/shuangling-gpt-1.10.0-windows-x64.zip) · [shuangling-gpt-1.10.0-windows-x64.zip.sha256](https://github.com/lemon7500/shuangling-gpt/releases/download/v1.10.0/shuangling-gpt-1.10.0-windows-x64.zip.sha256) · [Release](releases/v1.10.0.md)

| 简体中文 | 繁體中文 | English | 中文入口 | English shortcut |
| --- | --- | --- | --- | --- |
| 安装本地插件 | 安裝本機外掛程式 | Install the local plugin | `安装Codex插件.vbs` | `Install plugin.vbs` |
| 手动启动 | 手動啟動 | Start manually | `启动霜铃.vbs` | `Start Pet.vbs` |
| 高级设置 | 進階設定 | Advanced settings | `霜铃设置.vbs` | `Settings.vbs` |
| 完整退出 | 完全結束 | Quit Shuangling | `退出霜铃.vbs` | `Exit Pet.vbs` |

## 简体中文

适用于 **Windows 10 / 11 x64**。免安装包已包含 Node.js、Electron、桌宠程序和运行依赖，无需编译。联动需要已安装并登录的 Codex 桌面版。上表每行的两个文件作用相同，任选其一即可。

### 首次安装

1. 选择上方以 `windows-x64.zip` 结尾的附件。GitHub 的 **Source code** 压缩包不含运行环境。可将 ZIP 和校验文件下载至同一文件夹，按[校验步骤](#sha-256)核对。
2. 将整个 ZIP 解压到当前用户可写、准备长期保留的目录。打开含有 `START-HERE.txt` 的文件夹，所有入口都在这里。请勿在压缩包预览中运行。
3. 双击 `安装Codex插件.vbs`。安装器为当前用户注册本地插件并写入解压后的路径。在 Codex 中确认「霜铃 GPT」已启用。
4. 保存工作，关闭所有 Codex 窗口后重新打开。无需发消息。右键霜铃，在「设置」顶部切换简体、繁体或英语。

### 从旧版迁移

1. 保存手记和书签的编辑，双击旧版的 `退出霜铃.vbs`，再关闭所有 Codex 窗口。保持两份程序都已退出。
2. 把旧版的整个 `windows/data` 备份到私人目录。将新版解压至**新文件夹**，保留旧安装和原始备份。
3. 首次启动前，将备份复制到新版的 `windows/data`，避免多套一层 `data`。只迁移数据目录，保留新版的启动器、插件模板与动画文件。
4. 即使插件仍在列表里，也请从新目录运行安装入口，确认插件和自动启动开关，再打开 Codex。核对位置、语言、所选用量聊天、手记和书签。计时器恢复为暂停，按需继续。

### 使用与排查

- **动作**　右键打开「动作」，向下滚动查看全部 22 项。新增十项仅供点播。可分别设置看书、侧望和舒翼的频率。手动接管后在「总览」选择「恢复联动」。
- **手记**　在「我们的日常」记录小事、按日期和书签回看或导出 Markdown。高级设置的 JSON 备份用于恢复工具数据及部分偏好，不包含窗口位置。确认恢复会替换对应数据。请私下保管导出文件和 `windows/data`。
- **没有自动出现**　检查插件和「随 Codex 自动启动」。Windows 登录时只启动观察器。所有 Codex 窗口关闭约三秒后，联动实例退出。手动退出会抑制当前会话的自动启动。若系统策略限制计划任务，可双击 `启动霜铃.vbs`。
- **移动或停用**　移动文件夹后，从新位置重新安装插件。要停用联动，关闭自动启动，再到 Codex 停用或卸载插件。卸载不会清理个人数据。

[手记与专注](COMPANION-DESK.md) · [隐私说明](PRIVACY.md) · [更新记录](CHANGELOG.md)

## 繁體中文

適用於 **Windows 10 / 11 x64**。免安裝包已包含 Node.js、Electron、桌寵程式和執行所需的相依套件，無須編譯。連動需要已安裝並登入的 Codex 桌面版。上表每列的兩個檔案功能相同，擇一即可。

### 首次安裝

1. 選擇上方以 `windows-x64.zip` 結尾的附件。GitHub 的 **Source code** 壓縮檔不含執行環境。可將 ZIP 和驗證檔下載到同一個資料夾，依[驗證步驟](#sha-256)核對。
2. 將整個 ZIP 解壓縮至目前使用者可寫入、準備長期保留的目錄。開啟含有 `START-HERE.txt` 的資料夾，所有啟動檔都在這裡。請勿在壓縮檔預覽中執行。
3. 按兩下 `安装Codex插件.vbs`。安裝程式會為目前使用者註冊本機外掛程式，並寫入解壓縮後的路徑。請在 Codex 確認「霜铃 GPT」已啟用。
4. 儲存工作，關閉所有 Codex 視窗後重新開啟。無須傳送訊息。在霜鈴上按右鍵，即可從「設定」頂端切換簡體、繁體或英語。

### 從舊版移轉

1. 儲存手記與書籤的編輯，按兩下舊版的 `退出霜铃.vbs`，再關閉所有 Codex 視窗。確保兩個版本都已結束執行。
2. 將舊版的整個 `windows/data` 備份到私人目錄。將新版解壓縮至**新資料夾**，保留舊版安裝和原始備份。
3. 首次啟動前，將備份複製到新版的 `windows/data`，避免多出一層 `data`。只移轉資料目錄，保留新版的啟動程式、外掛程式範本與動畫檔案。
4. 即使外掛程式仍在清單中，也請從新目錄執行安裝程式，確認外掛程式和自動啟動設定，再開啟 Codex。核對位置、語言、所選用量聊天、手記和書籤。計時器會以暫停狀態還原，可自行繼續。

### 使用與疑難排解

- **動作**　按右鍵開啟「動作」，向下捲動即可查看全部 22 項。新增十項僅供點播。可分別設定看書、側望和舒翼的頻率。手動接管後，在「總覽」選擇「恢復連動」。
- **手記**　在「我們的日常」記錄小事、依日期和書籤回顧或匯出 Markdown。進階設定的 JSON 備份可還原工具資料及部分偏好設定，不包含視窗位置。確認還原將取代對應資料。請妥善保管匯出檔案與 `windows/data`。
- **未自動出現**　檢查外掛程式及「隨 Codex 自動啟動」。登入 Windows 時只啟動觀察程式。所有 Codex 視窗關閉約三秒後，連動的霜鈴會結束執行。手動結束後，同一工作階段不會再次自動啟動。若系統原則限制排程工作，可按兩下 `启动霜铃.vbs`。
- **移動或停用**　移動資料夾後，請從新位置重新安裝外掛程式。要停用連動，請先關閉自動啟動，再到 Codex 停用或移除外掛程式。移除不會清除個人資料。

[手記與專注](COMPANION-DESK.md) · [隱私權說明](PRIVACY.md) · [更新紀錄](CHANGELOG.md)

## English

For **Windows 10 / 11 x64**. The portable ZIP includes Node.js, Electron, the desktop companion and its runtime dependencies. No compilation is required. For task sync, install and sign in to Codex desktop. The two filenames in each row above perform the same action. Choose either one.

### First install

1. Download the attachment ending in `windows-x64.zip`. GitHub's **Source code** archives omit the runtime. To [verify the download](#sha-256), save the ZIP and checksum file in the same folder.
2. Extract the entire archive to a permanent folder you can write to. All shortcuts sit alongside `START-HERE.txt`. Avoid launching them inside the ZIP preview.
3. Double-click `Install plugin.vbs`. The installer registers the local plugin for your Windows account and sets its paths to the extracted folder. Check that **霜铃 GPT** is enabled in Codex.
4. Save your work, close every Codex window and reopen Codex. No chat message is needed. Right-click Shuangling and choose a language at the top of **Settings**.

### Upgrade from an earlier version

1. Save any journal and bookmark edits, double-click `Exit Pet.vbs` in the old installation and close all Codex windows. Keep both versions closed during migration.
2. Make a private backup of the entire old `windows/data` folder. Extract the new ZIP to a **separate folder**. Keep the old installation and your original backup intact.
3. Before first launch, copy the backup to `windows/data` in the new folder. Avoid nesting another `data` folder inside it. Migrate only this data directory, keeping the new launchers, plugin template and animations.
4. Run the installer from the new location even if the plugin is still listed. Check the plugin and auto-start settings, then reopen Codex. Verify the position, language, selected usage chat, journal and bookmarks. Timers resume paused until you continue them.

### Usage and troubleshooting

- **Actions** · Right-click and open **Actions**. Scroll to see all 22 choices. The ten additions play only on request. Adjust how often she reads, glances or stretches independently. After manual control, choose **Overview → Resume sync**.
- **Journal** · In **Our days together**, save moments, browse by date or bookmark and export Markdown. The JSON backup in advanced settings restores tool data and selected preferences. It excludes window position. Confirming a restore replaces the covered data. Keep exports and `windows/data` private.
- **No automatic launch** · Check the plugin and auto-start switch. Only the observer starts at Windows sign-in. The managed companion exits about three seconds after all Codex windows close. A manual exit suppresses automatic launch for that session. If Windows policy restricts scheduled tasks, double-click `Start Pet.vbs`.
- **Move or disable** · After moving the folder, reinstall the plugin from its new location. To disable sync, turn off auto-start, then disable or remove the plugin in Codex. Removal leaves your local data in place.

[Journal and focus](COMPANION-DESK.md) · [Privacy](PRIVACY.md) · [Changelog](CHANGELOG.md)

## SHA-256

在下载目录打开 PowerShell，两份文件齐全时运行。结果为 `True` 表示一致。若为 `False` 或报错，请勿运行压缩包中的程序。

在下載目錄開啟 PowerShell，確認兩個檔案齊全後執行。結果為 `True` 表示相符。若為 `False` 或發生錯誤，請勿執行壓縮檔內的程式。

Open PowerShell in the folder containing both downloads. Proceed only if the result is `True`. Stop on `False` or any error.

```powershell
$zip = 'shuangling-gpt-1.10.0-windows-x64.zip'
$expected = ((Get-Content -LiteralPath "$zip.sha256" -Raw).Trim() -split '\s+')[0]
(Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash -eq $expected
```

## 署名与许可 · 署名與授權 · Credits and licenses

- **原始参考图 / 原始參考圖 / Original reference artwork** · Bilibili [@ZipZipPipe](https://space.bilibili.com/4168597)
- **角色美术仅限非商业使用。角色美術僅限非商業使用。Character artwork is for non-commercial use only.** [ASSETS](../ASSETS.md) · [NOTICE](../NOTICE.md)
- **代码 / 程式碼 / Code** · [MIT](../LICENSE) · [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet) ([upstream license](../vendor/dsh-pet/LICENSE))
- **字体 / 字型 / Font** · LXGW WenKai 1.530 · [SIL OFL 1.1](../vendor/dsh-pet/runtime/electron-helper/fonts/wenkai/OFL.txt)
