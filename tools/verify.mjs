// 还原性校验：assemble 产物 + banner + "use strict" 应逐字节等于原 main.js。
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const root = process.cwd();
const target = process.argv[2]; // 原始 main.js 路径（可选）
const p = (f) => path.join(root, f);

const banner = fs.readFileSync(p("src/banner.txt"), "utf8").replace(/\n+$/, "");
const bundle = fs.readFileSync(p(".build/bundle.js"), "utf8");
const rebuilt = `${banner}\n\n"use strict";\n${bundle}`;

const sha = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 16);
console.log(`重建产物: ${rebuilt.length} B  sha256=${sha(rebuilt)}`);

if (target) {
  const orig = fs.readFileSync(target, "utf8").replace(/\r\n/g, "\n");
  const norm = rebuilt.replace(/\r\n/g, "\n");
  console.log(`原始产物: ${orig.length} B  sha256=${sha(orig)}`);
  if (orig === norm) {
    console.log("✅ 逐字节一致：拆分无损");
  } else {
    console.log("❌ 存在差异");
    const a = orig.split("\n");
    const b = norm.split("\n");
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if (a[i] !== b[i]) {
        console.log(`首个差异行 ${i + 1}`);
        console.log(`  原始: ${JSON.stringify(a[i] ?? null)}`);
        console.log(`  重建: ${JSON.stringify(b[i] ?? null)}`);
        break;
      }
    }
    process.exitCode = 1;
  }
}
