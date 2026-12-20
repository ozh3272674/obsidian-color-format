import { test } from "node:test";
import assert from "node:assert/strict";
import { loadMain } from "../_harness.mjs";

const cf = loadMain();

test("splitLines: 空文本返回空数组，普通文本按行切分", () => {
  assert.deepEqual(cf.splitLines(""), []);
  const lines = cf.splitLines("甲\n乙");
  assert.equal(lines.length, 2);
  assert.equal(lines[0].text, "甲");
  assert.equal(lines[1].text, "乙");
  assert.equal(lines[0].endWithNewline, 2);
});

test("classifyLines: 识别结构行与正文行", () => {
  const text = [
    "---",
    "title: t",
    "---",
    "# 标题",
    "第1章 风起",
    "[^1]: 脚注",
    "[ref]: https://example.com",
    "^bid",
    "| a | b |",
    "> [!note] 提示",
    "> 引用",
    "- 列表项",
    "",
    "    缩进代码",
    "```",
    "code",
    "```",
    "$$",
    "x^2",
    "$$",
    "%% 注释 %%",
    "",
    "普通正文",
  ].join("\n");
  const lines = cf.classifyLines(text);
  const byText = new Map(lines.map((l) => [l.text.trim(), l.kind]));
  assert.equal(lines[0].kind, "frontmatter");
  assert.equal(byText.get("title: t"), "frontmatter");
  assert.equal(byText.get("# 标题"), "heading");
  assert.equal(byText.get("第1章 风起"), "chapter-title");
  assert.equal(byText.get("[^1]: 脚注"), "footnote-def");
  assert.equal(byText.get("[ref]: https://example.com"), "link-ref");
  assert.equal(byText.get("^bid"), "block-id");
  assert.equal(byText.get("| a | b |"), "table");
  assert.equal(byText.get("> [!note] 提示"), "callout-head");
  assert.equal(byText.get("> 引用"), "quote");
  assert.equal(byText.get("- 列表项"), "list");
  assert.equal(byText.get("缩进代码"), "indented-code");
  assert.equal(byText.get("$$"), "math-block");
  assert.equal(byText.get("%% 注释 %%"), "comment");
  assert.equal(byText.get("普通正文"), "text");
});

test("isChapterTitle: 标题长度、句末标点与缩进规则", () => {
  assert.equal(cf.isChapterTitle("第一章 风起"), true);
  assert.equal(cf.isChapterTitle("　　第一章 风起"), true);
  assert.equal(cf.isChapterTitle("第一章 风起。"), false);
  assert.equal(cf.isChapterTitle("这一章不是章节名"), false);
});

test("slice: 短段落与空行合并为同一正文块（D-10）", () => {
  const plan = cf.slice("第一段\n\n第二段\n\n第三段\n");
  assert.equal(plan.blocks.length, 1);
  assert.equal(plan.source.slice(plan.blocks[0].from, plan.blocks[0].to), "第一段\n\n第二段\n\n第三段");
  assert.doesNotThrow(() => cf.assertTiling(plan.source, plan.spans));
});

test("slice: 标题、列表、代码等保护区保持独立", () => {
  const text = "前言\n\n# 标题\n\n- 列表项\n\n```\ncode\n```\n";
  const plan = cf.slice(text);
  assert.equal(plan.source.slice(plan.blocks[0].from, plan.blocks[0].to), "前言");
  const reasons = plan.spans.map((s) => s.reason).filter(Boolean);
  assert.ok(reasons.includes("heading"));
  assert.ok(reasons.includes("list-marker"));
  assert.ok(reasons.includes("fence"));
  assert.doesNotThrow(() => cf.assertTiling(plan.source, plan.spans));
});

test("slice: stats 报告块数与受保护字符", () => {
  const plan = cf.slice("# 标题\n\n正文块\n");
  const stats = cf.sliceStats(plan);
  assert.equal(stats.blockCount, 1);
  assert.equal(stats.chapterTitleLines.length, 0);
  assert.ok(stats.protectedReasons.heading > 0);
});

