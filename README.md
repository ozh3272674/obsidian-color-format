# color-format

**AI 一键排版与上色** 的 Obsidian 插件：在正文里右键「一键美化」即可整理选中段落或整篇，支持配色板、正文上色、标题等级，另含文档整理小助手。

![右栏上色预览](screenshots/右栏上色预览.png)

## 功能特性

- **排版（可审阅）**：正文右键「一键美化」，或在命令面板运行「美化选区 / 排版整篇」。
  - 规则清理（不联网、不耗 token）：清理 HTML 残留、压缩空行、行首全角缩进、自动标注标题。
  - AI 清洗（需配置模型）：合并硬换行、补标点、规范标点、语义分段、统一对话符号、修复乱码、还原屏蔽字、删除水印杂符与整行站宣。
  - 写回前可先打开审阅窗，确认后再写入 `.md`。
- **上色与右栏预览**：点击左侧 ribbon「深度美化小助手」打开右栏手机框预览；提供多套配色方案、色彩令牌、标题等级与章节编号设置，保存后把颜色标记写回 Markdown，不改文字内容。
- **文档整理（仅桌面端）**：左侧文件栏右键 `.md` 文件或文件夹 →「一键整理」。支持多章合集按章节拆分、单章按标题规范文件名并同步 H1；执行前可预览，删除/覆盖前先备份到指定目录并移入回收站，校验失败整体回滚。
- **模型与费用**：支持 DeepSeek 及兼容 OpenAI Chat Completions 的接口；API Key 存 Obsidian 系统密钥库；可查看今日/本月花费、账户余额，并可按余额差额估算用量。
- **设置页**：概览 / 排版 / 上色 / 文档整理 / 模型与费用 / 关于，六个页签。

## 界面预览

| 排版 | 上色 |
|---|---|
| ![排版设置](screenshots/排版.png) | ![上色设置](screenshots/上色.png) |

| 文档整理 | 右栏上色预览 |
|---|---|
| ![文档整理设置](screenshots/文档整理.png) | ![右栏上色预览](screenshots/右栏上色预览.png) |

## 系统要求

- **Obsidian 桌面端 1.15.1 或更高版本**（当前 `isDesktopOnly: true`，仅支持桌面端）。
- 使用 AI 功能需要一个兼容 OpenAI Chat Completions 的接口及 API Key（默认接口地址为 `https://api.deepseek.com`）。

## 安装

### 从社区插件市场安装

在 Obsidian 中打开 **设置 → 第三方插件 → 社区插件市场**，搜索 `color-format` 并安装启用。（需待目录审核通过后可见；在此之前可手动安装或从源码构建。）

### 手动安装

