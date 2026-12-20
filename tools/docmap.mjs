// 生成 docs/模块地图.md：扫描阶段二 src/ 下的真实 ES 模块。
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const srcRoot = path.join(root, "src");

function listTs(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) listTs(full, out);
    else if (entry.isFile() && entry.name.endsWith(".ts")) out.push(full);
  }
  return out;
}

function countExports(text) {
  const names = new Set();
  if (/export\s*\{[^}]+\}/.test(text)) {
    for (const m of text.matchAll(/export\s*\{([^}]+)\}/g)) {
      for (const part of m[1].split(",")) {
        const raw = part.trim();
        if (!raw) continue;
        const alias = raw.split(/\s+as\s+/);
        names.add((alias[1] || alias[0]).trim());
      }
    }
  }
  for (const m of text.matchAll(/export\s+(?:async\s+)?(?:function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/g)) {
    names.add(m[1]);
  }
  if (/export\s+default\b/.test(text)) names.add("default");
  return names.size;
}

const files = listTs(srcRoot).sort();
const rows = [];
for (const file of files) {
  const rel = path.relative(root, file).replace(/\\/g, "/");
  const text = fs.readFileSync(file, "utf8");
  const lines = text.split(/\r?\n/).length - (text.endsWith("\n") ? 1 : 0);
  const deps = [];
  for (const m of text.matchAll(/from\s+"(\.[^"]+)"/g)) {
    const target = path.posix.normalize(path.posix.join(path.posix.dirname(rel), m[1])) + ".ts";
    if (!deps.includes(target)) deps.push(target);
  }
  const exportsCount = countExports(text);
  rows.push({ rel, lines, deps, exportsCount });
}

const totalLines = rows.reduce((n, r) => n + r.lines, 0);
const out = `# 模块地图（阶段二 · 真实 ES 模块）

> 自动生成，请勿手改。重新生成：\`npm run docmap\`
> 当前源码为 \`src/\` 下 **${rows.length}** 个真实 ES 模块（共 ${totalLines} 行）；阶段一的 53 个产物分块已合并去重为 49 个模块，并新增文档整理小助手 5 个模块，共 54 个真实 ES 模块（均已补全 \`import\` / \`export\`）。

## 模块清单（按路径排序）

| 模块 | 行数 | 内部依赖数 | 导出符号数 |
|---|---:|---:|---:|
${rows.map((r) => `| \`${r.rel}\` | ${r.lines} | ${r.deps.length} | ${r.exportsCount} |`).join("\n")}

## 内部依赖

${rows
  .filter((r) => r.deps.length > 0)
  .map((r) => `- \`${r.rel}\` → ${r.deps.map((d) => `\`${d}\``).join("、")}`)
  .join("\n")}

## 阶段一合并记录

- \`src/main.ts\`：原 \`001-main.ts\`（CJS 导出脚手架）+ \`053-main.ts\`（实现体）→ 合并，删除 \`__export\` / \`__toCommonJS\` 与 \`module.exports\` 脚手架，改为 \`export default ColorFormatPlugin\`。
- \`src/settings/tab.ts\`：原 \`006\`（\`import_obsidian\` 声明）+ \`018\` → 合并，重复的 \`require("obsidian")\` 改为唯一 \`import * as obsidian from "obsidian"\`。
- \`src/ui/reviewModal.ts\`：原 \`041\`（\`import_obsidian5\` 声明）+ \`044\` → 合并。
- \`src/palette/previewView.ts\`：原 \`049\`（\`import_obsidian6\` 声明）+ \`051\` → 合并。
- 原 \`src/prelude.ts\` 的 CJS 工具函数不再需要，已删除。
`;
fs.writeFileSync(path.join(root, "docs", "模块地图.md"), out, "utf8");
console.log(`docs/模块地图.md 已生成：${rows.length} 个模块 / ${totalLines} 行`);
