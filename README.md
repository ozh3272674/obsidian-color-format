# color-format（重建仓库 · 阶段一）

Obsidian 插件 **AI 一键美化（`color-format`）** 的源码重建仓库。
原源码仓库随 WorkBuddy 卸载被清除（2026-12-13 确认），本仓库以部署产物 `main.js` 为唯一可信来源，机械还原出可构建、可测试的源码结构。

> 2026-12-15：已在 `restore/12-12` 分支恢复 12-12 丢失的 P2-9（emoji 标题按码点计数）与 P2-10（标题等级按钮连点锁），并继续修复自动标注基线、审阅窗开关、D-10 分块策略、章节标题拆行、段落空行校验（单向）、硬换行归一和标题后补空行。当前 `main.js` 为 332,180 B，**不再与原部署产物逐字节一致**；原逐字节还原结果仅作为历史基线保留在 `重建说明.md`。

- 原项目文档（权威）：`D:\文档\欧兆辉的OB文档\欧兆辉的OB文档\各种项目及AI相关\项目\obsidian文档美化插件\`
- 归档快照（只读）：`D:\项目\成品\color-format-0.2.0\`
- 本仓库：`D:\项目\草稿\color-format-rebuild\`

## 现状

| 项 | 状态 |
|---|---|
| 可构建 | ✅ `npm run build` → `main.js` 332,180 B（sha256 `5257794be1aa0acd`）；已恢复 P2-9/P2-10 并修复后续问题，**不再逐字节一致** |
| 可装载 | ✅ 冒烟 + 行为 + 回归测试通过（121 项）：`onload` 完成、命令 15 条，核心结构/校验/清理/设置/配色/标题/管线/写回均有回归覆盖 |
| 模块结构 | ✅ 53 个分块 / 49 个去重模块，按原 `src/<path>` 路径还原，见 [模块地图](docs/模块地图.md) |
| TypeScript 类型 | ❌ 未还原（产物是 JS；`.ts` 仅为占位扩展名，无类型标注） |
| 原 `tests/` | ❌ 不可恢复（原 30 文件 / 569 项） |
| git 历史 | ❌ 不可恢复（原 26 次提交、标签 `0.1.0`、`release-2026-12-04`） |

## 目录

```text
color-format-rebuild/
├── main.js                 构建产物（已提交，可直接装进 Obsidian）
├── manifest.json           插件清单（从部署目录原样复制）
├── versions.json
├── src/
│   ├── banner.txt          产物头部 banner（构建时注入）
│   ├── prelude.ts          esbuild 的 CJS 工具函数（__defProp / __export …）
│   └── parts/              53 个分块 + order.json（顺序与行号索引）
├── tools/
│   ├── extract.mjs         从既有 main.js 反拆分块
│   ├── assemble.mjs        按 order.json 拼回单文件
│   ├── build.mjs           banner + "use strict" + 拼接 → main.js
│   ├── verify.mjs          与原产物逐字节比对
│   └── docmap.mjs          生成 docs/模块地图.md
├── tests/
│   ├── _harness.mjs        共用加载器（内存追加导出，不改产物）
│   ├── smoke.test.mjs      冒烟测试（装载 / onload / 命令数）
│   ├── behavior.test.mjs   行为验证（P2-9 / P2-10 / D-10 / 自动标注基线）
│   ├── regression/         完整回归套件（core / cleanup-config / palette / pipeline）
│   └── stubs/              obsidian 与 @codemirror 的极简桩
└── docs/模块地图.md
```

## 常用命令

```bash
npm run build     # 拼块 → main.js
npm run verify -- <原 main.js 路径>   # 与原始 325,022 B 产物逐字节比对；改动后预期失败
npm test          # 冒烟测试 + 最小行为验证
npm run docmap    # 重新生成模块地图
```

## 改代码的正确姿势（阶段一）

1. 先改 `docs/模块地图.md` 里定位到的 `src/parts/NNN-*.ts` 单块；
2. `npm run build` 重新拼接 → 若改动了结构，再跑 `npm test`；
3. **不要**直接编辑 `main.js`（构建产物）。

限制：分块之间共享同一个顶层作用域（这是 esbuild 打包后的形态），因此**不能**在单个 part 文件里写 `import`/`export`，也不能单独跑类型检查。阶段二会把分块改写成真正的 ES 模块。

## 编辑器（VS Code / Winc）

仓库内置配置，打开即生效，无需手动设置：

| 文件 | 作用 |
|---|---|
| `.vscode/settings.json` | 强制 LF、关闭 `trimTrailingWhitespace` / `insertFinalNewline` / `formatOnSave`；`.build`、`main.js` 从搜索与资源管理器排除 |
| `.vscode/extensions.json` | 推荐 `EditorConfig.EditorConfig`；把 **Prettier 标为不推荐**（它会重排格式，破坏逐字节校验） |
| `.editorconfig` | 统一 UTF-8 + LF；`main.js` 与 `src/parts/*.ts` 明确禁止自动格式化 |
| `.winc/config.json` | Winc 项目配置：关闭保存时格式化与修复、关闭裁剪行尾空白/补末行换行，并排除 `.build/**` |

Winc 的 TypeScript/JavaScript 语言服务器来自共用工具包 `D:\项目\共用工具包`（`typescript@6.0.3` + `typescript-language-server@6.1.0`，其 `node_modules\.bin` 已加入用户 PATH）；Winc 用户配置 `lsp.commands` 将 `typescript` / `javascript` 指向 `typescript-language-server --stdio`。Winc 不读取 `.vscode/`，以 `.winc/config.json` 为准。

> ⚠️ 关键约束：`npm run verify` 要求 `main.js` 与分块源码**字节不变**，仅适用于原始 325,022 B 还原基线。2026-12-15 恢复 P2-9/P2-10 后本仓库已主动偏离该基线，`verify` 失败属预期；仍需保留 LF 与禁止自动格式化，避免制造无意义的格式噪音。

## 阶段二（未做）

1. 按 `src/<path>` 合并重复块（`settings/tab.ts`、`ui/reviewModal.ts`、`palette/previewView.ts`、`main.ts` 各被切成 2 段），提成真 ES 模块，补 `import`/`export`。
2. 补 `tsconfig.json` + `esbuild` 构建，恢复 `strict` 类型检查。
3. 按项目文档 `docs/04-测试与验收.md` 重建测试（原 569 项无法还原，需重写）。

细节见 [重建说明](重建说明.md)。
