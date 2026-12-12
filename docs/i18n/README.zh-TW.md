<div align="center">
  <h1>霜鈴 GPT</h1>
  <p>隨 Codex 自動啟閉的 Windows 桌寵 · 工作狀態、用量面板與本機手記</p>
  <p><a href="../../README.md">简体中文</a> · <a href="../../docs/i18n/README.zh-TW.md">繁體中文</a> · <a href="../../docs/i18n/README.en.md">English</a></p>
  <p><strong><a href="https://github.com/lemon7500/shuangling-gpt/releases/download/v1.10.0/shuangling-gpt-1.10.0-windows-x64.zip">下載 Windows x64 免安裝包 · v1.10.0</a></strong>　·　<a href="https://github.com/lemon7500/shuangling-gpt/releases/download/v1.10.0/shuangling-gpt-1.10.0-windows-x64.zip.sha256">SHA-256</a>　·　<a href="https://github.com/lemon7500/shuangling-gpt/releases/tag/v1.10.0">版本說明</a></p>
</div>

<table align="center">
  <tr><td align="center"><img src="../../docs/media/frost-swing.gif" width="240" alt="霜枝鞦韆"><br><b>霜枝鞦韆</b></td><td align="center"><img src="../../docs/media/frost-butterfly.gif" width="240" alt="霜蝶來訪"><br><b>霜蝶來訪</b></td><td align="center"><img src="../../docs/media/flower-care.gif" width="240" alt="照料小花"><br><b>照料小花</b></td></tr>
</table>

霜鈴是來自[霜境書庫](CHARACTER.zh-TW.md)的記錄者。Codex 思考時，她會托著下巴。需要你回覆時，她會抬頭示意。空檔裡，她會翻閱自己的見聞。用滑鼠右鍵點她，就能查看用量、開始專注，或替明天的自己留張書籤。

**v1.10.0 · 2026-12-13**　Windows 免安裝包已包含 **22 個可點播動作**，上方三段動圖皆取自新增動作。新版支援自訂名字、調整動作偏好、搜尋手記與書籤、匯出 Markdown，以及在本機備份與還原。

## 快速開始

支援 Windows 10 或 11 x64。連動功能需要安裝 Codex 桌面版。霜鈴透過本機外掛連接 Codex，無需另設 API 金鑰。

1. **解壓縮到固定目錄。** 選擇檔名以 `windows-x64.zip` 結尾的附件，完整解壓縮到目前使用者有寫入權限的資料夾。執行環境已隨附。
2. **安裝外掛。** 在根目錄按兩下 `安装Codex插件.vbs` 或 `Install plugin.vbs`，在 Codex 中確認「霜铃 GPT」已啟用。
3. **重新開啟 Codex。** 關閉所有 Codex 視窗後再開啟，霜鈴就會自動出現。按右鍵進入「設定」，可切換語言、調整大小或關閉自動啟動。

