import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { loadMain, obsidianStub } from "../_harness.mjs";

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

test("D-02: 序章/楔子/引言/前言/附录/后记/尾声/番外 作为一级候选", () => {
  const words = ["序章", "楔子", "引言", "前言", "附录", "后记", "尾声", "番外"];
  for (const w of words) {
    const out = cf.annotateHeadingLines(`${w} 标题\n正文。\n`);
    assert.equal(out.candidates, 1, w);
    assert.equal(out.promoted, 1, w);
    assert.equal(out.edits[0].text, `# ${w} 标题`, w);
  }
});

test("D-02: 普通正文以章节词开头但无分隔时不误标", () => {
  assert.equal(cf.annotateHeadingLines("前言不搭后语\n正文。\n").candidates, 0);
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

test("D-03: resetHeadingLevels 消除既有标题跳级并保持兄弟关系", () => {
  const r = cf.resetHeadingLevels("## 一\n#### 二\n#### 三\n");
  assert.equal(r.changed, true);
  assert.equal(r.markdown, "# 一\n## 二\n## 三\n");
  assert.equal(r.count, 3);
});

test("D-03: resetHeadingLevels 嵌套子标题保持相对层级", () => {
  const r = cf.resetHeadingLevels("## 一\n#### 二\n##### 三\n### 四\n");
  assert.equal(r.markdown, "# 一\n## 二\n### 三\n## 四\n");
});

test("D-03: resetHeadingLevels 在已从 h1 起始时仍消除跳级", () => {
  const r = cf.resetHeadingLevels("# 一\n### 二\n### 三\n");
  assert.equal(r.changed, true);
  assert.equal(r.from, 1);
  assert.equal(r.markdown, "# 一\n## 二\n## 三\n");
});

test("D-03: resetHeadingLevels 无跳级且已从 h1 起始时不变", () => {
  const src = "# 一\n## 二\n## 三\n";
  const r = cf.resetHeadingLevels(src);
  assert.equal(r.changed, false);
  assert.equal(r.markdown, src);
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

test("D-01: pickHeadingLevel 默认开启，显式 false 关闭", () => {
  assert.deepEqual(cf.pickHeadingLevel(undefined), { enabled: true });
  assert.deepEqual(cf.pickHeadingLevel({}), { enabled: true });
  assert.deepEqual(cf.pickHeadingLevel({ enabled: false }), { enabled: false });
});

test("D-01: refreshLevelUi 关闭时徽标为 —、三按钮全灰、开关关闭", () => {
  const makeBtn = () => ({
    disabled: false, title: "",
    setAttribute(k, v) { this[k] = v; }
  });
  const badge = { text: "", attrs: {}, setText(t) { this.text = t; }, setAttribute(k, v) { this.attrs[k] = v; } };
  const classes = new Set(["is-on"]);
  const toggle = {
    attrs: {},
    classList: { add(c) { classes.add(c); }, remove(c) { classes.delete(c); } },
    setAttribute(k, v) { this.attrs[k] = v; }
  };
  const ctx = {
    lastSourceText: "## 一\n",
    plugin: { paletteState: { headingLevel: { enabled: false } } },
    levelBadge: badge, levelToggle: toggle,
    levelBtnPromote: makeBtn(), levelBtnUp: makeBtn(), levelBtnDown: makeBtn()
  };
  cf.PreviewView.prototype.refreshLevelUi.call(ctx);
  assert.equal(badge.text, "—");
  assert.match(badge.tooltip, /已关闭/);
  assert.equal(classes.has("is-on"), false);
  assert.equal(toggle.attrs["aria-checked"], "false");
  for (const b of [ctx.levelBtnPromote, ctx.levelBtnUp, ctx.levelBtnDown]) {
    assert.equal(b.disabled, true);
    assert.equal(b.tooltip, "标题等级已在配置里关闭");
  }
});

test("D-01: refreshLevelUi 开启时徽标显示当前等级、开关开启", () => {
  const makeBtn = () => ({ disabled: false, title: "", setAttribute(k, v) { this[k] = v; } });
  const badge = { text: "", attrs: {}, setText(t) { this.text = t; }, setAttribute(k, v) { this.attrs[k] = v; } };
  const classes = new Set();
  const toggle = {
    attrs: {},
    classList: { add(c) { classes.add(c); }, remove(c) { classes.delete(c); } },
    setAttribute(k, v) { this.attrs[k] = v; }
  };
  const ctx = {
    lastSourceText: "# 一\n### 二\n",
    plugin: { paletteState: { headingLevel: { enabled: true } } },
    levelBadge: badge, levelToggle: toggle,
    levelBtnPromote: makeBtn(), levelBtnUp: makeBtn(), levelBtnDown: makeBtn()
  };
  cf.PreviewView.prototype.refreshLevelUi.call(ctx);
  assert.equal(badge.text, "h1");
  assert.match(badge.tooltip, /只读/);
  assert.equal(classes.has("is-on"), true);
  assert.equal(toggle.attrs["aria-checked"], "true");
  assert.equal(ctx.levelBtnPromote.disabled, false);
  assert.equal(ctx.levelBtnUp.disabled, true);
  assert.equal(ctx.levelBtnDown.disabled, false);
  assert.match(ctx.levelBtnUp.tooltip, /已有 h1/);
});

test("D-07: writeMarkdown 编辑器路径保留多选/区间选区并映射偏移", async () => {
  const oldText = "## 一\n正文\n";
  const newText = "# 一\n正文\n";
  const posToOffset = (text) => (pos) => {
    const lines = text.split("\n");
    let off = 0;
    for (let i = 0; i < pos.line; i += 1) off += lines[i].length + 1;
    return off + pos.ch;
  };
  const offsetToPos = (text) => (off) => {
    const lines = text.split("\n");
    let remain = off;
    for (let i = 0; i < lines.length; i += 1) {
      if (remain <= lines[i].length || i === lines.length - 1) return { line: i, ch: Math.min(remain, lines[i].length) };
      remain -= lines[i].length + 1;
    }
    return { line: lines.length - 1, ch: lines[lines.length - 1].length };
  };
  let current = oldText;
  let selections = [];
  const editor = {
    getValue: () => current,
    lastLine: () => current.split("\n").length - 1,
    getLine: (n) => current.split("\n")[n],
    getCursor: () => ({ line: 0, ch: 0 }),
    listSelections: () => [
      { anchor: { line: 1, ch: 0 }, head: { line: 1, ch: 2 } },
      { anchor: { line: 0, ch: 3 }, head: { line: 0, ch: 4 } }
    ],
    posToOffset: (pos) => posToOffset(oldText)(pos),
    offsetToPos: (off) => offsetToPos(current)(off),
    transaction: (tx) => { current = tx.changes[0].text; },
    setSelections: (ranges) => { selections = ranges; },
    setCursor: () => { throw new Error("不应退化到 setCursor"); }
  };
  const ctx = {
    findEditorView: () => ({ editor }),
    app: { vault: { process: async () => { throw new Error("不应走 vault.process"); } } }
  };
  await cf.PreviewView.prototype.writeMarkdown.call(ctx, { path: "x.md" }, newText);
  assert.equal(current, newText);
  assert.equal(selections.length, 2);
  assert.deepEqual(selections[0], { anchor: { line: 1, ch: 0 }, head: { line: 1, ch: 2 } });
  assert.deepEqual(selections[1], { anchor: { line: 0, ch: 2 }, head: { line: 0, ch: 3 } });
});

test("C5/P2-3: 无编辑器分支在 vault.process 回调内基于最新 data 重算标题操作", async () => {
  let store = "## 一\n";
  const file = { extension: "md", path: "no-editor.md" };
  const ctx = {
    file,
    app: {
      workspace: { getActiveFile: () => file },
      vault: { process: async (_f, cb) => { store = cb(store); } }
    },
    plugin: { paletteState: { headingLevel: { enabled: true } } },
    levelBusy: false,
    lastSourceText: null,
    readSource: async () => {
      const initial = store;
      store = "### 二\n";
      return initial;
    },
    findEditorView: () => null,
    renderPreview: async () => {},
    renderSettings: () => {}
  };
  ctx.writeMarkdown = cf.PreviewView.prototype.writeMarkdown;
  await cf.PreviewView.prototype.applyLevelOp.call(ctx, { kind: "shift", delta: 1 });
  assert.equal(store, "#### 二\n");
  assert.equal(ctx.lastSourceText, "#### 二\n");
  assert.equal(ctx.levelBusy, false);
});

test("C5/P2-3: 回调内重算遇到越界时不覆盖并发修改", async () => {
  let store = "## 一\n";
  const file = { extension: "md", path: "no-editor2.md" };
  const ctx = {
    file,
    app: {
      workspace: { getActiveFile: () => file },
      vault: { process: async (_f, cb) => { store = cb(store); } }
    },
    plugin: { paletteState: { headingLevel: { enabled: true } } },
    levelBusy: false,
    lastSourceText: null,
    readSource: async () => {
      const initial = store;
      store = "# 一\n";
      return initial;
    },
    findEditorView: () => null,
    renderPreview: async () => {},
    renderSettings: () => {}
  };
  ctx.writeMarkdown = cf.PreviewView.prototype.writeMarkdown;
  await cf.PreviewView.prototype.applyLevelOp.call(ctx, { kind: "shift", delta: -1 });
  assert.equal(store, "# 一\n");
  assert.equal(ctx.lastSourceText, null);
  assert.equal(ctx.levelBusy, false);
});

test("C9/P2-6: 上色与定级共用 scanProtectedLines：HTML/注释/公式/表格逐字节不动", () => {
  const source = [
    "---",
    "title: t",
    "---",
    "",
    "<div>",
    "<!-- comment -->",
    "",
    "%%",
    "隐藏 123",
    "%%",
    "",
    "$$\nx^2\n$$",
    "",
    "| a | 1 |",
    "",
    "正文 123。",
    ""
  ].join("\n");
  const out = cf.applyPaletteToMarkdown(source, light);
  for (const piece of ["---\ntitle: t\n---", "<div>", "<!-- comment -->", "%%\n隐藏 123\n%%", "$$\nx^2\n$$", "| a | 1 |"]) {
    assert.ok(out.markdown.includes(piece), piece);
  }
  assert.match(out.markdown, /正文/);
});

test("D-04/V20j: editor.transaction 抛错路径给提示、无副作用并释放锁可重试", async () => {
  let current = "## 一\n";
  let attempts = 0;
  let setCursorCalls = 0;
  let setSelectionsCalls = 0;
  let fail = true;
  const editor = {
    getValue: () => current,
    lastLine: () => current.split("\n").length - 1,
    getLine: (n) => current.split("\n")[n],
    getCursor: () => ({ line: 0, ch: 0 }),
    listSelections: () => [{ anchor: { line: 0, ch: 0 }, head: { line: 0, ch: 0 } }],
    posToOffset: (pos) => pos.ch,
    offsetToPos: (off) => ({ line: 0, ch: off }),
    transaction: (tx) => {
      attempts += 1;
      if (fail) throw new Error("editor destroyed");
      current = tx.changes[0].text;
    },
    setCursor: () => { setCursorCalls += 1; },
    setSelections: () => { setSelectionsCalls += 1; }
  };
  const file = { extension: "md", path: "v20j.md" };
  const notices = obsidianStub.Notice.instances;
  const before = notices.length;
  const ctx = {
    file,
    app: {
      workspace: { getActiveFile: () => file },
      vault: { process: async () => { throw new Error("不应走 vault.process"); } }
    },
    plugin: { paletteState: { headingLevel: { enabled: true } } },
    levelBusy: false,
    lastSourceText: null,
    readSource: async () => current,
    findEditorView: () => ({ editor }),
    renderPreview: async () => {},
    renderSettings: () => {}
  };
  ctx.writeMarkdown = cf.PreviewView.prototype.writeMarkdown;
  const oldError = console.error;
  console.error = () => {};
  try {
    await cf.PreviewView.prototype.applyLevelOp.call(ctx, { kind: "shift", delta: -1 });
  } finally {
    console.error = oldError;
  }
  assert.equal(attempts, 1);
  assert.equal(current, "## 一\n");
  assert.equal(ctx.lastSourceText, null);
  assert.equal(ctx.levelBusy, false);
  assert.equal(setCursorCalls, 0);
  assert.equal(setSelectionsCalls, 0);
  assert.ok(notices.slice(before).some((n) => String(n.message).includes("写入失败，原文未改")));

  fail = false;
  await cf.PreviewView.prototype.applyLevelOp.call(ctx, { kind: "shift", delta: -1 });
  assert.equal(attempts, 2);
  assert.equal(current, "# 一\n");
  assert.equal(ctx.lastSourceText, "# 一\n");
  assert.equal(ctx.levelBusy, false);
});

test("D-04/M11: 编辑器通道写前检测只读文件，不改缓冲区、不报成功、锁释放后可重试", async () => {
  let current = "## 一\n";
  let attempts = 0;
  let allowWrite = false;
  const accessCalls = [];
  const notices = obsidianStub.Notice.instances;
  const editor = {
    getValue: () => current,
    lastLine: () => current.split("\n").length - 1,
    getLine: (n) => current.split("\n")[n],
    getCursor: () => ({ line: 0, ch: 0 }),
    listSelections: () => [{ anchor: { line: 0, ch: 0 }, head: { line: 0, ch: 0 } }],
    posToOffset: (pos) => pos.ch,
    offsetToPos: (off) => ({ line: 0, ch: off }),
    transaction: (tx) => {
      attempts += 1;
      current = tx.changes[0].text;
    },
    setCursor: () => {},
    setSelections: () => {}
  };
  const file = { extension: "md", path: "M11.md" };
  const ctx = {
    file,
    app: {
      workspace: { getActiveFile: () => file },
      vault: {
        adapter: { getFullPath: (p) => `C:/vault/${p}` },
        process: async () => { throw new Error("不应走 vault.process"); }
      }
    },
    plugin: { paletteState: { headingLevel: { enabled: true } } },
    levelBusy: false,
    lastSourceText: null,
    readSource: async () => current,
    findEditorView: () => ({ editor }),
    renderPreview: async () => {},
    renderSettings: () => {}
  };
  ctx.writeMarkdown = cf.PreviewView.prototype.writeMarkdown;
  const oldAccess = fs.accessSync;
  fs.accessSync = (p, mode) => {
    accessCalls.push({ p, mode });
    if (!allowWrite) {
      const err = new Error("EPERM: operation not permitted");
      err.code = "EPERM";
      throw err;
    }
  };
  const before = notices.length;
  const oldError = console.error;
  console.error = () => {};
  try {
    await cf.PreviewView.prototype.applyLevelOp.call(ctx, { kind: "shift", delta: -1 });
    const msgs = notices.slice(before).map((n) => String(n.message));
    assert.equal(accessCalls.length, 1);
    assert.equal(accessCalls[0].p, "C:/vault/M11.md");
    assert.equal(accessCalls[0].mode, fs.constants.W_OK);
    assert.equal(attempts, 0);
    assert.equal(current, "## 一\n");
    assert.equal(ctx.lastSourceText, null);
    assert.equal(ctx.levelBusy, false);
    assert.ok(msgs.some((m) => m.includes("写入失败，原文未改")));
    assert.equal(msgs.some((m) => m.includes("已调整")), false);

    allowWrite = true;
    await cf.PreviewView.prototype.applyLevelOp.call(ctx, { kind: "shift", delta: -1 });
  } finally {
    fs.accessSync = oldAccess;
    console.error = oldError;
  }
  assert.equal(accessCalls.length, 2);
  assert.equal(attempts, 1);
  assert.equal(current, "# 一\n");
  assert.equal(ctx.lastSourceText, "# 一\n");
  assert.equal(ctx.levelBusy, false);
});

test("D-04/V20i: vault.process 写失败后徽标与 lastSourceText 不变、不弹成功提示并可重试", async () => {
  let store = "## 一\n";
  let fail = true;
  let processCalls = 0;
  let renders = 0;
  let settings = 0;
  const file = { extension: "md", path: "v20i-badge.md" };
  const notices = obsidianStub.Notice.instances;
  const before = notices.length;
  const ctx = {
    file,
    app: {
      workspace: { getActiveFile: () => file },
      vault: {
        process: async (_f, cb) => {
          processCalls += 1;
          if (fail) throw new Error("disk full");
          store = cb(store);
        }
      }
    },
    plugin: { paletteState: { headingLevel: { enabled: true } } },
    levelBusy: false,
    lastSourceText: "## 一\n",
    readSource: async () => store,
    findEditorView: () => null,
    renderPreview: async () => { renders += 1; },
    renderSettings: () => { settings += 1; }
  };
  ctx.writeMarkdown = cf.PreviewView.prototype.writeMarkdown;
  const oldError = console.error;
  console.error = () => {};
  try {
    await cf.PreviewView.prototype.applyLevelOp.call(ctx, { kind: "shift", delta: -1 });
  } finally {
    console.error = oldError;
  }
  assert.equal(processCalls, 1);
  assert.equal(store, "## 一\n");
  assert.equal(ctx.lastSourceText, "## 一\n", "失败后徽标基准必须保持原值");
  assert.equal(ctx.levelBusy, false);
  assert.equal(renders, 0);
  assert.equal(settings, 0);
  const failedNotices = notices.slice(before).map((n) => String(n.message));
  assert.ok(failedNotices.some((m) => m.includes("写入失败，原文未改")));
  assert.equal(failedNotices.some((m) => m.includes("已调整")), false);

  fail = false;
  await cf.PreviewView.prototype.applyLevelOp.call(ctx, { kind: "shift", delta: -1 });
  assert.equal(processCalls, 2);
  assert.equal(store, "# 一\n");
  assert.equal(ctx.lastSourceText, "# 一\n");
  assert.equal(ctx.levelBusy, false);
  assert.equal(renders, 1);
  assert.equal(settings, 1);
});

test("P2-10/D-04: 慢速 vault.read 未返回时连点只读取一次并保持锁", async () => {
  let resolveRead;
  let readCalls = 0;
  const writes = [];
  const pending = new Promise((resolve) => { resolveRead = resolve; });
  const file = { extension: "md", path: "slow-read.md" };
  const ctx = {
    file,
    app: {
      workspace: { getActiveFile: () => file },
      vault: {
        read: () => {
          readCalls += 1;
          return pending;
        },
        process: async () => { throw new Error("不应走 vault.process"); }
      }
    },
    plugin: { paletteState: { headingLevel: { enabled: true } } },
    levelBusy: false,
    lastSourceText: null,
    findEditorView: () => null,
    renderPreview: async () => {},
    renderSettings: () => {},
    writeMarkdown: async (_f, markdown) => {
      writes.push(markdown);
      return { applied: true, markdown };
    }
  };
  ctx.readSource = cf.PreviewView.prototype.readSource;
  const op = { kind: "shift", delta: -1 };
  const first = cf.PreviewView.prototype.applyLevelOp.call(ctx, op);
  const second = cf.PreviewView.prototype.applyLevelOp.call(ctx, op);
  assert.equal(ctx.levelBusy, true);
  assert.equal(readCalls, 1, "第二次点击必须在锁上被丢弃，不得进入慢速读取");
  resolveRead("## 一\n");
  await Promise.all([first, second]);
  assert.equal(readCalls, 1);
  assert.deepEqual(writes, ["# 一\n"]);
  assert.equal(ctx.lastSourceText, "# 一\n");
  assert.equal(ctx.levelBusy, false);
});

test("B-15: stripWrapping 只剥除一次 bg 收尾，不删除用户自己的 </div>", () => {
  const input = '<div data-cf="bg">\n正文\n</div>\n<div>\n用户块\n</div>\n';
  const out = cf.stripWrapping(input);
  assert.ok(out.includes("<div>\n用户块\n</div>"), out);
});

test("B-16: 行内 HTML 标签原样保留，不转义也不给标签名染色", () => {
  const out = cf.applyPaletteToMarkdown("这是<b>加粗</b>文字", light);
  assert.ok(out.markdown.includes("<b>"), out.markdown);
  assert.ok(out.markdown.includes("</b>"), out.markdown);
  assert.equal(out.markdown.includes("&lt;"), false);
  assert.equal(out.markdown.includes("==🔵b=="), false);
});

test("B-17: paintTextNode 按 UTF-16 偏移重建含 emoji 高亮，不丢字", () => {
  const appended = [];
  const spans = [];
  const frag = {
    append(x) {
      appended.push(typeof x === "string" ? x : x.textContent);
    },
  };
  const doc = {
    createDocumentFragment: () => frag,
    createElement: () => {
      const s = { className: "", textContent: "" };
      spans.push(s);
      return s;
    },
  };
  const node = {
    nodeValue: "前==🔴红==后==🟢绿==",
    ownerDocument: doc,
    replaceWith() {},
  };
  cf.paintTextNode(node);
  assert.equal(appended.join(""), "前红后绿");
  assert.deepEqual(spans.map((s) => s.textContent), ["红", "绿"]);
});

test("B-02: 配色保存按编辑器缓冲区计算、先只读预检；失败不覆盖缓冲区不报成功", async () => {
  const file = { extension: "md", path: "save-test.md" };
  const palette = cf.pickPalette(null, "light");
  let current = "正文 123。\n";
  let tx = 0;
  let processCalls = 0;
  let setValueCalls = 0;
  let selections = [];
  const editor = {
    getValue: () => current,
    lastLine: () => current.split("\n").length - 1,
    getLine: (n) => current.split("\n")[n] ?? "",
    getCursor: () => ({ line: 0, ch: 0 }),
    listSelections: () => [{ anchor: { line: 0, ch: 0 }, head: { line: 0, ch: 0 } }],
    posToOffset: (pos) => pos.ch,
    offsetToPos: (off) => ({ line: 0, ch: off }),
    transaction: (obj) => { tx += 1; current = obj.changes[0].text; },
    setSelections: (ranges) => { selections = ranges; },
    setCursor: () => {},
    setValue: () => { setValueCalls += 1; },
  };
  const ctx = {
    file,
    theme: "light",
    app: {
      workspace: { getActiveFile: () => file },
      vault: {
        adapter: { getFullPath: (p) => `C:/vault/${p}` },
        process: async () => { processCalls += 1; throw new Error("不应走磁盘旧内容"); },
      },
    },
    plugin: { paletteState: { light: palette, dark: cf.pickPalette(null, "dark"), switches: {}, crossLine: true, headingStyle: "digit" } },
    findEditorView: () => ({ editor }),
    renderPreview: async () => {},
    setViewData() {},
  };
  ctx.writeMarkdown = cf.PreviewView.prototype.writeMarkdown;
  const notices = obsidianStub.Notice.instances;
  const oldAccess = fs.accessSync;
  let accesses = 0;
  fs.accessSync = () => { accesses += 1; };
  const before = notices.length;
  try {
    await cf.PreviewView.prototype.save.call(ctx);
    const msgs = notices.slice(before).map((n) => String(n.message));
    assert.equal(processCalls, 0);
    assert.equal(accesses, 1);
    assert.equal(tx, 1);
    assert.equal(setValueCalls, 0);
    assert.notEqual(current, "正文 123。\n");
    assert.ok(selections.length > 0);
    assert.ok(msgs.some((m) => m.includes("已写入配色") && m.includes("Ctrl+Z")));
  } finally {
    fs.accessSync = oldAccess;
  }

  // 只读文件：提示写入失败、原文未改；不改缓冲区、不弹成功
  let tx2 = 0;
  let setValue2 = 0;
  const editor2 = {
    ...editor,
    getValue: () => "正文 123。\n",
    transaction: () => { tx2 += 1; },
    setSelections: () => {},
    setValue: () => { setValue2 += 1; },
  };
  ctx.findEditorView = () => ({ editor: editor2 });
  const oldAccess2 = fs.accessSync;
  fs.accessSync = () => { const e = new Error("EPERM"); e.code = "EPERM"; throw e; };
  const before2 = notices.length;
  try {
    await cf.PreviewView.prototype.save.call(ctx);
    const msgs2 = notices.slice(before2).map((n) => String(n.message));
    assert.equal(tx2, 0);
    assert.equal(setValue2, 0);
    assert.ok(msgs2.some((m) => m.includes("写入失败，原文未改")), msgs2.join(" | "));
    assert.equal(msgs2.some((m) => m.includes("已写入配色")), false);
    assert.equal(msgs2.some((m) => m.includes("Ctrl+Z")), false, "失败提示不得承诺 Ctrl+Z 可撤销");
  } finally {
    fs.accessSync = oldAccess2;
  }
});

test("T-02: applyChanges 按 baseOffset 映射 offsetToPos；runLocalFormat 选区偏移写回正确", async () => {
  const rawCalls = [];
  const simpleEditor = { offsetToPos: (off) => ({ line: 0, ch: off }), transaction: (tx) => rawCalls.push(tx) };
  assert.equal(cf.applyChanges(simpleEditor, [{ from: 2, to: 4, text: "X" }], 5), 1);
  assert.deepEqual(rawCalls[0].changes, [{ from: { line: 0, ch: 7 }, to: { line: 0, ch: 9 }, text: "X" }]);

  const doc = "前言段落。\n\n正文第一行。\n\n结尾。\n";
  const selection = "正文第一行。";
  const selFrom = doc.indexOf(selection);
  assert.ok(selFrom > 0);
  let current = doc;
  let txCalls = 0;
  const offsetToPos = (off) => {
    const lines = current.split("\n");
    let remain = off;
    for (let i = 0; i < lines.length; i += 1) {
      if (remain <= lines[i].length || i === lines.length - 1) return { line: i, ch: Math.min(remain, lines[i].length) };
      remain -= lines[i].length + 1;
    }
    return { line: 0, ch: 0 };
  };
  const posToOffset = (pos) => {
    const lines = current.split("\n");
    let off = 0;
    for (let i = 0; i < pos.line; i += 1) off += lines[i].length + 1;
    return off + pos.ch;
  };
  let mapped = null;
  const editor = {
    getValue: () => current,
    offsetToPos,
    transaction: (tx) => {
      txCalls += 1;
      mapped = tx.changes.map((c) => ({ from: posToOffset(c.from), to: posToOffset(c.to), text: c.text }));
      for (const c of [...tx.changes].reverse()) {
        const from = posToOffset(c.from);
        const to = posToOffset(c.to);
        current = current.slice(0, from) + c.text + current.slice(to);
      }
    },
  };
  const notices = obsidianStub.Notice.instances;
  const before = notices.length;
  await cf.runLocalFormat(
    { settings: { maxTokens: 4096, detectChapterTitles: true }, app: { workspace: { getActiveFile: () => null } } },
    "indent",
    editor,
    true,
    selection,
    selFrom,
    null
  );
  assert.equal(txCalls, 1);
  assert.deepEqual(mapped, [{ from: selFrom, to: selFrom + selection.length, text: "　　正文第一行。" }]);
  assert.equal(current, doc.replace(selection, "　　正文第一行。"));
  assert.equal(current.slice(0, selFrom), "前言段落。\n\n");
  assert.ok(notices.slice(before).some((n) => String(n.message).includes("已写入 1 处修改")));
});

test("T-04: highlightPostProcessor 跳过保护区/屏蔽父节点，含 emoji 高亮重建不丢字", () => {
  const appended = [];
  const spans = [];
  const frag = { append(x) { appended.push(typeof x === "string" ? x : x.textContent); } };
  const doc = {
    createDocumentFragment: () => frag,
    createElement: () => {
      const s = { className: "", textContent: "" };
      spans.push(s);
      return s;
    },
  };
  const target = {
    nodeValue: "前==🔴红==😀后",
    parentElement: { tagName: "P", closest: () => null },
    ownerDocument: doc,
    replaced: false,
    replaceWith() { this.replaced = true; },
  };
  const skipped = [
    { nodeValue: "==🔴代码里的高亮==", parentElement: { tagName: "CODE", closest: () => null }, ownerDocument: doc, replaceWith() { throw new Error("不应处理 CODE"); } },
    { nodeValue: "==🟢屏蔽==内容", parentElement: { tagName: "P", closest: () => ({}) }, ownerDocument: doc, replaceWith() { throw new Error("不应处理 .cf-skip-hl"); } },
  ];
  const nodes = [target, ...skipped];
  const el = {
    ownerDocument: {
      ...doc,
      createTreeWalker: () => {
        let i = 0;
        return { nextNode: () => nodes[i++] ?? null };
      },
    },
  };
  cf.highlightPostProcessor(el);
  assert.equal(target.replaced, true);
  assert.equal(appended.join(""), "前红😀后");
  assert.deepEqual(spans.map((s) => s.textContent), ["红"]);
});

test("T-08: 配色边界：遗留 bg 容器剥除、行内 HTML 保留、background 选项不再改变输出", () => {
  const src = '<div data-cf="bg">\n正文 123。\n</div>\n\n<span>行内</span> 文字。\n';
  const a = cf.applyPaletteToMarkdown(src, light, { background: true });
  const b = cf.applyPaletteToMarkdown(src, light, { background: false });
  assert.equal(a.markdown, b.markdown);
  assert.equal(a.markdown.includes('data-cf="bg"'), false);
  assert.ok(a.markdown.includes("<span>行内</span>"));
  assert.equal(a.markdown.includes("&lt;span"), false);
});
