# Changelog

## 1.10.0 — Action library and journal tools (2026-12-13)

[Windows x64 · Release](releases/v1.10.0.md) · [安装与升级 / 安裝與升級 / Install and upgrade](PORTABLE.md)

### 简体中文

- **动作库**　新增 10 个仅手动点播的动作，菜单从 12 项扩展至 22 项。保留原有 18 份 WebM。共 28 份文件，含 3 段经典变体和 3 段拖拽动画。发布包校验完整清单和文件哈希。运行时会跳过校验失败的新增动作。
- **个性化**　可自定义角色名字，分别调整翻看见闻、侧望微光和轻舒双翼的频率，为思考、检查和等待选择版本偏好。两个版本都可用时，连续点播同一动作最多连续两次选中同一版本。
- **我们的日常**　新增「记一件小事」，每天最多五条，每条最多 240 字符。新日记以霜铃的视角串起随记、回应和书签进展，保留旧页与手改正文。支持按关键词、日期或书签查找日记，以及导出筛选后的 Markdown。
- **数据管理**　高级设置新增本机 JSON 备份、预览与恢复。确认后先保存安全副本，再替换备份覆盖的工具数据和偏好。跨版本保留窗口位置时，请按免安装包指南迁移完整的 `windows/data`。

### 繁體中文

- **動作庫**　新增 10 個僅供手動點播的動作，選單從 12 項擴充至 22 項。保留原有 18 份 WebM。共 28 份檔案，含 3 段經典變體與 3 段拖曳動畫。封裝時驗證完整清單與檔案雜湊值。執行時會略過驗證失敗的新增動作。
- **個人化**　可自訂角色名字，分別調整翻看見聞、側望微光與輕舒雙翼的頻率，並為思考、檢查及等待選擇版本偏好。兩個版本都可用時，連續點播同一動作最多連續兩次選中相同版本。
- **我們的日常**　新增「記一件小事」，每天最多五則，每則最多 240 字元。新日記以霜鈴的視角串起隨記、回應與書籤進展，保留舊頁和手動修改的內文。可依關鍵字、日期或書籤搜尋日記，並將篩選結果匯出為 Markdown。
- **資料管理**　進階設定新增本機 JSON 備份、預覽與還原。確認後先保留安全副本，再取代備份涵蓋的工具資料與偏好設定。若要在升級時保留視窗位置，請依免安裝包指南移轉完整的 `windows/data`。

### English

- **Action library** · Ten on-demand additions bring the menu from 12 to 22 actions. The 18 original WebM files stay unchanged. The 28 files include three classic variants and three drag clips. Packaging checks the full inventory and file hashes. At runtime, an additional clip that fails validation is skipped individually.
- **Personalization** · Set a companion name, adjust how often Shuangling reads, glances or stretches, and choose version preferences for Thinking, Reviewing and Waiting. When both versions are available, repeated requests for the same action use one version at most twice in a row.
- **Our days together** · Save up to five moments per day, each up to 240 characters. New entries tell the story of moments, replies and bookmark updates in Shuangling's voice. Existing pages and edits stay intact. Search by keyword, date or bookmark and export the filtered results as Markdown.
- **Data controls** · Advanced settings now offer local JSON backup, preview and restore. Confirming a restore saves a safety copy before replacing the covered tool data and preferences. To retain window position across upgrades, follow the portable guide and migrate the entire `windows/data` folder.