升級前請先退出霜鈴並關閉 Codex，備份舊目錄下的 `windows/data`。把備份複製到新目錄的相同位置，再從新目錄執行安裝程式。[搬移與解除安裝](../../docs/INSTALL.md#繁體中文) · [免安裝包指南](../../docs/PORTABLE.md)

## 桌邊操作

| 想做什麼 | 操作 |
| --- | --- |
| 追蹤工作狀態 | 「總覽」彙整本次 Codex 工作階段的主聊天狀態。多個視窗共用一隻霜鈴。 |
| 查看用量 | 在「總覽」選擇聊天，查看該聊天的剩餘上下文與累計 token。帳戶額度跟隨目前登入的帳戶，切換聊天不會改變額度。 |
| 自訂霜鈴 | 在「設定」替她取名，選擇安靜、適中或活躍。在「動作偏好」中分別調整看書、側望與舒翼的頻率，或選擇任務動作的版本。輕點可讓她彈一下，按住拖曳可移動位置。 |
| 安排專注與休息 | 「專注」預設為專注 25 分鐘、休息 5 分鐘。每段都由你開始，關閉工具視窗仍會繼續計時。 |
| 記下今天的片段 | 在「手記」讀六篇角色短篇，或在「我們的日常」點選「記一件小事」。隔天回顧時可以「補一句」，也能用「留到下次」預填書籤，再手動儲存。 |
| 回顧與備份 | 依日期、關鍵字或關聯書籤查找日記，匯出 Markdown。要還原手記、書籤與偏好設定，請使用「進階設定 → 備份與還原」中的 JSON 備份。 |

## 動作庫

<img align="right" width="238" src="../../docs/media/actions.zh-TW.png" alt="動作頁已往下捲動到新增動作" />

按右鍵開啟「動作」，往下捲動即可點播。手動接管後，在「總覽」選擇「恢復連動」即可繼續跟隨 Codex。

**12 個基本動作**涵蓋待機、思考、檢查、等待、揮手、小跳、左右小跑、收勢、看書、側望與舒翼。看書、側望和舒翼也會在空閒時自然出現。

**v1.10.0 新增的 10 個動作僅供手動點播**，不影響原本的待機頻率或工作動作。

- **休憩與互動**　霜枝鞦韆、提裙淺禮、絨墊小憩、桌邊兩拍
- **桌邊小事**　照料小花、見聞落印、掃攏落葉
- **霜境來客**　霜蝶來訪、簷鈴輕叩、雪雀借過

[查看十個動作的實際畫面](../../docs/media/action-library.png) · [三語面板與動圖](../../docs/media/README.md)

<br clear="right" />

## 隱私與資料

霜鈴根據本機可確認的 Codex 事件判斷工作狀態。缺少用量資料時會顯示「未知」。日記取材自本機事件與主動記下的片段，不會額外呼叫模型，也不會把對話內文寫進日記。自動記錄可隨時關閉。

設定、手記和書籤都保存在本機。回報問題前請移除聊天名稱、用量與本機路徑，請勿上傳 `windows/data`、記錄檔或個人備份。[隱私說明](../../docs/PRIVACY.md#繁體中文) · [手記與專注指南](../../docs/COMPANION-DESK.md#繁體中文)

## 原始碼安裝

使用免安裝包可略過本節。開發或自行建置 v1.10.0 時，請在可寫入的目錄中執行下列命令，需要 Git 和網路連線。

```powershell
git clone --branch v1.10.0 --depth 1 https://github.com/lemon7500/shuangling-gpt.git
cd shuangling-gpt
powershell -NoProfile -ExecutionPolicy Bypass -File .\setup.ps1
```

指令碼會下載並驗證執行環境、安裝鎖定版本的相依套件並建置桌寵。完成後按兩下 `安装Codex插件.vbs`，再重新開啟 Codex。如要先預覽準備步驟，請在命令末尾加上 `-Plan`。

<details>
<summary>啟動與連動問題排查</summary>

- **沒有自動出現**　確認外掛和「隨 Codex 自動啟動」都已開啟。若系統限制目前使用者建立排程工作，可按兩下 `启动霜铃.vbs`。
- **手動退出後沒有再出現**　退出會在本次 Codex 工作階段持續生效。關閉所有視窗再重新開啟，或手動啟動霜鈴。
- **聊天用量未知**　在「總覽」選擇有可用記錄的本機聊天。工作狀態跟隨整個 Codex，聊天選項只影響用量顯示。

</details>

[更新記錄](../../docs/CHANGELOG.md) · [連動機制](../../BRIDGE.md) · [Windows 建置檢查](https://github.com/lemon7500/shuangling-gpt/actions/workflows/windows.yml) · [回報問題](https://github.com/lemon7500/shuangling-gpt/issues)

## 署名與授權

- **原始參考圖**　B 站 [@ZipZipPipe](https://space.bilibili.com/4168597)。霜鈴的 Q 版形象與動畫依此改編。專案美術僅限非商業使用，商用須另行取得相關權利人的許可。[美術素材說明](../../ASSETS.md)
- **程式碼與執行環境**　專案程式碼採用 [MIT](../../LICENSE)。桌寵執行環境以 [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet) 為基礎，保留[上游授權](../../vendor/dsh-pet/LICENSE)。程式碼授權不涵蓋角色美術。
- **字型**　霞鶩文楷採用 [SIL OFL 1.1](../../vendor/dsh-pet/runtime/electron-helper/fonts/wenkai/README.md)。[第三方聲明](../../NOTICE.md) · [上游變更](../../UPSTREAM.md)
