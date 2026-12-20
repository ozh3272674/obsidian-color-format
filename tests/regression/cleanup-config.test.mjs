import { test } from "node:test";
import assert from "node:assert/strict";
import { loadMain } from "../_harness.mjs";

const cf = loadMain();

test("cleanHtmlResidue: 去残留标签、注释、br 并解码实体", () => {
  const input = "<p>你好</p><br>世界&amp;朋友<!-- 注释 --><span>！</span>";
  const out = cf.cleanHtmlResidue(input);
  assert.equal(out, "你好\n世界&朋友！");
});

test("decodeHtmlEntities: 已知命名实体与数字实体", () => {
  assert.equal(cf.decodeHtmlEntities("&amp;&lt;&gt;&quot;&apos;"), "&<>\"'");
  assert.equal(cf.decodeHtmlEntities("&#x4E2D;&#25991;"), "中文");
  assert.equal(cf.decodeHtmlEntities("&unknown;"), "&unknown;");
});

test("mergeHardBreaks: 断句硬换行合并，完整句与结构行不合并", () => {
  assert.equal(cf.mergeHardBreaks("这是一个被硬\n断开的句子。"), "这是一个被硬断开的句子。");
  assert.equal(cf.mergeHardBreaks("第一句。\n第二句。"), "第一句。\n第二句。");
  assert.equal(cf.mergeHardBreaks("# 标题\n正文"), "# 标题\n正文");
});

test("mergeHardBreaks: 诗歌形态整块不合并", () => {
  const poem = "床前明月光\n疑是地上霜\n举头望明月\n低头思故乡";
  assert.equal(cf.mergeHardBreaks(poem), poem);
});

test("compressBlankLines: 连续空行压成一个，首尾空行去除", () => {
  assert.equal(cf.compressBlankLines("\n\n甲\n\n\n\n乙\n\n"), "甲\n\n乙");
});

test("normalizeHardBreakParagraphs: 行尾空白+空行改为纯空行分段", () => {
  const input = "上一段。  \n\n　　下一段。\n";
  const out = cf.normalizeHardBreakParagraphs(input);
  assert.equal(out, "上一段。\n\n　　下一段。\n");
});

test("normalizeHardBreakParagraphs: 合法硬换行（后跟正文）保持不变", () => {
  const input = "第一行  \n第二行\n";
  assert.equal(cf.normalizeHardBreakParagraphs(input), input);
});

test("normalizeHardBreakParagraphs: 标题后紧跟正文时补空行", () => {
  const input = "# 第十六章 标题\n　　正文第一段\n";
  assert.equal(cf.normalizeHardBreakParagraphs(input), "# 第十六章 标题\n\n　　正文第一段\n");
});

test("normalizeHardBreakParagraphs: 标题后已有空行不重复插入", () => {
  const input = "# 标题\n\n正文\n";
  assert.equal(cf.normalizeHardBreakParagraphs(input), input);
});

test("indentFirstLine: 给正文段首加两个全角空格，结构行不动", () => {
  const input = "正文\n# 标题\n- 列表项\n> 引用";
  assert.equal(cf.indentFirstLine(input), "　　正文\n# 标题\n- 列表项\n> 引用");
});

test("postProcess/preProcess: 组合后处理与 HTML 预处理", () => {
  assert.equal(cf.postProcess("甲  \n\n\n\n乙\n", { compressBlank: true, indent: false }), "甲\n\n乙");
  assert.equal(cf.preProcess("<b>甲</b>", { cleanHtml: true }), "甲");
  assert.equal(cf.preProcess("<b>甲</b>", { cleanHtml: false }), "<b>甲</b>");
});

test("localPresets: 已知预设本地执行，未知预设原样返回", () => {
  assert.equal(cf.isLocalOnlyPreset("html"), true);
  assert.equal(cf.isLocalOnlyPreset("punctuation"), false);
  assert.equal(cf.applyLocalPreset("<b>甲</b>", "html"), "甲");
  assert.equal(cf.applyLocalPreset("甲\n\n\n乙", "blankLines"), "甲\n\n乙");
  assert.equal(cf.applyLocalPreset("甲", "unknown"), "甲");
});

