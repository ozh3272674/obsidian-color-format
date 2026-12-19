// 阶段二构建：严格类型检查（tsc --noEmit）→ esbuild 打包插件产物 → 生成测试用导出包。
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { build } from "esbuild";

const root = process.cwd();
const EXTERNAL = ["obsidian", "@codemirror/state", "@codemirror/view"];

function runTypecheck() {
  const tsc = path.join(root, "node_modules", "typescript", "bin", "tsc");
  const result = spawnSync(
    process.execPath,
    [tsc, "--noEmit", "--pretty", "false", "-p", path.join(root, "tsconfig.json")],
    { cwd: root, stdio: "inherit" }
  );
  if (result.status !== 0) {
    console.error("类型检查失败（tsc --noEmit）");
    process.exit(result.status ?? 1);
  }
}

function listTsFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) listTsFiles(full, out);
    else if (entry.isFile() && entry.name.endsWith(".ts")) out.push(full);
  }
  return out;
}

async function buildTestBundle() {
  fs.mkdirSync(path.join(root, ".build"), { recursive: true });
  const srcFiles = listTsFiles(path.join(root, "src")).sort();
  const lines = [];
  for (const file of srcFiles) {
    const rel = path
      .relative(path.join(root, ".build"), file)
      .replace(/\\/g, "/")
      .replace(/\.ts$/, "");
    lines.push(`export * from "${rel.startsWith(".") ? rel : `./${rel}`}";`);
  }
  const entry = path.join(root, ".build", "test-entry.ts");
  fs.writeFileSync(entry, `${lines.join("\n")}\n`, "utf8");
  await build({
    entryPoints: [entry],
    outfile: path.join(root, ".build", "test-exports.cjs"),
    bundle: true,
    format: "cjs",
    platform: "node",
    target: "es2022",
    external: EXTERNAL,
    logLevel: "silent",
    treeShaking: false,
    sourcemap: false,
  });
}

async function main() {
  runTypecheck();
  fs.mkdirSync(path.join(root, ".build"), { recursive: true });
  const banner = fs.readFileSync(path.join(root, "src", "banner.txt"), "utf8").replace(/\n+$/, "");
  await build({
    entryPoints: [path.join(root, "src", "main.ts")],
    outfile: path.join(root, "main.js"),
    bundle: true,
    format: "cjs",
    platform: "browser",
    target: "es2022",
    external: EXTERNAL,
    banner: { js: banner },
    treeShaking: true,
    sourcemap: false,
    logLevel: "silent",
  });
  await buildTestBundle();
  const out = fs.readFileSync(path.join(root, "main.js"), "utf8");
  const bytes = Buffer.byteLength(out, "utf8");
  const lineCount = out.split("\n").length;
  console.log(`构建完成: main.js  ${bytes} B / ${lineCount} 行`);
  console.log(`测试导出包: .build/test-exports.cjs（${srcFilesCount()} 个源文件）`);
}

function srcFilesCount() {
  return listTsFiles(path.join(root, "src")).length;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
