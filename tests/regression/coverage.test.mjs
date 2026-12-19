import { test } from "node:test";
import assert from "node:assert/strict";
import { loadMain } from "../_harness.mjs";

const cf = loadMain();

test("prompt tasks: 覆盖优先级为自定义>技能片段>内置", () => {
  const key = "ads";
  assert.equal(cf.resolveTaskSection(key, { ads: "  我的覆盖  " }, ""), "我的覆盖");
  const skill = "前言\n【删除站点宣传行】自定义段落\n【其他】x";
  assert.equal(cf.customSection(skill, cf.TASK_SECTIONS[key]), "【删除站点宣传行】自定义段落");
  assert.equal(cf.resolveTaskSection(key, {}, skill), "【删除站点宣传行】自定义段落");
  assert.equal(cf.mentionsFeature(skill, cf.TASK_SECTIONS[key]), true);
  assert.equal(cf.mentionsFeature("无关技能", cf.TASK_SECTIONS[key]), false);
  assert.equal(cf.resolveTaskSection(key, {}, ""), cf.TASK_SECTIONS[key]);
});

test("prompt assemble: 技能提示词截断到 32000 字、仅补标点约束与 HTML 保留约束", () => {
  const prompt = cf.assembleSystemPrompt({
    features: { punctuation: true },
    range: "selection",
    skill: "x".repeat(40000),
    taskPrompts: {},
    keepHtml: true,
  });
  assert.ok(prompt.startsWith("x".repeat(100)));
  assert.equal(prompt.includes("x".repeat(32001)), false);
  assert.match(prompt, /汉字字序必须与输入完全一致/);
  assert.match(prompt, /保留输入中的 HTML 标签与实体/);
  assert.match(prompt, /仅选中的片段/);

  const none = cf.assembleSystemPrompt({ features: {}, range: "document", skill: "", taskPrompts: {} });
  assert.match(none, /本次不做任何修改，原样返回输入/);
  assert.match(none, /全文分段处理/);
});

test("S36 / R8: 设置页四个 tab，自动标注标题在规则分节且单独挂风险角标", () => {
  const tabs = cf.SETTINGS_TABS;
  assert.deepEqual(tabs.map((t) => t.id), ["ai", "organizer", "typeset", "palette", "about"]);
  const typeset = tabs.find((t) => t.id === "typeset");
  const ruleSection = typeset.sections.find((s) => s.id === "typeset-rule");
  const auto = ruleSection.controls.find((c) => c.path === "autoNumberHeadings");
  assert.ok(auto, "自动标注标题控件必须存在");
  assert.equal(auto.risk?.label, "会改原文");
  assert.match(auto.desc, /章节标题保护/);
  assert.equal(auto.desc.includes("不会出现在工具条上"), false);

  const aiSection = typeset.sections.find((s) => s.id === "typeset-ai");
  const riskyControls = aiSection.controls.filter((c) => c.risk);
  assert.equal(riskyControls.length, cf.AI_FEATURES.filter((f) => f.risky).length);
  assert.ok(riskyControls.length > 0);
});

test("S37 / D6: 自动标注默认开启，旧配置缺键按开处理，Key 不落盘", () => {
  assert.equal(cf.DEFAULT_SETTINGS.autoNumberHeadings, true);
  assert.equal(cf.mergeSettings({}).autoNumberHeadings, true);
  assert.equal(cf.mergeSettings({ autoNumberHeadings: false }).autoNumberHeadings, false);

  const model = cf.pickModel({ apiKey: "sk-secret", baseUrl: "https://api.example/v1", model: "m", modelList: ["a", "a", ""] });
  assert.equal(model.apiKey, "");
  assert.deepEqual(model.modelList, ["a"]);

  const disk = cf.toDiskShape({
    ...cf.DEFAULT_SETTINGS,
    model: { ...cf.DEFAULT_SETTINGS.model, apiKey: "sk-secret" },
  });
  assert.equal(disk.model.apiKey, "");
  assert.equal(JSON.stringify(disk).includes("sk-secret"), false);

  const raw = { model: { apiKey: "sk-old" } };
  const merged = cf.mergeSettings(raw);
  assert.equal(merged._legacyPlaintextKeyRemoved, true);
  assert.equal("apiKey" in raw.model, false);
});