**原始参考图 / 原始參考圖 / Original reference artwork** · Bilibili [@ZipZipPipe](https://space.bilibili.com/4168597) · [美术仅限非商用 / 美術僅限非商用 / Non-commercial artwork](../ASSETS.md) · [MIT](../LICENSE) · [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet) ([license](../vendor/dsh-pet/LICENSE)) · [LXGW WenKai 1.530 · OFL-1.1](../vendor/dsh-pet/runtime/electron-helper/fonts/wenkai/OFL.txt)

## 1.9.2 — Compact captions and long-notice layout (2026-11-05)

### 简体中文

- 缩小提示纸卡的宽度、内边距、雪花印记与圆角，并略微缩小文字；保留现有字体、霜白淡紫配色和完成文案。
- 长句按可用空间换行；小尺寸角色或屏幕边缘空间不足时，仅临时调整当前提示字号并重新定位，修复长提示的裁切问题，不改变角色窗口或个人字号设置。
- 切换到短提示或用量气泡时还原临时字号，用量信息保留原有完整布局。简体、繁体和英语沿用相同规则。
- 保留中文双击安装入口的原始编码，防止源码导出时换行转换损坏。
- 保留现有设置、语言、所选用量聊天、手记、日常、书签与全部动画文件；不新增生成素材。代码 MIT、字体 OFL-1.1 与 @ZipZipPipe 原参考图衍生美术的非商业许可分别保留。

### 繁體中文

- 縮小提示紙卡的寬度、內距、雪花印記與圓角，並略微縮小文字；保留既有字型、霜白淡紫配色及完成文案。
- 長句依可用空間換行；小尺寸角色或螢幕邊緣空間不足時，僅暫時調整目前提示字級並重新定位，修復長提示的裁切問題，不改變角色視窗或個人字級設定。
- 切換至短提示或用量氣泡時還原暫時字級，用量資訊保留原有完整版面。簡體、繁體及英語沿用相同規則。
- 保留中文雙擊安裝入口的原始編碼，避免匯出原始碼時的換行轉換造成損壞。
- 保留既有設定、語言、所選用量聊天、手記、日常、書籤與全部動畫檔案，不新增生成素材。程式碼 MIT、字型 OFL-1.1 與 @ZipZipPipe 原參考圖衍生美術的非商業許可分別保留。

### English

- Reduce caption-card width, padding, snowflake decoration, corner radius and text size while retaining the existing font, frost-white and lilac palette, and completion lines.
- Wrap long notices within the available space. When space is tight around a small character or screen edge, temporarily adjust only the current notice's text size and reposition it, fixing clipping in supported notices without changing the character window or personal font preferences.
- Clear the temporary text size when switching to a short notice or usage bubble. Keep the usage bubble's complete layout and use the same rules for Simplified Chinese, Traditional Chinese and English.
- Preserve the Chinese double-click installer's original encoding so line-ending conversion during source export cannot corrupt it.
- Preserve preferences, language, selected usage chat, journals, shared days, bookmarks and every animation file. No new generated media is included. Retain MIT for code, OFL-1.1 for fonts and the separate noncommercial permission for artwork adapted from @ZipZipPipe's original reference.

See the [trilingual release notes](releases/v1.9.2.md) for installation, migration and credits.

## 1.9.1 — Frost note cards, WenKai and consistent icons (2026-10-31)

### 简体中文

- 提示气泡改为霜白淡紫纸卡，增加细边框、雪花印记与更从容的阅读时间；仅调整气泡，不改变角色窗口、位置或动画。
- 离线随附 LXGW 的霞鹜文楷 1.530 原版，提示与短标签覆盖简体、繁体、英语；正文与用户输入保留系统字体及缺字回退。字体加载完成后重新定位可见提示，用量气泡保留原有完整布局。
- 每种语言加入六条完成短句，按顺序轮换、不紧邻重复；保留已有事件去重及隐藏、暂停、手动接管优先规则，不新增动作或声称任务已通过验收。
- 面板和小工具采用统一线条图标，保留按钮翻译、无障碍名称和既有操作。
- 修复专注、霜铃手记、我的书签首次点击后未显示的问题；工具就绪后再交接菜单，并确认窗口可见，首次启动即可打开对应页面。
- 每次有效左键按下即时产生短暂 Q 弹反馈，不再等待视频解码或较长陪伴动作的冷却；拖拽或取消时正确复位，同一次点击不重复触发回弹，较长动作的原有节奏保留。
- 延用 1.9.0 已接纳的全部动画文件及媒体版本记录。代码 MIT、字体 OFL-1.1 和 @ZipZipPipe 原参考图衍生美术的非商业许可分别保留。

### 繁體中文

- 提示氣泡改為霜白淡紫紙卡，加入細邊框、雪花印記及更從容的閱讀時間；僅調整氣泡，不改變角色視窗、位置或動畫。
- 離線隨附 LXGW 的霞鶩文楷 1.530 原版，提示與短標籤涵蓋簡體、繁體、英語；內文及使用者輸入保留系統字型與缺字後備。字型載入完成後重新定位可見提示，用量氣泡保留原有完整版面。
- 每種語言加入六句完成短句，依序輪替、不連續重複；保留既有事件去重及隱藏、暫停、手動接管優先規則，不新增動作或宣稱工作已通過驗收。
- 面板及小工具採用統一線條圖示，保留按鈕翻譯、無障礙名稱與既有操作。
- 修復專注、霜鈴手記、我的書籤首次點選後未顯示的問題；工具就緒後才交接選單並確認視窗可見，首次啟動即可開啟對應頁面。
- 每次有效左鍵按下即時產生短暫 Q 彈回饋，不再等待影片解碼或較長陪伴動作的冷卻；拖曳或取消時正確復位，同一次點選不重複觸發回彈，較長動作的原有節奏保留。
- 沿用 1.9.0 已接納的全部動畫檔案及媒體版本紀錄。程式碼 MIT、字型 OFL-1.1 與 @ZipZipPipe 原參考圖衍生美術的非商業許可分別保留。

### English

- Restyle captions as frost-white and lilac note cards with a fine border, snowflake seal and more reading time. Only the caption changes; the character window, position and animations retain their existing behavior.
- Bundle LXGW's original WenKai 1.530 offline font for captions and short labels in Simplified Chinese, Traditional Chinese and English. Long text and user input retain system fonts and missing-glyph fallbacks. Reposition visible captions when fonts finish loading and retain the usage bubble's complete layout.
- Rotate six completion lines per language without immediate repetition. Preserve event deduplication and the priority of hiding, pause and manual control, without introducing another animation or claiming that a task passed verification.
- Use consistent line icons across the control panel and tools, preserving translated labels, accessible names and existing operations.
- Fix focus, journal and bookmark windows failing to appear on their first click. Hand off the menu after the tool is ready and confirm window visibility so a cold launch opens the requested page.
- Give every valid left-button press an immediate, brief springy response, without waiting for video decoding or the longer companion gesture cooldown. Restore the pose on dragging or cancellation, avoid a second bounce for the same click and retain the existing pace of longer gestures.
- Retain all accepted 1.9.0 animation files and media-version records. Preserve MIT for code, OFL-1.1 for fonts and the separate noncommercial permission for artwork adapted from @ZipZipPipe's original reference.

See the [trilingual release notes](releases/v1.9.1.md) for installation, migration and credits.

## 1.9.0 — Companion desk and animation runtime (2026-10-31)

- Add a separate three-language focus timer and journal/bookmark window. Focus and breaks always start manually; closing the window keeps time, while sleep or full exit pauses it for explicit resumption.
- Include six immediately readable character stories, saved favorites and reading position, and user-written local bookmarks with editing, pinning and archiving. No automatic conversation or clipboard extraction.
- Add **Our days together**, with locally assembled dated pages from confirmed turn endings, completed focus sessions and explicitly marked bookmarks. Replies, editable prose and continue-next-time bookmarks retain their links across days and restarts. Recording and gentle hints have separate switches; no conversation bodies, external text service or extra model request are used.
- Schedule accepted reading, glancing and wing-stretch clips only during confirmed idle time, with weighted selection, end-based cooldowns and no consecutive repetition. Quiet/normal/lively preferences never clear pause, hide or manual takeover. All 12 actions are available. The reading animation lasts 10 seconds.
- Recognize the standalone host's verified `main` media route for Shuangling, preserving the original canonical route and rejecting unrelated pets or custom media. Apply measured transparent-background cleanup before outlining; the native audit now requires that trusted cleanup path to be active rather than treating playback alone as a visual pass.
- Adopt reviewed native-24-fps thinking, checking and waiting clips and the improved waving candidate. Retain classic variants for randomized manual playback, capped at two consecutive plays of one variant. Preserve the accepted idle artwork, use the subsequently accepted local left/right run repairs, and trim the jump's excess near-apex hold without interpolating or blending frames.
- Add lift, continuous held-loop and set-down drag phases. Keep readable snowflakes while removing detached point-like decoration, with effect bounds tied to the character. Preserve natural neutral-pose entry/return and reject stale playback generations instead of dissolving between incompatible poses.
- Reuse bounded private canvas workspaces across idle, reading and wing-stretch handoffs to reduce repeated allocation without raising the memory limit. Fully overwrite copied regions, retain separate frame identities/timestamps, and release resources on failure or disposal; synthetic comparisons preserve identical RGBA output.
- Preserve confirmed user takeover even when it arrives with a new task event. Drop queued companion cues on interaction and restart the quiet interval after a cue actually ends.
- Restore the requested tool page on its first cold open, wait for pending saves before a confirmed close, and retain drafts and the trusted interface language across data failures. Failed or late panel commands no longer cancel local actions or affect a newer panel session.
- Fence sleep-pause handling to the matching timer run, and retain an unknown work state while a new session header is incomplete rather than announcing completion early. Recover promptly from temporary state-poll failures without treating log silence as task completion.
- Preserve core task-state events, account/chat usage separation, automatic startup, settings and all artwork/upstream attribution. Animation decoding and reading/wing/idle transitions remain under investigation; this is not a claim of zero dropped frames on every device. The **v1.9.0** Windows x64 portable package includes the accepted runtime, all 18 media files, bundled Node/Electron, production dependencies and double-click installation entries. Homepage preview media remain historical **v1.8.4** captures.

## 1.8.4 — Prompt Codex startup and persistent window observation

- Host the window observer through the current user's Windows scheduled task, keeping it ready between Codex sessions without waiting for a chat plugin connection.
- Move scheduled-task maintenance off the native window-observation path so a slow task query cannot block pet startup, heartbeat updates or the three-second close grace.
- Require a fresh observer heartbeat after requesting scheduled startup, retain manual launch if task access is unavailable, and preserve automatic-start preferences and manual-exit suppression.
- Transfer observer ownership during installation and disable verified old-directory login tasks. Require an active previous pet to exit before migration, while retaining personal settings.
- Retain all nine animation clips, the three interface languages, remembered usage chat, settings and existing artwork/upstream attribution.

## 1.8.3 — Translation completion and remembered usage chat

- Persist the explicitly selected usage chat across restarts, independently of the default chat, global task following and shared account quotas. Revalidate saved chats before showing usage; temporarily unavailable chats stay selected with unknown values.
- Complete language switching for the native tray, default hover/accessibility name, window title and configuration error banner. Custom pet names are preserved.
- Add real-renderer checks for three languages at 100/150/200% panel scaling, narrow/desktop advanced settings, full-process language persistence and native animation playback.

## 1.8.2 — Windows portable package and interface languages

- Add a Windows x64 portable package with bundled Node/Electron, production dependencies, compiled desktop host and window observer; no source compilation is needed for package users.
- Provide double-click plugin installation and manual start/settings/exit entries. The installer generates paths only for the user's extracted directory; shipped MCP template metadata remains disabled.
- Make the portable download the primary quick-start path in Simplified Chinese, Traditional Chinese and English; retain source setup as a developer option and include a trilingual package readme.
- Add Simplified Chinese, Traditional Chinese and English interface selection in the control panel and advanced settings, preserving existing user preferences.
- Retain the nine existing animation clips, homepage previews, upstream notices and attribution to the original reference-image author, Bilibili @ZipZipPipe.

## 1.8.1 — public source edition

- Separate whole-Codex work state, explicitly selected chat usage, and current-authenticated-account quota.
- Native read-only account provider clears old snapshots on authentication changes and rejects late old-account responses; weekly-only accounts hide the inapplicable 5-hour card.
- First launch works without a preselected usage chat and exposes safe local choices.
- Frost-white/lilac control panel, nine final animation clips, Windows Codex window lifecycle observer and manual-exit suppression.
- Add Windows source preparation script, Simplified Chinese / Traditional Chinese / English documentation, upstream MIT notice and character-design attribution.
- Normalize publication metadata paths while retaining all nine deployed animation files unchanged. Local settings, history, runtime binaries and private reports are excluded.

Known limitations: some sleeve/turning artwork details remain; current-page automatic usage selection is unavailable. Real Plus/Max account switching has not yet been tested on this machine; Pro has been checked live. The public source preparation path is checked separately from the already-running local installation; see the publication verification record.
