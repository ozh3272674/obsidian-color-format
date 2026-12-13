// 阶段一构建：把分块源码还原为可装载的 main.js（banner + "use strict" + 拼接体）。
// 与原始产物逐字节一致由 tools/verify.mjs 独立校验。
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const banner = fs.readFileSync(path.join(root, "src/banner.txt"), "utf8").replace(/\n+$/, "");
const bundle = fs.readFileSync(path.join(root, ".build/bundle.js"), "utf8");

const out = `${banner}\n\n"use strict";\n${bundle}`;
fs.writeFileSync(path.join(root, "main.js"), out, "utf8");

const bytes = Buffer.byteLength(out, "utf8");
const lines = out.split("\n").length;
console.log(`构建完成: main.js  ${bytes} B / ${lines} 行`);
