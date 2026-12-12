<div align="center">
  <h1>霜铃 GPT</h1>
  <p>随 Codex 自动启停的 Windows 桌宠 · 任务状态、用量面板与本地手记</p>
  <p><a href="README.md">简体中文</a> · <a href="docs/i18n/README.zh-TW.md">繁體中文</a> · <a href="docs/i18n/README.en.md">English</a></p>
  <p><strong><a href="https://github.com/lemon7500/shuangling-gpt/releases/download/v1.10.0/shuangling-gpt-1.10.0-windows-x64.zip">下载 Windows x64 免安装包 · v1.10.0</a></strong>　·　<a href="https://github.com/lemon7500/shuangling-gpt/releases/download/v1.10.0/shuangling-gpt-1.10.0-windows-x64.zip.sha256">SHA-256</a>　·　<a href="https://github.com/lemon7500/shuangling-gpt/releases/tag/v1.10.0">版本说明</a></p>
</div>

<table align="center">
  <tr><td align="center"><img src="docs/media/frost-swing.gif" width="240" alt="霜枝秋千"><br><b>霜枝秋千</b></td><td align="center"><img src="docs/media/frost-butterfly.gif" width="240" alt="霜蝶来访"><br><b>霜蝶来访</b></td><td align="center"><img src="docs/media/flower-care.gif" width="240" alt="照料小花"><br><b>照料小花</b></td></tr>
</table>

霜铃是来自[霜境书库](docs/CHARACTER.md)的记录者。Codex 思考时，她会托起下巴。需要你回答时，她会抬头示意。空闲下来，她会翻看自己的见闻。右键点她，就能查看用量、开始一段专注，或给明天的自己留一张书签。

**v1.10.0 · 2026-12-13**　Windows 免安装包已包含 **22 个可点播动作**，上方三段动图均来自新增动作。新版支持自定义名字、调整动作偏好、搜索手记和书签、导出 Markdown 及本地备份与恢复。

## 快速开始

需要 Windows 10 或 11 x64，联动功能需要已安装 Codex 桌面版。霜铃通过本地插件接入，无需另配 API Key。

1. **解压到固定目录。** 下载页选择文件名以 `windows-x64.zip` 结尾的附件，完整解压到当前用户有写入权限的文件夹。包内已包含运行环境。
2. **安装插件。** 双击根目录的 `安装Codex插件.vbs` 或 `Install plugin.vbs`，在 Codex 中确认已启用「霜铃 GPT」。
3. **重新打开 Codex。** 关闭所有 Codex 窗口再打开，霜铃会自动出现。右键进入「设置」可切换语言、调整大小或关闭自动启动。

