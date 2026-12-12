# 隐私与本地数据 / 隱私與本機資料 / Privacy and local data

[简体中文](#简体中文) · [繁體中文](#繁體中文) · [English](#english)

## 简体中文

霜铃在 Windows 本机运行。任务联动、桌面动画和日记生成不创建模型任务，无需额外 API Key。项目不提供分析追踪或对话上传服务。以下说明涵盖 Windows v1.10.0 的本地存储、Markdown 导出和 JSON 备份与恢复。

### 读取哪些数据

| 功能 | 来源与用途 |
| --- | --- |
| 随 Codex 启停 | 观察器检查进程、应用包身份及主窗口是否存在，并据插件状态和偏好决定是否启动。它不读取聊天正文。 |
| 任务状态 | 从本机 Codex 主聊天日志识别指定事件。解析时可能遇到包含对话字段的记录，集成层不会将正文写入状态、另行保存或传输。 |
| 聊天用量 | 使用本机聊天与项目名称供选择，再读取所选聊天的数字采样。上下文来自最近一次请求，累计 token 属于所选聊天。切换用量聊天不改变全局任务联动或账号额度。 |
| 账号额度 | 通过 Codex 原生客户端查询当前账号。登录变更检测仅使用认证文件的版本元数据。凭据处理与可能联网的额度查询由 Codex 完成，面板仅接收套餐、额度窗口、时间与百分比等已筛选字段。 |

从源码安装时，安装脚本会从 Node.js、Electron 官方发行渠道及 npm 下载依赖。桌面工具通过受限的 Electron 主进程接口访问经过鉴权的本机服务。工具页只获得所需的数据快照和固定操作，不会收到接口凭据、文件路径或任意网络请求权限。

### 在哪里保存

默认数据目录为 `windows/data/`。若另行指定了数据目录，下列路径均相对于该目录。**本机文件未加密**，请将整个目录视为私人数据。

- **配置和日志**　包括语言、角色名字、动作与陪伴偏好、用量聊天选择、会话状态、本机服务连接信息和运行日志。数据目录、生成的 MCP 路径清单、运行时、依赖缓存及安装报告已由 Git 忽略。分享诊断资料前仍需检查内容。
- **`desk.json`**　保存专注时长、状态及进度，短篇已读、收藏与阅读位置，已保存的书签正文、置顶和归档状态、时间戳及日记。书签只保存主动提交的纯文本，手动粘贴的隐私信息也会一并保存。未提交的书签草稿不写入此文件。工具不从剪贴板、网页或聊天自动摘录，也不会自动打开文本中的链接。
- **我们的日常**　记录与轻提示默认开启，可分别关闭。仅从启用时开始记录，不回填历史。关闭记录会停止新采集、日记生成和提示，保留旧页。仅关闭提示则继续记录。

日常记录包括完成的专注次数与分钟数、用于区分已结束主聊天轮次的散列值、主动标记的书签片段、随记、回应、手改正文、日期及提示记录。该记录不含原始聊天或轮次编号、路径或自动提取的对话正文。主动翻阅和收藏短篇可成为片段。已确认的轻点和拖动按每天每类合并，不记录坐标、轨迹、逐次点击或初始化与自动动作。六篇故事及霜铃在日记中的反应来自本地预写文案，无法据此判断用户的情绪或工作内容。

### 清理引用与备份

- 手记最多 365 页，`desk.json` 上限为 8 MiB。达到上限不会自动淘汰旧页。删除书签时默认清理关联引用，可在确认时选择保留。修改或清除随记、回应会更新关联的自动段落。手改正文保留其他文字，仅将匹配的直接引用替换为「…」。独立回应或自行改写的转述需要手动修改。
- **Markdown** 会包含筛选出的日记、回应和片段，也可能包含符合条件的书签及关联日期。未筛选时可能包含已归档的书签。分享前请检查完整文件。
- **JSON 用户备份** 包含桌面工具数据、语言、角色名字、自主陪伴与动作偏好，以及所选用量聊天的标识（如有）。不包含登录凭据、Codex 对话记录、动画或窗口位置。还原会替换相应数据，具体操作见[桌面工具指南](COMPANION-DESK.md)。
- 旧版数据首次迁移会保留 `desk-before-memories-v2-*.json`。恢复前的副本包括 `backups/shuangling-before-restore-*.json` 与 `desk-before-restore-*.json`。本机副本和已导出的文件可能保留后来删改的文字，不会随当前手记同步更新。移动整个目录前请先退出霜铃。

## 繁體中文

霜鈴在 Windows 本機執行。任務連動、桌面動畫與日記產生過程不會建立模型任務，無須額外 API Key。專案不提供分析追蹤或對話上傳服務。以下說明涵蓋 Windows v1.10.0 的本機儲存、Markdown 匯出與 JSON 備份及還原。

### 讀取哪些資料

| 功能 | 來源與用途 |
| --- | --- |
| 隨 Codex 啟動與結束 | 觀察器檢查處理程序、應用程式套件識別及主視窗是否存在，再依外掛程式狀態與偏好決定是否啟動。它不讀取聊天內容。 |
| 任務狀態 | 從本機 Codex 主聊天記錄辨識指定事件。解析時可能遇到含有對話欄位的記錄，整合程式不會將對話內容寫入狀態、另行儲存或傳輸。 |
| 聊天用量 | 使用本機聊天與專案名稱供選擇，再讀取所選聊天的取樣數值。上下文來自最近一次請求，累計 token 屬於所選聊天。切換用量聊天不影響全域任務連動或帳號額度。 |
| 帳號額度 | 透過 Codex 原生用戶端查詢目前帳號。登入變更偵測僅使用驗證檔案的版本中繼資料。憑證處理與可能連網的額度查詢皆由 Codex 完成，面板僅接收方案、額度週期、時間及百分比等經過篩選的欄位。 |

從原始碼安裝時，安裝指令碼會從 Node.js、Electron 官方發行管道及 npm 下載相依套件。桌面工具透過受限的 Electron 主程序介面存取需要驗證的本機服務。工具頁只取得必要的資料快照與固定操作，不會收到介面憑證、檔案路徑或任意網路請求權限。

### 儲存位置

預設資料目錄為 `windows/data/`。若另行指定資料目錄，下列路徑皆相對於該目錄。**本機檔案未加密**，請將整個目錄視為私人資料。

- **設定與記錄檔**　包括語言、角色名字、動作與陪伴偏好、用量聊天選擇、工作階段狀態、本機服務連線資訊及執行記錄。資料目錄、產生的 MCP 路徑清單、執行環境、相依套件快取及安裝報告已由 Git 忽略。分享診斷資料前仍須檢查內容。
- **`desk.json`**　儲存專注時間、狀態及進度，短篇已讀、收藏與閱讀位置，已儲存的書籤內容、置頂和封存狀態、時間戳記及日記。書籤只儲存主動提交的純文字，手動貼上的私人資訊也會一併儲存。未提交的書籤草稿不寫入此檔案。工具不會從剪貼簿、網頁或聊天自動摘錄，也不會自動開啟文字中的連結。
- **我們的日常**　記錄與輕提示預設開啟，可分別關閉。僅從啟用時開始記錄，不回填歷史。關閉記錄會停止新蒐集、產生日記及提示，保留舊頁。只關閉提示則繼續記錄。

日常記錄包括完成的專注次數與分鐘數、用來區分已結束主聊天回合的雜湊值、主動標記的書籤片段、隨記、回應、手改內文、日期及提示記錄。該記錄不含原始聊天或回合識別碼、路徑或自動擷取的對話內容。主動翻閱與收藏短篇可成為片段。已確認的輕點和拖曳依每天每類合併，不記錄座標、軌跡、逐次點擊、初始化或自動動作。六篇故事及霜鈴在日記中的反應來自本機預寫文案，無法據此判斷使用者的情緒或工作內容。

### 清理引用與備份

- 手記最多 365 頁，`desk.json` 上限為 8 MiB。達到上限時不會自動移除舊頁。刪除書籤時預設清理關聯引用，可於確認時選擇保留。修改或清除隨記、回應會更新關聯的自動段落。手改內文保留其他文字，僅將符合的直接引用替換為「…」。獨立回應或自行改寫的轉述需手動修改。
- **Markdown** 會包含篩選出的日記、回應和片段，也可能包含符合條件的書籤及關聯日期。未篩選時可能包含已封存的書籤。分享前請檢查完整檔案。
- **JSON 使用者備份** 包含桌面工具資料、語言、角色名字、自主陪伴與動作偏好，以及所選用量聊天的識別碼（如有）。不包含登入憑證、Codex 對話記錄、動畫或視窗位置。還原會取代相應資料，操作方式詳見[桌面工具指南](COMPANION-DESK.md)。
- 舊版資料首次移轉會保留 `desk-before-memories-v2-*.json`。還原前的副本包括 `backups/shuangling-before-restore-*.json` 與 `desk-before-restore-*.json`。本機副本及已匯出的檔案可能保留後來刪改的文字，不會隨目前手記同步更新。移動整個目錄前請先結束霜鈴。

## English

Shuangling runs locally on Windows. Task sync, animations and journal entries require no additional API key or model requests. The project adds no analytics or conversation upload service. This guide covers local storage, Markdown exports and JSON backup and restore in Windows v1.10.0.

### What the app reads

| Feature | Source and purpose |
| --- | --- |
| Start and stop with Codex | The observer checks process and package identity, main-window presence, plugin status and preferences. It does not read conversations. |
| Task state | The integration recognizes specific events in local Codex root-chat logs. The parser can encounter records with conversation fields. It does not retain message bodies in state, save them separately or transmit them. |
| Chat usage | Local chat and project names populate the selector. Context comes from the latest sampled request and cumulative tokens belong to the selected chat. Changing the selection leaves application-wide task sync and account quota unchanged. |
| Account quota | The native Codex client provides current-account data. Sign-in change detection uses only authentication file version metadata. Codex handles credentials and any network requests to its quota service. The panel receives filtered fields such as plan, quota windows, timestamps and percentages. |

When installing from source, the setup script downloads dependencies from the official Node.js and Electron distribution channels and npm. The tools use a restricted Electron main-process bridge to an authenticated local service. The tools window receives bounded snapshots and fixed commands. It has no endpoint credentials, filesystem paths or general network request capability.

### Where data lives

The default data directory is `windows/data/`. If you configured a different directory, the paths below are relative to it. **Local files are unencrypted.** Treat the entire directory as private.

- **Settings and logs** include the language, companion name, action and ambient preferences, usage chat selection, session state, local connection information and runtime logs. Git ignores the data directory, generated MCP path manifest, runtimes, dependency caches and installation reports. Inspect diagnostic files before sharing.
- **`desk.json`** stores timer durations, status and checkpoints, story read flags, favorites, reading positions, saved bookmarks, pin and archive flags, timestamps and journal entries. Bookmarks contain the plain text you save, including anything private you paste. Unsaved bookmark drafts stay out of this file. The tools do not collect text from the clipboard, webpages or conversations to fill bookmarks or open links automatically.
- **Our days together** enables recording and gentle reminders by default. Collection starts when enabled, without reconstructing earlier history. Turning off recording stops collection, new entries and reminders while keeping existing pages. Turning off reminders alone leaves recording active.

The journal stores completed focus counts and minutes, hashes to deduplicate completed root-chat turns, selected bookmark excerpts, saved moments, replies, edits, dates and reminder history. This journal record excludes raw chat and turn identifiers, paths and automatically extracted conversation text. Opening or favoriting stories can contribute to entries. Confirmed taps and drags are grouped by kind per day. The journal excludes coordinates, motion paths, individual click histories, initialization and automatic actions. The six stories and Shuangling's reactions draw on local, prewritten text. The app does not infer your mood or work content.

### Removing quotes and managing backups

- The journal holds up to 365 pages. The `desk.json` limit is 8 MiB. Reaching either limit never evicts older pages automatically. Deleting a bookmark removes tracked quotes by default, with an option to keep them. Editing or clearing a moment or reply updates related automatic passages. In hand-edited prose, matching direct quotes become “…” while unrelated wording stays intact. Edit independent replies and paraphrases yourself.
- **Markdown exports** can include matching entries, replies, fragments, bookmarks and linked dates. An unfiltered export may contain archived bookmarks. Check the entire file before sharing.
- **JSON user backups** contain tool data, language, companion name, ambient and action preferences, and the selected usage chat identifier if present. They exclude credentials, Codex conversation logs, animations and window position. Restoring replaces the covered data. See the [desktop tools guide](COMPANION-DESK.md).
- The first migration of an older journal keeps `desk-before-memories-v2-*.json`. Restore operations keep safety copies in `backups/shuangling-before-restore-*.json` and `desk-before-restore-*.json`. Local copies and exported files can retain older text after edits or deletions. Quit Shuangling before moving the entire directory.
