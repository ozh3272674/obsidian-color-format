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
;module.exports.__cfTest = { looksLikeHeading, annotateHeadingLines, PreviewView, slice, applyTextChanges, validateStructure, normalizeHardBreakParagraphs, postProcess, headingSpaceInsertions };
`;
  const mod = new Module(filename);
  mod.filename = filename;
  mod.paths = Module._nodeModulePaths(root);
  mod._compile(source, filename);
  return mod.exports.__cfTest;
}

const { looksLikeHeading, annotateHeadingLines, PreviewView, slice, applyTextChanges, validateStructure, normalizeHardBreakParagraphs, postProcess, headingSpaceInsertions } = loadBundleWithTestExports();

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

test("自动标注: 章节标题与同行对话拆成标题行和对话行", () => {
  const md = "第十五章 熟妇闺蜜和高冷教师的病房夫目调教 上 “主人！”忽然姐夫带着哭腔道，“我硬不起来！”\n";
  const out = annotateHeadingLines(md);
  assert.equal(out.candidates, 1);
  assert.equal(out.promoted, 1);
  assert.equal(
    out.edits[0].text,
    "# 第十五章 熟妇闺蜜和高冷教师的病房夫目调教 上\n“主人！”忽然姐夫带着哭腔道，“我硬不起来！”",
  );
});

test("自动标注: 段落末尾的章节标题拆到下一行", () => {
  const md = "　　赖小银这次很配合的脱掉了鞋子…… 第十八章 赖小银的调奴早餐与林汉龙的无能泡沫\n";
  const out = annotateHeadingLines(md);
  assert.equal(out.candidates, 1);
  assert.equal(out.promoted, 1);
  assert.equal(
    out.edits[0].text,
    "　　赖小银这次很配合的脱掉了鞋子……\n# 第十八章 赖小银的调奴早餐与林汉龙的无能泡沫",
  );
});

test("校验: 段落空行被合并时拒绝写回", () => {
  const out = validateStructure("甲\n\n乙\n", "甲\n乙\n");
  assert.equal(out.ok, false);
  assert.ok(out.diffs.some((d) => d.key === "paragraphBreak" && d.after < d.before));
});

test("校验: 保留段落空行时通过", () => {
  assert.equal(validateStructure("甲\n\n乙\n", "甲\n\n乙\n").ok, true);
});

test("校验: 模型多拆出空行不拒绝（单向校验）", () => {
  const out = validateStructure("甲\n\n乙\n", "甲\n\n\n乙\n\n丙\n");
  assert.equal(out.ok, true);
  assert.equal(out.diffs.filter((d) => d.key === "paragraphBreak").length, 0);
});

test("后置处理: 行尾空白 + 空行改写成纯空行分段", () => {
  const input = "赖小银正用一条漆黑的鞭子使劲在上面抽打，每一下都留下一道红色的鞭痕。  \n\n　　赖小银！你在干什么？\n";
  const out = normalizeHardBreakParagraphs(input);
  assert.equal(
    out,
    "赖小银正用一条漆黑的鞭子使劲在上面抽打，每一下都留下一道红色的鞭痕。\n\n　　赖小银！你在干什么？\n",
  );
});

test("后置处理: postProcess 在关闭空行压缩与缩进时也执行硬换行归一", () => {
  const input = "甲  \n\n乙\n";
  const out = postProcess(input, { compressBlank: false, indent: false });
  assert.equal(out, "甲\n\n乙\n");
});

test("后置处理: postProcess 对标题后紧跟正文也补空行", () => {
  const input = "# 标题\n正文\n";
  const out = postProcess(input, { compressBlank: false, indent: false });
  assert.equal(out, "# 标题\n\n正文\n");
});

test("后置处理: 标题后已有空行时不重复插入", () => {
  const input = "# 标题\n\n正文\n";
  assert.equal(normalizeHardBreakParagraphs(input), input);
});

test("后置处理: 标题后跟列表也不折进标题段", () => {
  const input = "## 小节\n- 列表项\n";
  const out = normalizeHardBreakParagraphs(input);
  assert.equal(out, "## 小节\n\n- 列表项\n");
});

test("后置处理: 行尾空白 + 下一行是正文（合法硬换行）不动", () => {
  const input = "第一行  \n第二行\n";
  assert.equal(normalizeHardBreakParagraphs(input), input);
});

test("写回: 标题后紧跟正文时生成插入空行的 change", () => {
  const text = "# 第十六章 标题\n　　正文行。\n";
  const inserts = headingSpaceInsertions(text);
  assert.equal(inserts.length, 1);
  assert.equal(inserts[0].text, "\n");
  assert.equal(inserts[0].from, inserts[0].to);
  assert.equal(text.slice(0, inserts[0].from) + "\n" + text.slice(inserts[0].to), "# 第十六章 标题\n\n　　正文行。\n");
});

test("写回: 标题后已有空行时不生成插入", () => {
  assert.equal(headingSpaceInsertions("# 标题\n\n正文\n").length, 0);
});

test("写回: 连续标题之间不插空行", () => {
  assert.equal(headingSpaceInsertions("# 标题一\n## 标题二\n").length, 0);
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

test("D-10: 空行分隔的短段落合并到同一正文块", () => {
  const plan = slice("甲\n\n乙\n\n丙\n");
  const bodies = plan.blocks.map((b) => plan.source.slice(b.from, b.to));
  assert.equal(bodies.length, 1, "短段落之间的空行不应把正文切成三块");
  assert.equal(bodies[0], "甲\n\n乙\n\n丙");
});

test("D-10: 合并正文块时遇到标题等保护区仍断开", () => {
  const plan = slice("甲\n\n# 标题\n\n乙\n");
  const bodies = plan.blocks.map((b) => plan.source.slice(b.from, b.to));
  assert.deepEqual(bodies, ["甲", "乙"]);
});

test("D-10: 合并后的正文块不超过单块预算", () => {
  const text = Array.from({ length: 2000 }, (_, i) => `第${i}段`).join("\n\n") + "\n";
  const plan = slice(text);
  assert.ok(plan.blocks.length > 1, "长文仍应按预算拆成多块");
  for (const b of plan.blocks) {
    assert.ok(b.to - b.from <= 8000, `正文块过大：${b.to - b.from}`);
  }
});

test("自动标注基线: applyTextChanges 能按偏移应用标题修改", () => {
  const source = "第一章 风起\n正文。\n";
  const out = applyTextChanges(source, [{ from: 0, to: 6, text: "# 第一章 风起" }]);
  assert.equal(out, "# 第一章 风起\n正文。\n");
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