test("maskInline/unmask: 行内结构占位后可以无损还原", () => {
  const text = "看 **加粗**、[链接](https://a.com)、`code`、$x^2$ 和 #tag。";
  const m = cf.maskInline(text);
  assert.equal(m.ok, true);
  assert.ok(m.tokens.length >= 5);
  assert.notEqual(m.masked, text);
  assert.equal(cf.unmask(m.masked, m.tokens), text);
  assert.equal(cf.checkPlaceholders(m.masked, m.tokens, m.masked).ok, true);
});

test("checkPlaceholders: 丢占位符与多出私用区字符都拒绝", () => {
  const text = "**加粗** 和 *斜体*";
  const m = cf.maskInline(text);
  const first = String.fromCharCode(0xe000);
  const second = String.fromCharCode(0xe001);
  assert.equal(cf.checkPlaceholders(first + second, m.tokens, m.masked).ok, true);
  const missing = cf.checkPlaceholders(first, m.tokens, m.masked);
  assert.equal(missing.ok, false);
  const ordered = cf.checkPlaceholders(second + first, m.tokens, m.masked);
  assert.equal(ordered.ok, false);
});

test("reflow: 只替换指定正文块，保护区原样保留", () => {
  const source = "# 标题\n\n正文一\n\n正文二\n";
  const plan = cf.slice(source);
  const replacements = new Map([[plan.blocks[0].index, "正文一改"]]);
  const out = cf.reflow(plan, replacements);
  assert.equal(out.text, "# 标题\n\n正文一改\n");
  assert.deepEqual(out.applied, [plan.blocks[0].index]);
  assert.equal(out.blockRanges.length, 1);
});

test("chunker: cutByBudget 在预算附近按标点优先切分", () => {
  const text = "一二三四五。六七八九十。十一十二。";
  const cuts = cf.cutByBudget(text, 0, text.length, 6);
  assert.ok(cuts.length >= 2);
  assert.equal(cuts[0].from, 0);
  assert.ok(cuts[0].to <= 12);
  assert.equal(cuts[cuts.length - 1].to, text.length);
});

test("chunker: safeCut 不把代理对从中间切开", () => {
  const text = "😀x";
  assert.equal(cf.safeCut(text, 1, text.length), 0);
  assert.equal(cf.safeCut(text, 2, text.length), 2);
});

test("chunker: splitBlock 结果覆盖原文且不超预算（除单字符）", () => {
  const text = "甲".repeat(50);
  const parts = cf.splitBlock(text, 20);
  assert.ok(parts.length >= 3);
  assert.equal(parts[0].from, 0);
  assert.equal(parts[parts.length - 1].to, text.length);
  for (let i = 1; i < parts.length; i++) assert.equal(parts[i].from, parts[i - 1].to);
});

test("chunkMaxChars/completionBudget: 预算有上下界", () => {
  assert.ok(cf.chunkMaxChars(0) >= 1);
  assert.ok(cf.chunkMaxChars(100000) <= 8192);
  assert.ok(cf.completionBudget(100, 1000) > 0);
});

test("validatePreserved: 核心字序一致时通过", () => {
  const r = cf.validatePreserved("这是一句话。", "这是一句话！");
  assert.equal(r.ok, true);
  assert.equal(r.coreEqual, true);
});

test("validatePreserved: 核心字序被改动时拒绝", () => {
  const r = cf.validatePreserved("甲乙丙丁", "甲乙丁丙");
  assert.equal(r.ok, false);
  assert.match(r.reason, /核心字序/);
});

test("validatePreserved: 长度增幅与减幅超限时拒绝", () => {
  const grow = cf.validatePreserved("甲".repeat(20), "甲".repeat(30));
  assert.equal(grow.ok, false);
  assert.match(grow.reason, /长度增幅/);
  const shrink = cf.validatePreserved("这是一段很长的正文内容", "短");
  assert.equal(shrink.ok, false);
  assert.match(shrink.reason, /长度减幅/);
});

test("D-09: 原文核心字数不足 20 时不判长度增幅", () => {
  const orig = "甲乙丙丁戊己庚辛壬癸";
  const next = orig + "子丑寅卯辰";
  const r = cf.validatePreserved(orig, next, { maxGrow: 0.15, minSimilarity: 0.5 });
  assert.equal(r.ok, true);
  assert.equal(r.growRatio > 0.15, true);
});