test("prompt: enabledTasks 按固定顺序输出启用项", () => {
  const tasks = cf.enabledTasks({
    htmlClean: true, blankLines: true, indent: false, mergeLines: false,
    punctuation: true, symbols: false, paragraphs: false, dialogue: false,
    garble: false, maskedChars: false, watermark: false, ads: false,
  });
  assert.deepEqual(tasks, ["htmlClean", "punctuation", "blankLines"]);
});

test("prompt: buildUserMessage 带上上下文参考与待校对正文", () => {
  const msg = cf.buildUserMessage({ text: "待改正文", contextBefore: "上文", contextAfter: "下文" });
  assert.match(msg, /【上文参考，勿修改】\n上文/);
  assert.match(msg, /【待校对正文】\n待改正文/);
  assert.match(msg, /【下文参考，勿修改】\n下文/);
  assert.equal(cf.hasContext({ contextBefore: "", contextAfter: "" }), false);
});

test("prompt: assembleSystemPrompt 仅补标点时约束核心字序", () => {
  const system = cf.assembleSystemPrompt({
    features: { punctuation: true }, range: "document", keepHtml: false,
    taskPrompts: {}, skill: undefined, contextBefore: "",
  });
  assert.match(system, /汉字字序必须与输入完全一致/);
  assert.match(system, /全文分段处理/);
});

test("settings: mergeSettings 补默认值并过滤非法项", () => {
  const s = cf.mergeSettings({
    features: { ads: true, unknown: true },
    oneClickPicks: ["punctuation", "punctuation", "removedFeature"],
    tokenPrice: { inputMiss: 2, inputHit: -1, output: "x" },
    balanceRefreshMinutes: 99999,
    taskPrompts: { punctuation: "  自定义  ", removed: "x", symbols: 123 },
    sectionCollapsed: ["ai", "ai", "", 1, "x".repeat(100)],
    autoNumberHeadings: false,
    skillSmartFormat: "x".repeat(40000),
  });
  assert.equal(s.features.ads, true);
  assert.equal(s.features.htmlClean, true);
  assert.deepEqual(s.oneClickPicks, ["punctuation"]);
  assert.deepEqual(s.tokenPrice, { inputMiss: 2, inputHit: 0, output: 0 });
  assert.equal(s.balanceRefreshMinutes, 30);
  assert.deepEqual(s.taskPrompts, { punctuation: "自定义" });
  assert.deepEqual(s.sectionCollapsed, ["ai"]);
  assert.equal(s.autoNumberHeadings, false);
  assert.equal(s.skillSmartFormat.length, 32000);
  assert.equal(s.model.apiKey, "");
});

test("settings: pickCollapsed 去重、裁剪空白并保留未知名", () => {
  assert.deepEqual(cf.pickCollapsed([" a ", "a", "removed-id", ""]), ["a", "removed-id"]);
  assert.deepEqual(cf.pickCollapsed(null), []);
});

test("settings: numOr0 与 pickRefreshMinutes 边界", () => {
  assert.equal(cf.numOr0(5), 5);
  assert.equal(cf.numOr0(-5), 0);
  assert.equal(cf.numOr0(NaN), 0);
  assert.equal(cf.pickRefreshMinutes(0), 0);
  assert.equal(cf.pickRefreshMinutes(1), 1);
  assert.equal(cf.pickRefreshMinutes(1440), 1440);
  assert.equal(cf.pickRefreshMinutes(-1), 30);
});

test("commands: 全部 15 条命令 id 唯一且有 name/scope 元数据", () => {
  const cmds = cf.availableCommands(1);
  assert.equal(cmds.length, 15);
  assert.equal(new Set(cmds.map((c) => c.id)).size, 15);
  for (const c of cmds) {
    assert.ok(c.name.length > 0);
    assert.notEqual(c.handler, "none");
    assert.ok(["typeset", "beautify", "tool"].includes(c.category));
  }
  assert.equal(cf.availableCommands(0).length, 3);
});

test("settings layout: getByPath/setByPath 读写嵌套设置路径", () => {
  const obj = { features: { ads: false }, maxTokens: 4096 };
  assert.equal(cf.getByPath(obj, "features.ads"), false);
  assert.equal(cf.getByPath(obj, "missing.path"), undefined);
  cf.setByPath(obj, "features.ads", true);
  assert.equal(obj.features.ads, true);
});

