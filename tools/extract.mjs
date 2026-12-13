// 从既有构建产物 main.js 中机械拆分出 esbuild 留下的模块分块。
// 产物未压缩，esbuild 为每个模块保留了 `// src/<path>` 标记，因此可无损回填结构。
// 用法: node tools/extract.mjs <main.js 路径> <本仓库根目录>

import fs from "node:fs";
import path from "node:path";

const [, , srcFile, repoRoot] = process.argv;
if (!srcFile || !repoRoot) {
  console.error("用法: node tools/extract.mjs <main.js> <repoRoot>");
  process.exit(1);
}

const text = fs.readFileSync(srcFile, "utf8");
const lines = text.split(/\r?\n/);

// 1) 头部 banner（原仓库用 esbuild banner 注入，构建时原样还原）
let firstMarker = lines.findIndex((l) => /^\/\/ src\//.test(l));
if (firstMarker < 0) throw new Error("未找到 `// src/...` 模块标记");
const bannerEnd = lines.findIndex((l) => l.trim() === '"use strict";');
const banner = lines.slice(0, bannerEnd).join("\n").replace(/\n+$/, "");

// 2) 模块前导（esbuild 的 CJS 工具函数与全局声明；"use strict" 由构建补回）
const prelude = lines
  .slice(bannerEnd + 1, firstMarker)
  .join("\n")
  .replace(/^\n+/, "")
  .replace(/\n+$/, "");

// 3) 按标记切块
const marks = [];
lines.forEach((l, i) => {
  if (/^\/\/ src\//.test(l)) marks.push({ line: i, module: l.replace(/^\/\/\s*/, "").trim() });
});

const partsDir = path.join(repoRoot, "src", "parts");
fs.mkdirSync(partsDir, { recursive: true });
for (const f of fs.readdirSync(partsDir)) if (f.endsWith(".ts")) fs.rmSync(path.join(partsDir, f));

const order = [];
marks.forEach((m, k) => {
  const start = m.line;
  const end = k + 1 < marks.length ? marks[k + 1].line : lines.length;
  const body = lines.slice(start, end).join("\n").replace(/\n+$/, "");
  const idx = String(k + 1).padStart(3, "0");
  const safe = m.module.replace(/^src\//, "").replace(/[\\/]/g, "__");
  const file = `src/parts/${idx}-${safe}`;
  fs.mkdirSync(path.join(repoRoot, "src", "parts"), { recursive: true });
  fs.writeFileSync(path.join(repoRoot, file), body + "\n", "utf8");
  order.push({ index: k + 1, module: m.module, file, startLine: start + 1, lines: end - start });
});

fs.mkdirSync(path.join(repoRoot, "src"), { recursive: true });
fs.writeFileSync(path.join(repoRoot, "src", "prelude.ts"), prelude + "\n", "utf8");
fs.writeFileSync(path.join(repoRoot, "src", "banner.txt"), banner + "\n", "utf8");
fs.writeFileSync(path.join(repoRoot, "src", "parts", "order.json"), JSON.stringify(order, null, 2) + "\n", "utf8");

console.log(`已拆出 ${order.length} 块，banner ${banner.split("\n").length} 行，prelude ${prelude.split("\n").length} 行`);