1. 从 [Releases](https://github.com/ozh3272674/obsidian-color-format/releases) 下载最新版本的 `main.js`、`manifest.json`、`styles.css`。
2. 在库目录下创建文件夹 `.obsidian/plugins/color-format/`，把三个文件放进去。
3. 重载 Obsidian，在 **设置 → 第三方插件** 中启用 `color-format`。

### 从源码构建

需要 Node.js 20 或更高版本：

```bash
git clone https://github.com/ozh3272674/obsidian-color-format.git
cd obsidian-color-format
npm install
npm run build
npm test
```

构建产物为仓库根目录下的 `main.js` 与 `styles.css`。开发说明见 [docs/开发说明.md](docs/开发说明.md)。

## 快速开始

1. 打开 **设置 → color-format → 模型与费用**。
2. 在「① 连接」填写接口地址、API Key 和模型名；点击「检测」验证 Key，点击「拉取模型」获取候选模型。
3. 在「② 发送确认」勾选同意发送范围说明。
4. 回到笔记正文：右键「一键美化」排版，或点击左侧 ribbon「深度美化小助手」打开右栏预览与配色。

## 使用说明

### 排版

- 在正文编辑区右键选择「一键美化」；有选区时处理选区，没有选区时处理整篇。
- 也可以在命令面板运行「美化选区」「排版整篇」或各项单独命令（如「清理 HTML 残留」「统一对话符号」）。
- 默认开启「写回前先审阅」：AI 处理完成后先弹出审阅窗，确认后才写回。可在 **设置 → 排版 → 写回前审阅** 关闭。
- 各功能行的三态下拉可选择：关闭 / 启用（不纳入一键美化）/ 启用并纳入一键美化。带「会改原文」标记的功能（如统一对话符号、修复乱码、还原屏蔽字、删除水印杂符、删除站宣、自动标注标题）请确认后再使用。

### 上色

- 点击左侧栏「深度美化小助手」图标打开右栏预览。
- 点击右栏预览顶部的设置图标调配色方案、色彩令牌、标题等级、分节标题和「引号与括号跨行匹配」。
- 在设置页 **上色 → 上色规则** 中可开关「引号与括号跨行匹配」。
- 具体配色写回后会在 Markdown 中写入颜色标记；原始文字内容不变。

### 文档整理（仅桌面端）

- 在左侧文件栏右键 `.md` 文件或文件夹，选择「一键整理」。
- 可在 **设置 → 文档整理 → 执行选项** 调整「执行前先预览」「文件夹递归子目录」「备份目录」。
- 多章合集按章节标记拆分；单章按标题规范文件名并同步 H1。正文内容原样保留；删除或覆盖前会先备份并移入回收站；校验失败时整体回滚。

### 模型与费用 / 用量记录

- 支持自定义接口地址，默认 `https://api.deepseek.com`；API Key 通过 Obsidian 系统密钥库保存，不写入 `data.json`。
- 「花费与余额」展示本地记录估算的今日 / 本月 / 累计花费，以及官方接口返回的账户余额。
- **设置 → 模型与费用 → 用量记录** 可开启「启动时查一次余额」「关闭时查一次余额」，并查看余额差额估算用量与最近余额记录。余额查询接口仅 DeepSeek 官方 API 支持；估算结果仅供参考。

## 数据、网络与隐私

- **网络请求**：插件只会连接你在设置中填写的接口地址（默认 `https://api.deepseek.com`）：
  - 使用 AI 排版 / 上色 / 清洗功能时，将选中的文字或整篇笔记分块发送给该接口（`/chat/completions`）用于处理；
  - 点击「检测」「拉取模型」时请求模型列表接口（`/models`）；
  - 刷新余额或开启启动 / 关闭时查余额时请求余额接口（`/user/balance`）。
  - 除此之外没有遥测、统计、广告或向作者服务器上传数据；不使用第三方 AI 时不会发起 AI 请求。
- **费用与账号**：本插件本身免费且不包含内购；AI 接口的账号与费用由你与服务商自行结算。
- **API Key**：通过 Obsidian 的 `app.secretStorage` 保存在系统密钥库中，不写入 `data.json`；若系统密钥库不可用，Key 只在本次运行内有效并会给出提示。
- **本地文件**：
  - 插件目录 `.obsidian/plugins/color-format/` 下会保存 `data.json`（设置，不含 API Key）与 `usage.json`（用量 / 余额历史）；诊断日志写入 `diag.log`。
  - 文档整理会读取、写入、拆分库内的 Markdown 文件；删除 / 覆盖前会备份到你在设置中指定的「备份目录」（相对库根的路径，默认 `_backups/doc-organizer`，仅支持库内目录）。所有文件操作均通过 Obsidian Vault API 完成，不直接访问库外文件系统。

## 故障排查

- 日志位于 `.obsidian/plugins/color-format/diag.log`。
- API Key 验证失败或模型拉取失败时，请检查接口地址、Key 与网络；余额查询仅支持提供 `/user/balance` 的接口（如 DeepSeek 官方接口）。
- 遇到问题请在本仓库 [Issues](https://github.com/ozh3272674/obsidian-color-format/issues) 反馈，并附上 Obsidian 版本与相关日志片段。

## 许可证与致谢

- 本项目以 [Mozilla Public License 2.0](LICENSE)（MPL-2.0）发布。
- 感谢 [ColorTxt（彩读）](https://github.com/ssnangua/ColorTxt)：本项目的配色方案、提示词组织、分段预算公式与保真校验等参考并部分改编自 ColorTxt（MPL-2.0）。
- 感谢 Obsidian API、CodeMirror 及所有开源依赖的作者。

## English

**color-format** is an AI-powered formatting and coloring plugin for Obsidian (Chinese UI). In the editor, right-click and choose “一键美化” (Beautify) to clean up the selected text or the whole note, or run the commands from the command palette.

### Features

- **Typeset** — rule-based cleanup (HTML residue, blank lines, full-width indentation, auto heading numbering) and AI-assisted cleanup (hard line breaks, punctuation, paragraphs, dialogue marks, garbled text, masked characters, watermarks and ads) with a review step before writing back.
- **Colorize** — preview your notes in a mobile-style sidebar and apply a color palette, heading levels, chapter numbering and character highlights without changing the text itself.
- **Document organizer (desktop)** — right-click a Markdown file or folder in the file explorer and choose “一键整理” (Organize) to split chapter collections or normalize filenames and H1 headings, with preview, backups, trash and rollback on validation failure.
- **Model & cost** — works with DeepSeek and OpenAI-compatible Chat Completions endpoints; the API key is stored in Obsidian's system secret storage; view spending and account balance, and optionally estimate usage from balance changes.

### Requirements

- Obsidian desktop **1.15.1** or newer (the plugin currently sets `isDesktopOnly: true`).
- An API key for a compatible AI endpoint (default: `https://api.deepseek.com`).

### Installation

Search for `color-format` in **Settings → Community plugins → Browse** after it is listed, or manually copy `main.js`, `manifest.json` and `styles.css` from the latest [release](https://github.com/ozh3272674/obsidian-color-format/releases) into `.obsidian/plugins/color-format/` and reload Obsidian.

### Quick start

1. Open **Settings → color-format → 模型与费用**, enter the API base URL, API key and model name, then click “检测” (Test) and “拉取模型” (Fetch models).
2. Confirm the data-sharing notice under “② 发送确认”.
3. Right-click in the editor and choose “一键美化”, or click the ribbon icon “深度美化小助手” to open the coloring preview sidebar.

### Data, network & privacy

- Network requests only go to the API endpoint you configure: AI formatting/coloring requests, `/models` for the model list, and `/user/balance` for balance queries. No telemetry, analytics, ads or author-hosted servers are used.
- Your API key is stored in Obsidian's system secret storage (`app.secretStorage`) and is never written to `data.json`.
- When using AI features, the selected text or note content is sent to your configured AI provider. Usage and balance history is stored locally in `usage.json`; diagnostics are written to `diag.log` inside the plugin folder.
- Document organizer backups are stored in a vault-relative folder (default `_backups/doc-organizer`). File operations use the Obsidian Vault API, not direct filesystem access.

### License & acknowledgements

Released under the [Mozilla Public License 2.0](LICENSE) (MPL-2.0). Thanks to [ColorTxt](https://github.com/ssnangua/ColorTxt) (MPL-2.0) for inspiration and reference on palettes, prompt organization, segmentation budgeting and fidelity validation.