test("settings layout: allControls 生成控件且路径可解析", () => {
  const controls = cf.allControls();
  assert.ok(controls.length > 20);
  assert.ok(controls.every((c) => c && typeof c.path === "string" && typeof c.kind === "string"));
  const s = cf.mergeSettings();
  const toggles = controls.filter((c) => c.kind === "toggle" && !c.path.startsWith("readerPalette."));
  assert.ok(toggles.length > 0);
  assert.ok(toggles.every((c) => typeof cf.getByPath(s, c.path) === "boolean"));
  const states = controls.filter((c) => c.kind === "state");
  assert.equal(states.length, 12, "12 个功能各一行三态下拉");
  assert.ok(states.every((c) => typeof cf.getByPath(s, c.path) === "boolean" && typeof c.featureKey === "string"));
});

test("settings layout: 2026-12-20 重构后的 tab 结构、默认页与图标", () => {
  assert.equal(cf.DEFAULT_TAB, "overview");
  const tabs = cf.SETTINGS_TABS;
  assert.deepEqual(tabs.map((t) => t.id), ["overview", "typeset", "palette", "organizer", "ai"]);
  assert.deepEqual(tabs.map((t) => t.title), ["概览", "排版", "上色", "文档整理", "模型与费用"]);
  assert.ok(tabs.every((t) => typeof t.icon === "string" && t.icon.length > 0), "每个 tab 都带图标 id");
  assert.equal(tabs.some((t) => t.id === "about"), false, "关于不再占 tab");
  const overview = tabs.find((t) => t.id === "overview");
  assert.ok(overview.sections.some((s) => s.id === "overview-about" && s.collapsible === true && s.defaultCollapsed === true));
  // 折叠区默认收起
  const collapsed = tabs.flatMap((t) => t.sections).filter((s) => s.collapsible === true);
  assert.ok(collapsed.length >= 5);
  assert.ok(collapsed.every((s) => s.defaultCollapsed === true));
});

test("settings layout: 三态下拉读写保持「oneClickPicks 空选=全部已启用」语义", () => {
  const base = cf.mergeSettings({ features: { ...cf.DEFAULT_SETTINGS.features, ads: true } });
  assert.equal(cf.featureStateOf(base, "punctuation"), "included");
  assert.equal(cf.featureStateOf(base, "ads"), "included");
  assert.equal(cf.featureStateOf(base, "indent"), "off");

  // 启用 → 不纳入一键美化：由空的「全部启用」物化为显式清单，并排除 ads
  const on = cf.applyFeatureState(base, "ads", "on");
  assert.equal(on.features.ads, true);
  assert.ok(!on.oneClickPicks.includes("ads"));
  assert.ok(on.oneClickPicks.includes("mergeLines"));
  assert.equal(cf.featureStateOf({ ...base, ...on }, "ads"), "on");

  // 重新纳入一键美化
  const back = cf.applyFeatureState({ ...base, ...on }, "ads", "included");
  assert.equal(back.features.ads, true);
  assert.ok(back.oneClickPicks.includes("ads"));
  assert.equal(cf.featureStateOf({ ...base, ...back }, "ads"), "included");

  // 关闭功能
  const off = cf.applyFeatureState(base, "ads", "off");
  assert.equal(off.features.ads, false);
  assert.equal(cf.featureStateOf({ ...base, ...off }, "ads"), "off");
});

test("presets: only 只保留指定开关，resolveOneClick 空选等于全选", () => {
  const base = { mergeLines: true, ads: false, htmlClean: true, punctuation: true };
  assert.deepEqual(cf.only(base, ["punctuation"]), { mergeLines: false, ads: false, htmlClean: false, punctuation: true });
  assert.deepEqual(cf.resolveOneClick(base, []), base);
  assert.deepEqual(cf.resolveOneClick(base, ["punctuation", "ads"]), { mergeLines: false, ads: false, htmlClean: false, punctuation: true });
});

test("presets: resolveFeatures 单功能与一键预设分派", () => {
  const base = { mergeLines: true, ads: true, watermark: true, punctuation: true };
  assert.equal(cf.resolveFeatures("ads", base).ads, true);
  assert.equal(cf.resolveFeatures("ads", base).watermark, true);
  assert.equal(cf.resolveFeatures("ads", base).punctuation, false);
  assert.equal(cf.resolveFeatures("document", base, ["punctuation"]).punctuation, true);
  assert.equal(cf.hasWork(cf.resolveFeatures("ads", base)), true);
  assert.equal(cf.hasWork({}), false);
});