已有安装时，请先退出霜铃并关闭 Codex，备份旧目录的 `windows/data`。将备份复制到新目录的相同位置，再从新目录运行安装入口。[迁移与卸载](docs/INSTALL.md#简体中文) · [免安装包指南](docs/PORTABLE.md)

## 桌边操作

| 想做什么 | 操作 |
| --- | --- |
| 跟进任务 | 「总览」汇总本次 Codex 会话中的主聊天状态。多个窗口共用一只霜铃。 |
| 查看用量 | 在「总览」选择聊天，查看该聊天的上下文和累计 token。账户额度跟随当前登录账号，切换聊天不改变额度。 |
| 定制霜铃 | 在「设置」中给她起名，选择安静、适中或活跃。在「动作偏好」中单独调整看书、侧望与舒翼的频率，或选择任务动作的版本。轻点可让她弹一下，按住拖动可改变位置。 |
| 安排专注和休息 | 「专注」默认 25 分钟专注、5 分钟休息。每段都由你开始，关掉工具窗口仍可计时。 |
| 留下今天的记录 | 在「手记」读六篇角色短篇，或在「我们的日常」点「记一件小事」。次日回看时可以「补一句」，也能用「留到下次」预填书签并手动保存。 |
| 回看与备份 | 按日期、关键词或关联书签回看日记，导出 Markdown。要恢复手记、书签和偏好，请使用「高级设置 → 备份与恢复」中的 JSON 备份。 |

## 动作库

<img align="right" width="238" src="docs/media/actions.zh-CN.png" alt="动作页已向下滚动到新增动作" />

右键打开「动作」，向下滚动即可点播。手动接管后，在「总览」选择「恢复联动」即可继续跟随 Codex。

**12 个基础动作**覆盖待机、思考、检查、等待、挥手、小跳、左右小跑、收势、看书、侧望与舒翼。看书、侧望和舒翼也会在空闲时自然出现。

**v1.10.0 新增的 10 个动作仅供手动点播**，不会改变原有待机频率或任务动作。

- **休憩与互动**　霜枝秋千、提裙浅礼、绒垫小憩、桌边两拍
- **桌边小事**　照料小花、见闻落印、扫拢落叶
- **霜境来客**　霜蝶来访、檐铃轻叩、雪雀借过

[查看十个动作实拍总览](docs/media/action-library.png) · [三语面板与动图](docs/media/README.md)

<br clear="right" />

## 隐私与数据

霜铃使用本机可确认的 Codex 事件判断任务状态。用量数据缺失时显示「未知」。日记根据本地事件与主动记录的片段编写，不调用额外模型，不将对话正文写入日记。自动记录可以关闭。

设置、手记和书签保存在本机。反馈问题前请移除聊天名称、用量和本地路径，勿上传 `windows/data`、日志或个人备份。[隐私说明](docs/PRIVACY.md#简体中文) · [手记与专注指南](docs/COMPANION-DESK.md#简体中文)

## 源码安装

使用免安装包可以跳过本节。开发或自行构建 v1.10.0 时，请在可写目录中运行以下命令，需要 Git 和网络连接。

```powershell
git clone --branch v1.10.0 --depth 1 https://github.com/lemon7500/shuangling-gpt.git
cd shuangling-gpt
powershell -NoProfile -ExecutionPolicy Bypass -File .\setup.ps1
```

脚本会下载并校验运行环境，安装锁定的依赖并构建桌宠。完成后双击 `安装Codex插件.vbs`，再重新打开 Codex。只想预览准备步骤时，在命令末尾加 `-Plan`。

<details>
<summary>启动和联动排查</summary>

- **没有自动出现**　确认插件与「随 Codex 自动启动」已开启。若系统限制当前用户创建计划任务，可双击 `启动霜铃.vbs`。
- **手动退出后没有再出现**　手动退出会在本次 Codex 会话中生效。关闭全部窗口再打开，或手动启动霜铃。
- **聊天用量未知**　在「总览」选择有可用记录的本机聊天。任务状态跟随整个 Codex，聊天选择只作用于用量显示。

</details>

[更新记录](docs/CHANGELOG.md) · [联动机制](BRIDGE.md) · [Windows 构建检查](https://github.com/lemon7500/shuangling-gpt/actions/workflows/windows.yml) · [反馈问题](https://github.com/lemon7500/shuangling-gpt/issues)

## 署名与许可

- **原始参考图**　B 站 [@ZipZipPipe](https://space.bilibili.com/4168597)。霜铃的 Q 版形象与动画据此改编。项目美术仅限非商业使用，商用需另行取得相关权利人的许可。[美术素材说明](ASSETS.md)
- **代码与运行时**　项目代码采用 [MIT](LICENSE)。桌宠运行时基于 [PC2005-cloud/dsh-pet](https://github.com/PC2005-cloud/dsh-pet)，保留[上游许可](vendor/dsh-pet/LICENSE)。代码许可不涵盖角色美术。
- **字体**　霞鹜文楷采用 [SIL OFL 1.1](vendor/dsh-pet/runtime/electron-helper/fonts/wenkai/README.md)。[第三方声明](NOTICE.md) · [上游改动](UPSTREAM.md)
