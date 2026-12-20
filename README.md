# color-format（重建仓库 · 阶段二）

Obsidian 插件 **AI 一键美化（`color-format`）** 的重建仓库。阶段一从部署产物 `main.js` 机械还原出 53 个分块；**阶段二（2026-12-19 完成）**已把它们合并为 54 个真实 ES 模块，补全 `import` / `export`，加入 `tsconfig.json` 严格类型检查与 esbuild 打包，并继续扩充回归测试。

- 原项目文档（权威）：`D:\文档\欧兆辉的OB文档\欧兆辉的OB文档\各种项目及AI相关\项目\obsidian文档美化插件\`
- 归档快照（只读）：`D:\项目\成品\color-format-0.2.0\`
- 本仓库：`D:\项目\草稿\color-format-rebuild\`

> 当前构建：`main.js` **441,569 B**，sha256 `8ab89a609d609431d0af2f64775cb59c63382168f3dc867c3702d569f9f1f8f9`。已不再与原部署产物 325,022 B / `7b6eeeff9f53f147` 逐字节一致；阶段一逐字节还原仅作为历史记录保留在 `重建说明.md`。

> 2026-12-19 新增「文档整理小助手」：左侧文件栏右键 .md 文件或文件夹显示「一键整理」，按《文档处理要求》拆分多章合集 / 规范化单章文件名，含预览确认、备份+回收站、校验失败整体回滚与手动勾选的 AI 标题辅助。


## 现状

| 项 | 状态 |
|---|---|
| 可构建 | ✅ `npm run build` → 先 `tsc --noEmit`（strict 零错误）再 esbuild 打包 → `main.js` **441,569 B**（sha256 `8ab89a609d609431`） |
| 可装载 | ✅ 冒烟 + 行为 + 回归测试通过（**213 项**）：`onload` 完成、命令 15 条，核心结构/校验/清理/设置/配色/标题/管线/写回/主题覆盖均有回归覆盖 |
| 模块结构 | ✅ **54 个真实 ES 模块**，位于 `src/` 下按原 `src/<path>` 路径组织，见 [模块地图](docs/模块地图.md)（导出统计覆盖 `export {}` / 导出声明 / `export default`）；阶段一 53 个分块中 4 个重复模块已合并 |
| TypeScript 类型 | ✅ `tsconfig.json` 开启 `strict`、`moduleResolution: "Bundler"`、`isolatedModules`；使用 `obsidian` 与 `@codemirror/*` 实际类型；动态边界使用显式 `any` |
| 原 `tests/` | ❌ 不可恢复（原 30 文件 / 569 项）；当前 213 项为重建回归测试 |
| git 历史 | ❌ 不可恢复（原 26 次提交、标签 `0.1.0`、`release-2026-12-04`） |

## 目录

```text
color-format-rebuild/
├── main.js                 构建产物（由 src/ 打包，已提交）
├── manifest.json           插件清单（从部署目录原样复制）
├── versions.json
├── tsconfig.json           TypeScript 严格检查配置
├── package.json            build / typecheck / test / docmap 脚本与 devDependencies
├── src/
│   ├── banner.txt          产物头部 banner（构建时注入）
│   ├── main.ts             插件入口（export default ColorFormatPlugin）
│   ├── organizer/          文档整理小助手（core/executor/ai/runtime）\n│   └── <path>.ts           54 个真实 ES 模块（ai/commands/debug/organizer/palette/pipeline/prompt/settings/struct/ui/validate）
├── tools/
│   ├── build.mjs           tsc 类型检查 → esbuild 打包 main.js → 生成 .build/test-exports.cjs
│   └── docmap.mjs          扫描 src/ 生成 docs/模块地图.md
├── tests/
│   ├── _harness.mjs        加载 .build/test-exports.cjs 测试导出包
│   ├── smoke.test.mjs      冒烟测试（直接装载 main.js / onload / 命令数）
│   ├── behavior.test.mjs   行为验证（P2-9 / P2-10 / D-10 / 自动标注基线）
│   ├── regression/         回归套件（core / cleanup-config / coverage / palette / pipeline）
│   └── stubs/              obsidian 与 @codemirror 的极简桩
└── docs/模块地图.md
```

## 常用命令

```bash
npm install       # 首次安装 devDependencies：esbuild / typescript / obsidian 类型
npm run typecheck # tsc --noEmit -p tsconfig.json（strict，零错误）
npm run build     # 类型检查 + esbuild 打包 main.js + 生成测试导出包
npm test          # pretest 自动构建；然后跑冒烟 + 行为 + 回归（213 项）
npm run docmap    # 重新生成 docs/模块地图.md
```

构建是可复现的：连续两次 `npm run build` 的 `main.js` 哈希相同。`main.js` 运行时只要求宿主提供 `obsidian` 与 `@codemirror/state`、`@codemirror/view`；桌面端编辑器写回前的只读预检会惰性使用 Node 内置 `fs`（移动端跳过）。

## 改代码的正确姿势（阶段二）

1. 直接编辑 `src/` 下对应模块（可正常 `import` / `export`）；
2. 运行 `npm run typecheck` 保持 strict 零错误；
3. 运行 `npm test`（会先构建，再跑全部测试）；
4. **不要**直接编辑 `main.js`（构建产物）；
5. 模块新增/删除/依赖变化后运行 `npm run docmap` 更新 `docs/模块地图.md`。

## 编辑器（VS Code / Winc）

仓库内置配置，打开即生效，无需手动设置：

| 文件 | 作用 |
|---|---|
| `.vscode/settings.json` | 强制 LF、关闭 `trimTrailingWhitespace` / `insertFinalNewline` / `formatOnSave`；`.build`、`main.js` 从搜索与资源管理器排除 |
| `.vscode/extensions.json` | 推荐 `EditorConfig.EditorConfig`；把 **Prettier 标为不推荐**（它会重排格式，制造噪音） |
| `.editorconfig` | 统一 UTF-8 + LF；`main.js` 明确禁止自动格式化 |
| `.winc/config.json` | Winc 项目配置：关闭保存时格式化与修复、关闭裁剪行尾空白/补末行换行，并排除 `.build/**` |

Winc 的 TypeScript/JavaScript 语言服务器来自共用工具包 `D:\项目\共用工具包`（`typescript@6.0.3` + `typescript-language-server@6.1.0`，其 `node_modules\.bin` 已加入用户 PATH）；Winc 用户配置 `lsp.commands` 将 `typescript` / `javascript` 指向 `typescript-language-server --stdio`。Winc 不读取 `.vscode/`，以 `.winc/config.json` 为准。

## 阶段二（2026-12-19 已完成）

1. 按 `src/<path>` 合并重复块：`main.ts`、`settings/tab.ts`、`ui/reviewModal.ts`、`palette/previewView.ts` 各由两段合并为单文件；删除 `src/prelude.ts` 的 CJS 脚手架与重复 `require("obsidian")`。
2. 按依赖图改为真正的 ES 模块，补全 `import` / `export`，`main.ts` 改为 `export default ColorFormatPlugin`。
3. 补 `tsconfig.json` + esbuild 构建，`tsc --noEmit` 在 `strict: true` 下零错误；测试通过 `.build/test-exports.cjs` 导出包执行真实模块代码。
4. 继续扩充测试覆盖：当前 213 项（冒烟 3 + 行为 22 + 回归 188：core 28 + cleanup-config 29 + coverage 24 + organizer 35 + palette 46 + pipeline 26）；补齐 V20j、M11 真只读模拟、V20i 失败后徽标/lastSourceText 不变、慢速 `vault.read` 竞态等缺口。

阶段一的重建过程、原始基线校验与历史细节见 [重建说明](重建说明.md)。