test("validatePreserved: 允许子序列（删广告/水印）时通过", () => {
  const r = cf.validatePreserved("正文广告正文", "正文正文", { allowSubsequence: true, maxShrink: 0.5 });
  assert.equal(r.ok, true);
});

test("revertParticleSubstitutions: 同位置的的地得被替换时可还原", () => {
  const r = cf.revertParticleSubstitutions("轻轻地关上", "轻轻的关上");
  assert.equal(r.aligned, true);
  assert.equal(r.fixed, 1);
  assert.equal(r.text, "轻轻地关上");
});

test("validateStructure: 段落空行减少时拒绝", () => {
  const r = cf.validateStructure("甲\n\n乙\n", "甲\n乙\n");
  assert.equal(r.ok, false);
  assert.ok(r.diffs.some((d) => d.key === "paragraphBreak"));
});

test("validateStructure: 段落空行增加时放行（单向校验）", () => {
  const r = cf.validateStructure("甲\n\n乙\n", "甲\n\n\n乙\n");
  assert.equal(r.ok, true);
});

test("validateStructure: 保留所有结构 token 时通过", () => {
  const text = "# 标题\n\n- 列表\n> 引用\n| a | b |\n正文 **加粗** `code`\n";
  const r = cf.validateStructure(text, text);
  assert.equal(r.ok, true);
  assert.equal(r.diffs.length, 0);
});

test("validateStructure: 删除列表项或 wikilink 时拒绝", () => {
  const r1 = cf.validateStructure("- 列表项\n", "\n");
  assert.equal(r1.ok, false);
  const r2 = cf.validateStructure("看 [[页面]]。", "看 页面。");
  assert.equal(r2.ok, false);
});

test("diffStructure: 描述可读的差异", () => {
  const diffs = cf.diffStructure("**粗**", "粗");
  assert.ok(diffs.some((d) => d.key === "emphasis" && d.after < d.before));
  const text = cf.describeDiffs(diffs);
  assert.match(text, /emphasis/);
});

test("writeback: headingSpaceInsertions 为标题后补空行生成插入", () => {
  const text = "# 标题\n正文\n";
  const inserts = cf.headingSpaceInsertions(text);
  assert.equal(inserts.length, 1);
  assert.equal(inserts[0].from, inserts[0].to);
  assert.equal(inserts[0].text, "\n");
  assert.equal(cf.applyTextChanges(text, inserts), "# 标题\n\n正文\n");
});

test("writeback: buildBlockChanges 只输出有变化的正文块", () => {
  const prepared = cf.prepare("正文一\n");
  const source = prepared.plan.source;
  const b = prepared.plan.blocks[0];
  const changes = cf.buildBlockChanges(prepared, new Map([[b.index, "正文一改"]]));
  assert.equal(changes.length, 1);
  assert.equal(changes[0].from, b.from);
  assert.equal(changes[0].to, b.to);
  assert.equal(changes[0].text, "正文一改");
  assert.equal(source.slice(b.from, b.to), "正文一");
});

test("B-13: 未闭合 frontmatter 不把全文吞进保护区", () => {
  const prepared = cf.prepare("---\n正文一\n正文二\n", {});
  assert.ok(prepared.jobs.length > 0);
  assert.ok(prepared.jobs.some((j) => j.raw.includes("正文二")));
});

test("B-14: HTML void 元素（img/br/hr 等）不吞后续正文", () => {
  const prepared = cf.prepare('正文一\n<img src="a.png">\n正文二\n', {});
  assert.ok(prepared.jobs.some((j) => j.raw.includes("正文二")));
});

test("T-07: 含 | 的普通正文行按表格保护区处理，切片往返逐字节不变", () => {
  const src = "前文。\n\n这是一句含 | 竖线的正文。\n\n后文。\n";
  const plan = cf.slice(src);
  assert.ok(plan.spans.some((s) => s.reason === "table" && src.slice(s.from, s.to).includes("竖线")));
  assert.equal(cf.reflow(plan, new Map()).text, src);
  assert.equal(cf.prepare(src).jobs.some((j) => j.raw.includes("竖线")), false);
});
