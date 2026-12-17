import { test } from "node:test";
import assert from "node:assert/strict";
import { loadMain } from "../_harness.mjs";

const cf = loadMain();
const light = cf.pickPalette(null, "light");

test("tokenColor: 字符分类", () => {
  assert.equal(cf.isNumberChar("5"), true);
  assert.equal(cf.isNumberChar("①"), true);
  assert.equal(cf.isNumberChar("五"), false);
  assert.equal(cf.isLetterChar("A"), true);
  assert.equal(cf.isLetterChar("Ａ"), true);
  assert.equal(cf.isLetterChar("五"), false);
  assert.equal(cf.isCombiningMark("\u0301"), true);
  assert.equal(cf.isUnitPrefix("μ"), true);
  assert.equal(cf.isUnitPrefix("m"), false);
});

test("tokenColor: scanWord 识别英文数字与连接符", () => {
  const chars = Array.from("3.14 well-known don't");
  assert.equal(cf.scanWord(chars, 0), 4);
  const w = chars.slice(0, cf.scanWord(chars, 0)).join("");
  assert.equal(w, "3.14");
});

test("tokenColor: colorizeLine 按引号、括号、数字、英文分段", () => {
  const state = cf.newColorState();
  const segs = cf.colorizeLine("他说：“你好”", state);
  assert.ok(segs.some((s) => s.key === "txtrQuoteInner"));
  assert.equal(segs.map((s) => s.text).join(""), "他说：“你好”");
  const segs2 = cf.colorizeLine("数字123英文abc", cf.newColorState());
  const keys = segs2.map((s) => s.key);
  assert.ok(keys.includes("txtrNumber"));
  assert.ok(keys.includes("txtrEnglish"));
  assert.equal(segs2.map((s) => s.text).join(""), "数字123英文abc");
});

test("tokenColor: 跨行引号在状态中保持", () => {
  const state = cf.newColorState();
  const a = cf.colorizeLine("“第一行", state);
  const b = cf.colorizeLine("第二行”", state);
  assert.equal(a[a.length - 1].key, "txtrQuoteInner");
  assert.equal(b[0].key, "txtrQuoteInner");
});

test("palette: 颜色校验与高亮色查找", () => {
  assert.equal(cf.isHexColor("#abc"), true);
  assert.equal(cf.isHexColor("#a1b2c3"), true);
  assert.equal(cf.isHexColor("red"), false);
  assert.equal(cf.hexToRgb("#fff").join(","), "255,255,255");
  assert.deepEqual(cf.hexToRgb("bad"), null);
  const red = cf.highlightColorOf("#e74c3c");
  assert.ok(red);
  assert.equal(cf.highlightColorByEmoji("🔴").id, red.id);
  assert.equal(cf.wrapHighlight("文字", red.fallback), `==${red.emoji}文字==`);
});

test("palette: pickPalette/pickSwitches/sanitizePresetName 边界", () => {
  const p = cf.pickPalette({ chapterTitle: "#ff0000", txtrNumber: "not-color" }, "light");
  assert.equal(p.txtrNumber, light.txtrNumber);
  assert.ok(cf.isHexColor(p.chapterTitle));
  const sw = cf.pickSwitches({ txtrQuoteInner: false, txtrNumber: "x", unknown: true });
  assert.deepEqual(sw, { txtrQuoteInner: false });
  const eff = cf.resolveEffectivePalette(light, { txtrQuoteInner: false });
  assert.equal(eff.txtrQuoteInner, "");
  assert.equal(eff.txtrNumber, light.txtrNumber);
  assert.equal(cf.sanitizePresetName("  我的方案  "), "我的方案");
  assert.equal(cf.sanitizePresetName(""), "自定义");
});

test("palette: stripHighlights/stripWrapping 剥除六色高亮与行尾标记", () => {
  const red = cf.highlightColorByEmoji("🔴");
  const input = `前${cf.wrapHighlight("文字", red.fallback)}后<!--cf-->`;
  assert.equal(cf.stripHighlights(`前${cf.wrapHighlight("文字", red.fallback)}后`), "前文字后");
  assert.equal(cf.stripWrapping(input), "前文字后");
  assert.equal(cf.stripWrapping("==普通== 不是高亮"), "==普通== 不是高亮");
});

