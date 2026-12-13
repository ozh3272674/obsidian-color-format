// 把 src/prelude.ts + src/parts/*.ts 按 order.json 顺序拼回单文件。
// 产物与原始 main.js 逐字节对齐（见 tools/verify.mjs）。
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");
const order = JSON.parse(read("src/parts/order.json"));

// prelude 不含 banner 与 "use strict"（两者由构建补回）
const prelude = read("src/prelude.ts").replace(/^\n+/, "").replace(/\n+$/, "");
const body = order.map((p) => read(p.file).replace(/\n+$/, "")).join("\n\n");

const out = `${prelude}\n\n${body}\n`;
fs.mkdirSync(path.join(root, ".build"), { recursive: true });
fs.writeFileSync(path.join(root, ".build", "bundle.js"), out, "utf8");
console.log(`已拼接 ${order.length} 块 → .build/bundle.js (${out.split("\n").length} 行)`);
