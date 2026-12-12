# 桌面工具与动作 / 桌面工具與動作 / Desktop tools and actions

[简体中文](#简体中文) · [繁體中文](#繁體中文) · [English](#english)

## 简体中文

右键霜铃，在「总览」选择 **专注、手记、我的书签**。三个工具共用独立窗口，切到其他应用时仍然打开，桌宠的位置、大小和任务联动保持不变。

**[Windows v1.10.0](https://github.com/lemon7500/shuangling-gpt/releases/tag/v1.10.0)** 在 v1.9.2 的 12 项动作基础上新增 10 项点播动作。免安装包已包含动作偏好、自定义名字、随记、搜索、导出和备份恢复功能。[安装与迁移](INSTALL.md#简体中文)

### 动作与偏好

打开「动作」可直接点播。v1.10.0 提供 **22 项菜单动作**，28 份 WebM 中另有 3 段经典变体和 3 段拖拽动画。

| 用途 | 动作 |
| --- | --- |
| 任务与互动 | 安静陪伴、认真思考、检查工作、等你回答、开心挥手、轻轻小跳、收起动作 |
| 移动与自主陪伴 | 向左小跑、向右小跑、翻看见闻、侧望微光、轻舒双翼 |
| 新增 · 仅手动点播 | 霜枝秋千、提裙浅礼、霜蝶来访、绒垫小憩、檐铃轻叩、照料小花、见闻落印、雪雀借过、扫拢落叶、桌边两拍 |

点播不改变 Codex 的真实任务状态。拖拽会依次播放托起、悬停循环和放下。阅读中收到任务时会先收书，过渡可能需要约 4.4 秒。实际流畅度受设备和解码负载影响。

- **设置 → 自主陪伴**　安静、适中、活跃的基础间隔依次为 45–90、25–45、12–25 秒，从上个动作结束后计算。完整待机片段可能延长等待时间。
- **动作偏好**　翻看见闻、侧望微光、轻舒双翼的默认权重为 40∶40∶20，冷却时间依次为 180、45、120 秒。可分别选择喜欢、正常、少播或不播。系统会跳过缺少素材、冷却中和刚播放过的自主动作。新增十项不参与自动轮换。
- **动作版本**　认真思考、检查工作和等你回答可选自动选择、优先新版或优先经典。有两版可用时，手动点播同一动作最多连续两次选中相同版本。
- **设置 → 角色名字**　输入最多 24 个 Unicode 码点，点击「保存名字」。组合表情可能占多个码点。自定义名随重启保留，切换语言也不会翻译。点击「恢复默认」即可使用当前语言的内置名字。悬停名字使用 12 像素霞鹜文楷，过长时单行省略。手记标题、故事和书签保持原样。

### 专注与休息

默认专注 25 分钟、休息 5 分钟。未开始或本段完成时，可将专注设为 10–120 分钟，休息设为 1–30 分钟。每一段都由你启动，期间可暂停、继续或结束。

关闭工具窗后计时继续。系统睡眠或桌宠退出会暂停计时。异常退出后按最近保存的进度暂停，最后一小段进度可能丢失，离线时间不计入专注。Codex 忙碌、桌宠隐藏、拖拽或手动接管期间，到时提醒不会抢播动作、唤出桌宠或事后补播。

### 手记与书签

「霜境往事」收录六篇三语短篇。选择一篇会标记已读，可收藏并筛选。停止滚动约半秒后按篇保存进度。日常记录只记下主动翻开或收藏的行为。

1. **记一件小事**　在「手记 → 我们的日常」留下当天的片段，每天最多 5 条，每条最多 240 字符。可修改或删除，保存时不会自动创建书签。
2. **次日回看**　跨日后，有记录的日期会生成一页日记。每页最多 12 个来源，正文选取一两件重点，优先采用小事、回应和书签进展，也可纳入短篇互动、专注和轻互动。数据较少时篇幅会缩短。霜铃以第一人称讲述，三语共用选材，保留你的原话。重启、阅读和切换语言不会重写页面，旧页继续沿用原有写法。
3. **补一句或留到下次**　可补写回应、编辑当前语言正文或移除片段。「留到下次」会将选中的原文填入书签编辑器，确认保存后才创建书签。「下次继续」书签可打开、暂放或标记告一段落。处理后三天内不会再次提示，已完成或归档的书签不再提示。
4. **搜索和导出**　按关键词、日期或关联书签筛选日记，在书签中查看「相关日记」。「导出 Markdown」按当前语言和筛选条件导出可读文本，可能包含回应、片段和符合条件的书签，分享前请检查全文。

「我的书签」支持搜索、编辑、置顶、归档、移出归档和确认删除。含归档在内最多 100 条，每条最多 1,000 字符。普通书签不会自动写入日记，可主动标为「值得记住」或「下次继续」。书签使用纯文本，网址不会自动打开。关闭窗口或按 Esc 时会提示处理未保存的编辑，输入法选字时按 Esc 不会关闭窗口。断连时请保留窗口，恢复连接后再保存草稿。

在「记录设置」可分别关闭自动记录和轻提示，两项默认开启。关闭记录后停止采集、生成及提示，既有页面仍可阅读。只关提示则继续记录。每天最多提示一次，仅在霜铃可见、空闲且未被接管时显示。

### 备份与恢复

1. 保存工具窗中的编辑，打开 **设置 → 高级设置 → 备份与恢复**，点击「导出备份」，将 JSON 文件放在私人目录。Markdown 用于阅读，恢复时请选择 JSON 备份。
2. 点击「选择备份」，核对日记和书签数量、日期范围及提示。预览有效期为 5 分钟，期间数据变化需重新预览。
3. 「确认恢复」会先保留本地副本，再**替换**当前工具数据及备份内的偏好。计时中的专注恢复为暂停，旧提醒不会补播。若备份未指定用量聊天或本机找不到对应聊天，保留当前选择。

手动迁移整个数据目录前请完整退出霜铃。有关备份范围、引用清理及容量，见[隐私与本地数据](PRIVACY.md)和[本机接口](../BRIDGE.md#frost-desk-and-ambient-preferences)。

## 繁體中文

在霜鈴上按右鍵，從「總覽」選擇 **專注、手記、我的書籤**。三項工具共用獨立視窗，切換至其他應用程式時仍會保持開啟，桌寵的位置、大小與任務連動維持不變。

**[Windows v1.10.0](https://github.com/lemon7500/shuangling-gpt/releases/tag/v1.10.0)** 在 v1.9.2 的 12 項動作之外新增 10 項點播動作。免安裝包已包含動作偏好、自訂名字、隨記、搜尋、匯出與備份還原功能。[安裝與移轉](INSTALL.md#繁體中文)

### 動作與偏好

開啟「動作」即可點播。v1.10.0 提供 **22 項選單動作**，28 份 WebM 中另有 3 段經典變體與 3 段拖曳動畫。

| 用途 | 動作 |
| --- | --- |
| 任務與互動 | 安靜陪伴、認真思考、檢查工作、等你回答、開心揮手、輕輕小跳、收起動作 |
| 移動與自主陪伴 | 向左小跑、向右小跑、翻看見聞、側望微光、輕舒雙翼 |
| 新增 · 僅手動點播 | 霜枝鞦韆、提裙淺禮、霜蝶來訪、絨墊小憩、簷鈴輕叩、照料小花、見聞落印、雪雀借過、掃攏落葉、桌邊兩拍 |

點播不影響 Codex 的實際任務狀態。拖曳會依序播放托起、懸停循環與放下。閱讀時收到任務會先收書，過渡可能需要約 4.4 秒。實際流暢度受裝置和解碼負載影響。

- **設定 → 自主陪伴**　安靜、適中、活躍的基本間隔依序為 45–90、25–45、12–25 秒，從上個動作結束後計算。完整待機片段可能延長等待時間。
- **動作偏好**　翻看見聞、側望微光、輕舒雙翼的預設權重為 40∶40∶20，冷卻時間依序為 180、45、120 秒。可分別選擇喜歡、正常、少播或不播。系統會略過缺少素材、冷卻中及剛播放過的自主動作。新增十項不會自動輪播。
- **動作版本**　認真思考、檢查工作與等你回答可選自動選擇、優先新版或優先經典。兩個版本皆可用時，手動點播同一動作最多連續兩次選中相同版本。
- **設定 → 角色名字**　輸入最多 24 個 Unicode 碼點，點選「儲存名字」。組合表情可能占多個碼點。重新啟動會保留自訂名字，切換語言也不會翻譯。點選「恢復預設」可使用目前語言的內建名字。滑鼠停留時顯示的名字採 12 像素霞鶩文楷，過長時以單行省略。手記標題、故事和書籤維持原樣。

### 專注與休息

預設專注 25 分鐘、休息 5 分鐘。未開始或本段完成時，可將專注設為 10–120 分鐘，休息設為 1–30 分鐘。每一段皆由你啟動，期間可暫停、繼續或結束。

關閉工具視窗後計時繼續。系統睡眠或桌寵結束執行時會暫停計時。異常結束後依最近儲存的進度暫停，最後一小段進度可能遺失，離線時間不計入專注。Codex 忙碌、桌寵隱藏、拖曳或手動接管期間，時間到時不會插播動作、喚出桌寵或事後補播提醒。

### 手記與書籤

「霜境往事」收錄六篇三語短篇。選擇一篇會標記已讀，可收藏並篩選。停止捲動約半秒後，系統會依篇儲存進度。日常記錄僅記下主動翻開或收藏的行為。

1. **記一件小事**　在「手記 → 我們的日常」留下當天的片段，每天最多 5 則，每則最多 240 字元。可修改或刪除，儲存時不會自動建立書籤。
2. **隔日回顧**　跨日後，有記錄的日期會產生一頁日記。每頁最多 12 個來源，內文選取一兩件重點，優先採用小事、回應和書籤進展，也可納入短篇互動、專注與輕互動。素材較少時篇幅會縮短。霜鈴以第一人稱敘述，三語共用選材，保留你的原話。重新啟動、閱讀與切換語言不會改寫頁面，舊頁沿用原有寫法。
3. **補一句或留到下次**　可補寫回應、編輯目前語言的內文或移除片段。「留到下次」會將選取的原文填入書籤編輯器，確認儲存後才建立書籤。「下次繼續」書籤可開啟、暫放或標記告一段落。處理後三天內不再提示，已完成或封存的書籤不再提示。
4. **搜尋與匯出**　依關鍵字、日期或關聯書籤篩選日記，在書籤中查看「相關日記」。「匯出 Markdown」會依目前語言與篩選條件匯出可閱讀的文字，可能包含回應、片段和符合條件的書籤，分享前請檢查全文。

「我的書籤」支援搜尋、編輯、置頂、封存、移出封存與確認刪除。含封存在內最多 100 則，每則最多 1,000 字元。一般書籤不會自動寫入日記，可主動標為「值得記住」或「下次繼續」。書籤採用純文字，網址不會自動開啟。關閉視窗或按 Esc 時會提示處理未儲存的編輯，輸入法選字時按 Esc 不會關閉視窗。斷線時請保留視窗，恢復連線後再儲存草稿。

「記錄設定」可分別關閉自動記錄與輕提示，兩者預設開啟。關閉記錄後會停止蒐集、產生新頁及提示，既有頁面仍可閱讀。只關提示則繼續記錄。每天最多提示一次，僅在霜鈴可見、閒置且未被接管時顯示。

### 備份與還原

1. 儲存工具視窗中的編輯，開啟 **設定 → 進階設定 → 備份與還原**，點選「匯出備份」，將 JSON 檔案放在私人資料夾。Markdown 供閱讀使用，還原時請選擇 JSON 備份。
2. 點選「選擇備份」，核對日記與書籤數量、日期範圍及提示。預覽有效期為 5 分鐘，期間資料變動須重新預覽。
3. 「確認還原」會先保留本機副本，再**取代**目前工具資料及備份內的偏好設定。計時中的專注還原為暫停，舊提醒不會補播。若備份未指定用量聊天或本機找不到對應聊天，會保留目前選擇。

手動移轉整個資料目錄前請完整結束霜鈴。備份範圍、引用清理與容量詳見[隱私與本機資料](PRIVACY.md)和[本機介面](../BRIDGE.md#frost-desk-and-ambient-preferences)。

## English

Right-click Shuangling and choose **Focus**, **Journal** or **My bookmarks** under **Overview**. The tools share a separate window that stays open when you switch apps. Opening it leaves your companion's position, size and task sync unchanged.

**[Windows v1.10.0](https://github.com/lemon7500/shuangling-gpt/releases/tag/v1.10.0)** adds ten on-demand actions to the 12 in v1.9.2. The portable download also includes action preferences, custom names, daily moments, search, export and local backup and restore. [Installation and migration](INSTALL.md#english)

### Actions and preferences

Choose **Actions** to play a clip. The v1.10.0 package offers **22 menu actions**. The 28 WebM files also include three classic variants and three drag clips.

| Use | Actions |
| --- | --- |
| Tasks and interaction | Keep company, Thinking, Reviewing, Waiting for your reply, Wave, Little jump, Settle down |
| Movement and ambient company | Run left, Run right, Read journal, Glance at light, Stretch wings |
| New · on demand only | Frost swing, Curtsy, Ice butterfly, Cushion nap, Tap the bell, Tend flowers, Stamp a page, Snowfinch, Sweep leaves, Two steps |

Playing a clip leaves the underlying Codex task unchanged. Dragging has three phases, from lifting through a continuous hover loop to setting down. When a task arrives during reading, Shuangling puts the book away first. This transition can take about 4.4 seconds. Playback depends on the device and decoder load.

- **Settings → Ambient company** · Quiet, Normal and Lively use intervals of 45–90, 25–45 and 12–25 seconds from the previous action's end. Finishing an idle clip can extend the interval.
- **Action preferences** · Reading, glancing and stretching have default weights of 40, 40 and 20, with cooldowns of 180, 45 and 120 seconds respectively. Choose Prefer, Normal, Less often or Off for each. The scheduler skips missing clips, actions on cooldown and immediate repeats. The ten new actions stay out of this rotation.
- **Variants** · Thinking, Reviewing and Waiting for your reply offer Automatic, Prefer current and Prefer classic. When both versions are available, playing the same action manually selects a given version at most twice in a row.
- **Settings → Companion name** · Enter up to 24 Unicode code points and select **Save name**. Some emoji use several code points. The name survives restarts and language changes. **Reset** restores the current language's default. Hover labels use 12 px LXGW WenKai and truncate long names on one line. Renaming leaves the Journal title, stories and bookmarks unchanged.

### Focus and breaks

The timer defaults to 25 minutes of focus and a five-minute break. Before starting or after finishing a session, set focus to 10–120 minutes and breaks to 1–30 minutes. Start each session manually. You can pause, resume or end it at any time.

Closing the tools window keeps the timer running. System sleep or quitting the companion pauses it. After an unexpected exit, the timer resumes in a paused state at its most recent checkpoint. Recent progress may be lost. Offline time never counts as focus. If Codex is busy or the companion is hidden, being dragged or under manual control, the reminder will neither interrupt playback nor bring the companion back. Expired reminders are skipped.

### Journal and bookmarks

**Frost Library stories** contains six stories in three languages. Selecting one marks it as read in the library. You can favorite stories and filter the list. Each story's reading position is saved about half a second after scrolling stops. Daily entries only describe opening or favoriting a story.

1. **Add a little moment** under **Journal → Our days together**. Save up to five moments per local day, up to 240 characters each. Edit or delete them as needed. Saving a moment does not create a bookmark.
2. **Look back the next day.** A day with recorded activity gets an entry after the date changes. Each page can reference up to 12 sources. Shuangling writes in the first person about one or two events, prioritizing your moments, replies and bookmark updates. Story interactions, focus and occasional taps or drags can also appear. Quiet days get shorter entries. All three languages use the same events and preserve your original words. Reopening, restarting and changing languages leave the writing intact. Earlier pages keep their original style.
3. **Add a word** to reply, edit the current language's entry or remove a fragment. **Keep for next time** fills in a bookmark with the selected source text. Save it to create the bookmark. Open, defer or finish a **Continue next time** bookmark. Prompts pause for three days after you act on one. Completed and archived bookmarks no longer prompt you.
4. **Search and export.** Filter by keyword, date or linked bookmark. Use **Related entries** from a bookmark to revisit matching days. **Export Markdown** uses the current language and filters. Review the entire file before sharing because it can include replies, fragments and matching bookmarks.

Use **My bookmarks** to search, edit, pin, archive, unarchive or confirm deletion. The limit is 100 bookmarks including archived items, with up to 1,000 characters each. Mark a bookmark **Worth remembering** or **Continue next time** to make it eligible for a journal entry. Ordinary bookmarks stay out of automatic entries. Links remain plain text. Closing the window or pressing Esc prompts you about unsaved edits. Esc during input method composition leaves the window open. If the connection drops, keep the window open and save your draft after reconnecting.

**Memory settings** has separate switches for daily recording and reminders. Both default to on. Turning off recording stops new collection, entries and reminders while preserving past pages. Turning off reminders alone keeps recording active. A hint appears at most once a day, only when Shuangling is visible, idle and free of manual control.

### Backup and restore

1. Save edits in the tools window. Go to **Settings → Advanced settings → Backup and restore**, choose **Export backup** and keep the JSON file in a private folder. Markdown exports are for reading. Restore requires a JSON backup.
2. Select **Choose backup**. Review the entry and bookmark counts, date range and warnings. The preview expires in five minutes. Preview again if the underlying data changes.
3. **Confirm restore** saves a local safety copy, then **replaces** the current tool data and the preferences covered by the backup. A running timer returns paused. Old notifications are skipped. The current usage selection stays in place if the backup specifies no chat or the selected chat is unavailable locally.

Quit Shuangling before manually moving the entire data directory. See [Privacy and local data](PRIVACY.md) and the [local interface reference](../BRIDGE.md#frost-desk-and-ambient-preferences) for backup coverage, quote removal and limits.