test("palette: escapeHtml/unescapeHtml 往返", () => {
  const s = "<a>&\"'";
  const escaped = cf.escapeHtml(s);
  assert.equal(cf.unescapeHtml(escaped), s);
  assert.equal(cf.escapeHtml("a&b"), "a&amp;b");
});

test("palette: inlineSyntaxRanges 识别行内代码、加粗、链接", () => {
  const line = "看 **加粗** 和 `代码` 和 [链接](url)";
  const ranges = cf.inlineSyntaxRanges(line);
  assert.ok(ranges.length >= 3);
  for (const r of ranges) assert.ok(r.to > r.from);
});

test("palette: applyPaletteToMarkdown 写出高亮语法并可幂等重复保存", () => {
  const source = "第一段文字。\n\n第二段 123 和 abc。\n";
  const r1 = cf.applyPaletteToMarkdown(source, light);
  assert.equal(r1.changed, true);
  assert.match(r1.markdown, /<!--cf-->/);
  assert.match(r1.markdown, /==/);
  const r2 = cf.applyPaletteToMarkdown(r1.markdown, light);
  assert.equal(r2.markdown, r1.markdown);
});

test("palette: applyPaletteToMarkdown 不修改代码块、公式、表格与 frontmatter", () => {
  const source = "---\ntitle: t\n---\n\n```\ncode 123\n```\n\n$$\nx^2\n$$\n\n| a | 1 |\n\n正文 123。\n";
  const out = cf.applyPaletteToMarkdown(source, light);
  assert.ok(out.markdown.includes("```\ncode 123\n```"));
  assert.ok(out.markdown.includes("$$\nx^2\n$$"));
  assert.ok(out.markdown.includes("| a | 1 |"));
  assert.ok(out.markdown.includes("title: t"));
});

test("heading: toChineseNumber 与 stripHeadingNumber", () => {
  assert.equal(cf.toChineseNumber(1), "一");
  assert.equal(cf.toChineseNumber(10), "十");
  assert.equal(cf.toChineseNumber(12), "十二");
  assert.equal(cf.toChineseNumber(20), "二十");
  assert.equal(cf.toChineseNumber(21), "二十一");
  assert.equal(cf.stripHeadingNumber("第一章 风起"), "风起");
  assert.equal(cf.stripHeadingNumber("1.2 小节"), "小节");
  assert.equal(cf.stripHeadingNumber("一、背景"), "背景");
});

test("heading: headingPrefix 按编号样式生成前缀", () => {
  const state = cf.newHeadingCounter();
  assert.equal(cf.headingPrefix(state, 2, "chinese"), "第一章 ");
  assert.equal(cf.headingPrefix(state, 3, "chinese"), "第一节 ");
  assert.equal(cf.headingPrefix({ h2: 0, h3: 0 }, 2, "digit"), "第1章 ");
  assert.equal(cf.headingPrefix({ h2: 0, h3: 0 }, 3, "digit"), "第1节 ");
  assert.equal(cf.headingPrefix({ h2: 0, h3: 0 }, 2, "plain"), "1 ");
  assert.equal(cf.headingPrefix({ h2: 1, h3: 0 }, 3, "plain"), "1.1 ");
});

test("heading: looksLikeHeading 按码点计数、拒句末标点与结构行", () => {
  const emojiTitle = `第一章 ${"😀".repeat(20)}`;
  assert.equal(cf.looksLikeHeading(emojiTitle), true);
  assert.equal(cf.looksLikeHeading("啊".repeat(40)), true);
  assert.equal(cf.looksLikeHeading("啊".repeat(41)), false);
  assert.equal(cf.looksLikeHeading("一句话。"), false);
  assert.equal(cf.looksLikeHeading("- 列表项"), false);
  assert.equal(cf.looksLikeHeading("# 已有标题"), false);
});

test("heading: splitChapterTitleDialogue 与 splitChapterTitleAtEnd", () => {
  const start = cf.splitChapterTitleDialogue("第十五章 标题 上 “对话开始”");
  assert.equal(start.title, "第十五章 标题 上");
  assert.equal(start.rest, "“对话开始”");
  const end = cf.splitChapterTitleAtEnd("正文…… 第十八章 新章节标题");
  assert.equal(end.title, "第十八章 新章节标题");
  assert.match(end.before, /正文……/);
  assert.equal(cf.splitChapterTitleDialogue("普通正文 “引用”"), null);
});