test("AI utilities: 节假日与峰谷时间", () => {
  assert.equal(cf.isHoliday("2026-10-01"), true);
  assert.equal(cf.isHoliday("2026-10-08"), false);
  assert.equal(cf.range("2026-01-01", "2026-01-03").length, 3);
  assert.equal(cf.isHoliday("2027-06-09"), true);
});

test("AI utilities: 模型价格表与手动价优先级", () => {
  assert.equal(cf.normalizeModelId("DeepSeek/DeepSeek-Chat"), "deepseek-chat");
  assert.equal(cf.findModelPrice("deepseek-v4-flash")?.modelId, "deepseek-flash");
  assert.equal(cf.findModelPrice("unknown-model"), null);
  assert.equal(cf.isManualPriceSet({ inputMiss: 1, inputHit: 0, output: 2 }), true);
  assert.equal(cf.isManualPriceSet({ inputMiss: 0, inputHit: 0, output: 2 }), false);
  const resolved = cf.resolvePrice({
    model: "unknown", manual: { inputMiss: 1, inputHit: 1, output: 1 },
  });
  assert.equal(resolved.source, "manual");
  const auto = cf.resolvePrice({ model: "deepseek-flash" });
  assert.equal(auto.source, "auto");
});

test("AI utilities: 费用估算与描述", () => {
  const price = cf.resolvePrice({ model: "deepseek-flash" });
  assert.ok(cf.priceInBand(price, "peak").inputMiss > 0);
  const usage = { input: 1000000, cachedInput: 0, output: 1000000 };
  const band = { inputMiss: 1, inputHit: 0.1, output: 2 };
  const cost = cf.estimateCost(usage, band);
  assert.equal(cost, 3);
  assert.equal(cf.costSymbol("CNY"), "¥");
  assert.match(cf.describePricing(price), /未命中/);
});

test("usage ledger: 记录与清理非法条目", () => {
  const at = new Date(2026, 11, 15, 12, 0, 0);
  const usage = { input: 10, cachedInput: 2, output: 5 };
  const next = cf.addToLedger({}, usage, at);
  assert.equal(next["2026-12-15"].input, 10);
  assert.equal(next["2026-12-15"].output, 5);
  assert.equal(next["2026-12-15"].entries.length, 1);
  assert.equal(cf.localDay(at), "2026-12-15");
  assert.equal(cf.localMonth(at), "2026-12");
  assert.equal(cf.hasAnyEntry(next["2026-12-15"]), true);
  assert.equal(cf.isRealDay("2026-12-15"), true);
  assert.equal(cf.isRealDay("2026-02-30"), false);
  assert.equal(cf.nonNeg(-3), 0);
  const clean = cf.sanitizeLedger({ "2026-12-15": { input: 1, cachedInput: 0, output: 1 }, bad: {} });
  assert.ok(clean["2026-12-15"]);
  assert.equal(clean.bad, undefined);
});

test("settings key actions: redactKey 与模型列表解析", () => {
  assert.equal(cf.redactKey("error sk-1234567890", "sk-1234567890"), "error ***");
  assert.equal(cf.redactKey("abc", "short"), "abc");
  assert.equal(cf.modelsUrl("https://api.deepseek.com"), "https://api.deepseek.com/models");
  const parsed = cf.parseModels({ data: [{ id: "deepseek-chat" }, { id: "deepseek-reasoner" }] });
  assert.equal(parsed.length, 2);
});

test("balance: parseBalance 与格式化", () => {
  const parsed = cf.parseBalance({
    balance_infos: [{ currency: "CNY", total_balance: "12.5", granted_balance: "2", topped_up_balance: "10.5" }],
  }, "2026-12-15T00:00:00.000Z");
  assert.equal(parsed.infos[0].currency, "CNY");
  assert.equal(parsed.infos[0].total, 12.5);
  assert.equal(parsed.infos[0].granted, 2);
  assert.equal(cf.formatBalance(12.5, "CNY"), "¥12.50");
  assert.equal(cf.balanceUrl("https://api.deepseek.com"), "https://api.deepseek.com/user/balance");
});