test("highlightRender: scanHighlights 解析多个六色高亮与码点偏移", () => {
  const line = "前==🔴红==后==🟢绿==";
  const hits = cf.scanHighlights(line);
  assert.equal(hits.length, 2);
  assert.equal(hits[0].colorId, "red");
  assert.equal(hits[0].body, "红");
  assert.equal(hits[1].colorId, "green");
  assert.equal(hits[1].body, "绿");
  assert.equal(line.slice(hits[0].openStart, hits[0].bodyStart), "==🔴");
  assert.equal(line.slice(hits[0].closeStart, hits[0].closeStart + 2), "==");
});

test("transport: endpoint 规范化与 usageOf 缓存命中折算", () => {
  assert.equal(cf.endpoint("https://api.example/v1/"), "https://api.example/v1/chat/completions");
  assert.equal(cf.endpoint("https://api.example/v1/chat/completions"), "https://api.example/v1/chat/completions");
  assert.deepEqual(
    cf.usageOf({ usage: { prompt_tokens: 100, completion_tokens: 20, prompt_cache_hit_tokens: 30 } }),
    { input: 70, cachedInput: 30, output: 20 },
  );
  assert.deepEqual(
    cf.usageOf({ usage: { input_tokens: 50, output_tokens: 10, prompt_tokens_details: { cached_tokens: 80 } } }),
    { input: 0, cachedInput: 50, output: 10 },
  );
  assert.equal(cf.usageOf({ usage: {} }), undefined);
  assert.equal(cf.usageOf({}), undefined);
});

test("floatingBehavior: clampPercent 与 isEditorHit", () => {
  assert.equal(cf.clampPercent(-5), 0);
  assert.equal(cf.clampPercent(120), 100);
  assert.equal(cf.clampPercent(Number.NaN), 0);
  assert.equal(cf.isEditorHit({ closest: (sel) => (sel === ".cm-editor" ? {} : null) }), true);
  assert.equal(cf.isEditorHit({ closest: (sel) => (sel === ".markdown-source-view" ? {} : null) }), true);
  assert.equal(cf.isEditorHit({ closest: () => null }), false);
  assert.equal(cf.isEditorHit(null), false);
});

test("secretStore: 读写系统密钥库并在异常时安全降级", () => {
  const map = new Map();
  const store = {
    getSecret: (id) => map.get(id),
    setSecret: (id, v) => map.set(id, v),
  };
  assert.equal(cf.writeStoredKey(store, " sk-test "), true);
  assert.equal(cf.readStoredKey(store), "sk-test");
  assert.equal(cf.readStoredKey(null), "");
  assert.equal(cf.writeStoredKey(null, "sk-test"), false);
  const broken = {
    getSecret() { throw new Error("denied"); },
    setSecret() { throw new Error("denied"); },
  };
  assert.equal(cf.readStoredKey(broken), "");
  assert.equal(cf.writeStoredKey(broken, "sk-test"), false);
});

test("commands: availableCommands 按 stage 与过滤回调筛选", () => {
  assert.equal(cf.COMMAND_TABLE.length, 15);
  assert.equal(cf.availableCommands(0).length, 3);
  assert.equal(cf.availableCommands(1).length, 15);
  assert.deepEqual(cf.availableCommands(1, (id) => id === "format-document").map((c) => c.id), ["format-document"]);
});

test("paletteStore: toPaletteDiskShape 深拷贝配色且保留标题/开关设置", () => {
  const state = cf.pickPaletteState({ headingStyle: "plain", headingLevel: { enabled: false }, crossLine: false });
  const disk = cf.toPaletteDiskShape(state);
  assert.equal(disk.headingStyle, "plain");
  assert.equal(disk.headingLevel.enabled, false);
  assert.equal(disk.crossLine, false);
  const before = state.light.chapterTitle;
  disk.light.chapterTitle = "#000000";
  assert.equal(state.light.chapterTitle, before);
});