test("heading: annotateHeadingLines 补 # 并保留既有标题基准", () => {
  const out = cf.annotateHeadingLines("第一章 风起\n正文。\n");
  assert.equal(out.candidates, 1);
  assert.equal(out.promoted, 1);
  assert.equal(out.edits[0].line, 0);
  assert.equal(out.edits[0].text, "# 第一章 风起");
  const base = cf.annotateHeadingLines("## 既有章\n第一章 风起\n");
  assert.equal(base.edits[0].text, "## 第一章 风起");
});

test("heading: annotateHeadingLines 对章节标题+对话拆行", () => {
  const out = cf.annotateHeadingLines("第十五章 标题 上 “对话”\n");
  assert.equal(out.edits[0].text, "# 第十五章 标题 上\n“对话”");
});

test("heading: annotateHeadingLines 对段末章节标题拆行", () => {
  const out = cf.annotateHeadingLines("正文内容…… 第十八章 新标题\n");
  assert.equal(out.edits[0].text, "正文内容……\n# 第十八章 新标题");
});

test("heading: annotateHeadingLines 返回超出 h6 的跳过数量", () => {
  const md = "##### 既有\n第一章 风起\n第一节 小节\n1.1 小节\n";
  const out = cf.annotateHeadingLines(md);
  assert.equal(out.candidates, 3);
  assert.equal(out.promoted, 2);
  assert.equal(out.skipped, 1);
  assert.equal(out.edits.length, 2);
});

test("heading: annotateHeadingLines 无跳过时 skipped 为 0", () => {
  const out = cf.annotateHeadingLines("第一章 风起\n正文。\n");
  assert.equal(out.skipped, 0);
});

test("heading: headingLevelRange/shiftHeadingLevels/resetHeadingLevels", () => {
  const md = "## 一\n### 二\n#### 三\n";
  assert.deepEqual(cf.headingLevelRange(md), { min: 2, max: 4 });
  const up = cf.shiftHeadingLevels(md, -1);
  assert.equal(up.changed, true);
  assert.equal(up.markdown, "# 一\n## 二\n### 三\n");
  const blocked = cf.shiftHeadingLevels("# 顶\n## 二\n", -1);
  assert.equal(blocked.blocked, true);
  const reset = cf.resetHeadingLevels("## 一\n### 二\n### 三\n## 四\n");
  assert.equal(reset.markdown, "# 一\n## 二\n## 三\n# 四\n");
});

test("heading: applyPaletteToMarkdown 支持标题等级重置并保留行尾样式", () => {
  const src = "## 一\n### 二\n正文。\n";
  const out = cf.applyPaletteToMarkdown(src, light, { level: { kind: "reset" }, headingStyle: "plain" });
  assert.equal(out.changed, true);
  assert.notEqual(out.blocked, true);
  assert.match(out.markdown, /^# /);
  assert.match(out.markdown, /\n## /);
  assert.match(out.markdown, /\n正文。/);
});

test("heading: applyPaletteToMarkdown 对越界平移返回 blocked", () => {
  const out = cf.applyPaletteToMarkdown("###### 末级\n", light, { level: { kind: "shift", delta: 1 } });
  assert.equal(out.blocked, true);
  assert.equal(out.changed, false);
  assert.equal(out.markdown, "###### 末级\n");
});

test("paletteStore: pickPaletteState 补默认并清洗配色", () => {
  const st = cf.pickPaletteState({ headingStyle: "bad", crossLine: false });
  assert.equal(st.headingStyle, "digit");
  assert.equal(st.crossLine, false);
  assert.ok(st.light && st.dark);
});

test("scrollSync: 滚动比例映射与边界", () => {
  assert.equal(cf.scrollableRange({ scrollHeight: 300, clientHeight: 100 }), 200);
  assert.equal(cf.scrollableRange({ scrollHeight: 100, clientHeight: 300 }), 0);
  assert.equal(cf.mapScrollTop(50, { scrollHeight: 300, clientHeight: 100 }, { scrollHeight: 500, clientHeight: 100 }), 100);
  assert.equal(cf.mapScrollTop(0, { scrollHeight: 300, clientHeight: 100 }, { scrollHeight: 500, clientHeight: 100 }), 0);
  assert.equal(cf.mapScrollTop(200, { scrollHeight: 300, clientHeight: 100 }, { scrollHeight: 500, clientHeight: 100 }), 400);
});
