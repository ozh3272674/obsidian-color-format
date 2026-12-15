// 最小行为验证：针对重建产物 main.js 的两项已丢失修复做回归探针。
// - P2-9：emoji 标题按 Unicode 码点计数
// - P2-10：标题等级按钮 in-flight 锁（含写失败后释放）
//
// 原 tests/palette.test.ts、tests/previewView.test.ts 已随原仓库丢失；
// 这里通过给构建产物追加测试导出，直接验证拼接后的真实代码路径。

import { test } from "node:test";
import assert from "node:assert/strict";
import Module from "node:module";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

const stub = await import("./stubs/obsidian.mjs");
const cmStub = await import("./stubs/codemirror.mjs");
const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === "obsidian") return stub;
  if (request.startsWith("@codemirror/")) return cmStub;
  return originalLoad.call(this, request, parent, isMain);
};

globalThis.document ??= { createElement: () => stub.elementStub(), body: stub.elementStub() };
globalThis.window ??= { setTimeout, clearTimeout };

function loadBundleWithTestExports() {
  const filename = path.join(root, "main.js");
  const source = `${fs.readFileSync(filename, "utf8")}
;module.exports.__cfTest = { looksLikeHeading, annotateHeadingLines, PreviewView };
`;
  const mod = new Module(filename);
  mod.filename = filename;
  mod.paths = Module._nodeModulePaths(root);
  mod._compile(source, filename);
  return mod.exports.__cfTest;
}

const { looksLikeHeading, annotateHeadingLines, PreviewView } = loadBundleWithTestExports();

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}

function makeApplyLevelContext(source, writeMarkdown) {
  const file = { extension: "md", path: "behavior-test.md" };
  const ctx = {
    file,
    app: { workspace: { getActiveFile: () => file } },
    plugin: { paletteState: { headingLevel: { enabled: true } } },
    levelBusy: false,
    lastSourceText: null,
    lastWritten: null,
    reads: 0,
    writes: 0,
    renders: 0,
    settings: 0,
    readSource: async () => {
      ctx.reads += 1;
      return typeof source === "function" ? source() : source;
    },
    writeMarkdown: async (f, markdown) => {
      ctx.writes += 1;
      if (writeMarkdown) return writeMarkdown(f, markdown);
      ctx.lastWritten = markdown;
    },
    renderPreview: async () => {
      ctx.renders += 1;
    },
    renderSettings: () => {
      ctx.settings += 1;
    },
  };
  return ctx;
}

test("P2-9: looksLikeHeading 按 Unicode 码点计数", () => {
  const emojiTitle = `第一章 ${"😀".repeat(20)}`;
  assert.equal(emojiTitle.length, 44);
  assert.equal([...emojiTitle].length, 24);
  assert.equal(looksLikeHeading(emojiTitle), true, "20 个 emoji 的短标题不应被 40 字上限误拒");
  assert.equal(looksLikeHeading("啊".repeat(40)), true, "40 码点仍应放行");
  assert.equal(looksLikeHeading("啊".repeat(41)), false, "41 码点仍应被拒");
});

test("P2-9: annotateHeadingLines 能给 emoji 标题补 #", () => {
  const md = `第一章 ${"😀".repeat(20)}\n他走了。\n`;
  const out = annotateHeadingLines(md);
  assert.equal(out.candidates, 1);
  assert.equal(out.promoted, 1);
  assert.equal(out.edits.length, 1);
  assert.equal(out.edits[0].line, 0);
  assert.ok(out.edits[0].text.startsWith("# 第一章 😀"));
});

test("P2-10: 第一次写回未完成时，第二次连点被丢弃", async () => {
  const gate = deferred();
  const ctx = makeApplyLevelContext(() => gate.promise);
  const op = { kind: "shift", delta: -1 };

  const first = PreviewView.prototype.applyLevelOp.call(ctx, op);
  const second = PreviewView.prototype.applyLevelOp.call(ctx, op);
  assert.equal(ctx.reads, 1, "第二次点击不应进入 readSource");
  assert.equal(ctx.levelBusy, true);

  gate.resolve("## 一\n");
  await Promise.all([first, second]);

  assert.equal(ctx.reads, 1);
  assert.equal(ctx.writes, 1);
  assert.equal(ctx.lastWritten, "# 一\n");
  assert.equal(ctx.levelBusy, false, "写回完成后锁必须释放");
});

test("P2-10/D-04: 写回失败给提示且释放锁，之后可重试", async () => {
  const notices = stub.Notice.instances;
  const before = notices.length;
  const ctx = makeApplyLevelContext("## 一\n### 二\n");
  ctx.writeMarkdown = async () => {
    ctx.writes += 1;
    throw new Error("disk full");
  };
  const op = { kind: "shift", delta: -1 };
  const oldError = console.error;
  console.error = () => {};
  try {
    await PreviewView.prototype.applyLevelOp.call(ctx, op);
  } finally {
    console.error = oldError;
  }

  assert.equal(ctx.writes, 1);
  assert.equal(ctx.lastWritten, null, "失败时不得记录成功写入");
  assert.equal(ctx.levelBusy, false, "失败路径必须释放锁");
  assert.ok(
    notices.slice(before).some((n) => String(n.message).includes("写入失败，原文未改")),
    "必须提示写入失败、原文未改",
  );

  ctx.writeMarkdown = async (f, markdown) => {
    ctx.writes += 1;
    ctx.lastWritten = markdown;
  };
  await PreviewView.prototype.applyLevelOp.call(ctx, op);
  assert.equal(ctx.lastWritten, "# 一\n## 二\n");
  assert.equal(ctx.levelBusy, false);
});
