import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { loadMain, obsidianStub } from "../_harness.mjs";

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

test("S36 / R8: 设置页六个 tab，自动标注标题在规则分节且单独挂风险角标", () => {
  const tabs = cf.SETTINGS_TABS;
  assert.deepEqual(tabs.map((t) => t.id), ["overview", "typeset", "palette", "organizer", "ai", "about"]);
  const typeset = tabs.find((t) => t.id === "typeset");
  const ruleSection = typeset.sections.find((s) => s.id === "typeset-rules");
  const auto = ruleSection.controls.find((c) => c.path === "autoNumberHeadings");
  assert.ok(auto, "自动标注标题控件必须存在");
  assert.equal(auto.risk?.label, "会改原文");
  assert.ok(typeof auto.risk?.detail === "string" && auto.risk.detail.length > 0);
  assert.equal(auto.desc.includes("不会出现在工具条上"), false);

  const aiSection = typeset.sections.find((s) => s.id === "typeset-ai");
  const riskyControls = aiSection.controls.filter((c) => c.kind === "state" && c.risk);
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
  assert.equal("_legacyPlaintextKeyRemoved" in merged, false);
  assert.equal("apiKey" in raw.model, false);
});

test("B-04: loadSettings 在 mergeSettings 清理明文 apiKey 前捕获迁移判据并保存/提示", async () => {
  const raw = { model: { apiKey: "sk-old", baseUrl: "https://api.example/v1", model: "m" } };
  let saves = 0;
  let hydrated = 0;
  const ctx = {
    settings: null,
    async loadData() { return raw; },
    async saveSettings() { saves += 1; this.saved = this.settings; },
    hydrateApiKey() { hydrated += 1; },
  };
  const before = obsidianStub.Notice.instances.length;
  await cf.ColorFormatPlugin.prototype.loadSettings.call(ctx);
  assert.equal(saves, 1);
  assert.equal(hydrated, 1);
  assert.equal(ctx.settings.model.apiKey, "");
  assert.ok(obsidianStub.Notice.instances.slice(before).some((n) => String(n.message).includes("已从 data.json 移除明文保存的 API Key")));
});

test("Key 持久化（2026-12-20 修复）：data.json 中 apiKey 为空串时不再误判为明文、不触发保存擦除密钥库", async () => {
  const raw = { model: { apiKey: "", baseUrl: "https://api.example/v1", model: "m" } };
  let saves = 0;
  let hydrated = 0;
  const ctx = {
    settings: null,
    async loadData() { return raw; },
    async saveSettings() { saves += 1; },
    hydrateApiKey() { hydrated += 1; },
  };
  const before = obsidianStub.Notice.instances.length;
  await cf.ColorFormatPlugin.prototype.loadSettings.call(ctx);
  assert.equal(saves, 0, "空 apiKey 字段不应触发 saveSettings（否则 persistApiKey 会写空串擦掉密钥库）");
  assert.equal(hydrated, 1);
  assert.equal(ctx.settings.model.apiKey, "");
  assert.equal(obsidianStub.Notice.instances.length, before, "不应弹「已移除明文 Key」提示");
});

test("Key 持久化：hydrateApiKey 从 secretStorage 恢复 Key 并标记已验证（重开无需重填/重测）", () => {
  const map = new Map([[cf.API_KEY_SECRET_ID, "sk-saved-key"]]);
  const ctx = {
    app: { secretStorage: { getSecret: (id) => map.get(id) ?? null, setSecret(id, v) { map.set(id, v); } } },
    settings: cf.mergeSettings(),
    keyVerified: false,
  };
  cf.ColorFormatPlugin.prototype.hydrateApiKey.call(ctx);
  assert.equal(ctx.settings.model.apiKey, "sk-saved-key");
  assert.equal(ctx.keyVerified, true);

  const ctx2 = {
    app: { secretStorage: { getSecret: () => null, setSecret() {} } },
    settings: cf.mergeSettings(),
    keyVerified: true,
  };
  cf.ColorFormatPlugin.prototype.hydrateApiKey.call(ctx2);
  assert.equal(ctx2.settings.model.apiKey, "");
  assert.equal(ctx2.keyVerified, false);
});

test("B-01: 选区 + HTML 清理会改变文本长度时中止，不带着错位偏移继续写回", async () => {
  const selection = "<b>你好</b>世界";
  let tx = 0;
  const editor = {
    getCursor: (which) => which === "from" ? { line: 0, ch: 0 } : { line: 0, ch: selection.length },
    posToOffset: (p) => p.ch,
    getRange: () => selection,
    getValue: () => selection,
    listSelections: () => [{}],
    transaction: () => { tx += 1; },
    offsetToPos: (o) => ({ line: 0, ch: o }),
  };
  const view = { editor };
  const notices = obsidianStub.Notice.instances;
  const before = notices.length;
  const ctx = {
    settings: {
      ...cf.DEFAULT_SETTINGS,
      autoNumberHeadings: false,
      consentAccepted: true,
      features: { ...cf.DEFAULT_SETTINGS.features, htmlClean: true },
      model: { ...cf.DEFAULT_SETTINGS.model, apiKey: "sk-test" },
    },
    app: { workspace: { getActiveViewOfType: () => view } },
    resolveApiKey: () => "sk-test",
    openSettings() {},
    statusProgress: { begin() {}, finish() {}, setTotal() {}, step() {}, note() {} },
  };
  await cf.ColorFormatPlugin.prototype.runFormatOnce.call(ctx, "selection");
  const msgs = notices.slice(before).map((n) => String(n.message));
  assert.equal(tx, 0);
  assert.ok(msgs.some((m) => m.includes("预处理")), msgs.join(" | "));
});

test("B-03: 编辑器写回公共入口先做只读预检，失败时不触碰缓冲区", () => {
  let tx = 0;
  const editor = { offsetToPos: (o) => ({ line: 0, ch: o }), transaction: () => { tx += 1; } };
  const app = { vault: { adapter: { getFullPath: (p) => `C:/vault/${p}` } } };
  const old = fs.accessSync;
  fs.accessSync = () => { const e = new Error("EPERM"); e.code = "EPERM"; throw e; };
  try {
    assert.throws(() => cf.applyChangesWithPreflight(app, { path: "readonly.md" }, editor, [{ from: 0, to: 1, text: "x" }], 0));
    assert.equal(tx, 0);
  } finally {
    fs.accessSync = old;
  }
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

test("B-23（裁决11）: requireReview/oneClickPicks 补 UI，detectChapterTitles 固定内部，删除 scope/slider", () => {
  const typeset = cf.SETTINGS_TABS.find((t) => t.id === "typeset");
  const controls = typeset.sections.flatMap((s) => s.controls || []);
  assert.ok(controls.some((c) => c.path === "requireReview" && c.kind === "toggle"));
  assert.ok(controls.some((c) => c.kind === "state" && c.path.startsWith("features.") && c.featureKey));
  assert.equal(controls.some((c) => c.kind === "pick"), false);
  assert.equal(controls.some((c) => c.kind === "slider"), false);
  const merged = cf.mergeSettings({ detectChapterTitles: false, scope: "selection" });
  assert.equal(merged.detectChapterTitles, true);
  assert.equal("scope" in merged, false);
  assert.equal("scope" in cf.DEFAULT_SETTINGS, false);
});

test("B-36: 文本输入防抖，连续输入只提交最后一次", () => {
  const oldWindow = globalThis.window;
  let pending = null;
  let cleared = 0;
  globalThis.window = {
    setTimeout(fn) { pending = fn; return 99; },
    clearTimeout(id) { if (id === 99) cleared += 1; },
  };
  const ctx = {
    commitTimers: new Map(),
    scheduleCommit: cf.FormatSettingTab.prototype.scheduleCommit,
    commits: [],
    commit(spec, value) { this.commits.push([spec.path, value]); },
  };
  try {
    ctx.scheduleCommit({ path: "skillSmartFormat" }, "a");
    ctx.scheduleCommit({ path: "skillSmartFormat" }, "ab");
    assert.equal(cleared, 1);
    pending();
    assert.deepEqual(ctx.commits, [["skillSmartFormat", "ab"]]);
  } finally {
    globalThis.window = oldWindow;
  }
});

test("B-35: saveSettings 合并设置与配色为一次 saveData，不再双写", async () => {
  const ctx = {
    writeChain: Promise.resolve(),
    enqueueWrite: cf.ColorFormatPlugin.prototype.enqueueWrite,
    paletteReady: true,
    settings: cf.mergeSettings(),
    paletteState: cf.pickPaletteState({}),
    saves: [],
    async saveData(data) { this.saves.push(data); },
    persistApiKey() { this.keyPersisted = true; },
  };
  await cf.ColorFormatPlugin.prototype.saveSettings.call(ctx);
  assert.equal(ctx.saves.length, 1);
  assert.ok(ctx.saves[0].readerPalette);
  assert.equal(ctx.saves[0].model.apiKey, "");
  assert.equal(ctx.keyPersisted, true);
});

test("B-25/B-26: onunload 清理启动余额定时器并分离预览叶子", () => {
  const cleared = [];
  const oldWindow = globalThis.window;
  const oldClearInterval = oldWindow.clearInterval;
  const oldClearTimeout = oldWindow.clearTimeout;
  oldWindow.clearInterval = (id) => cleared.push(["interval", id]);
  oldWindow.clearTimeout = (id) => cleared.push(["timeout", id]);
  let detached = 0;
  const ctx = {
    balanceTimer: 11,
    startupBalanceTimer: 22,
    app: { workspace: { detachLeavesOfType: (type) => { if (type === cf.VIEW_TYPE_PREVIEW) detached += 1; } } },
  };
  try {
    cf.ColorFormatPlugin.prototype.onunload.call(ctx);
    assert.deepEqual(cleared, [["interval", 11], ["timeout", 22]]);
    assert.equal(ctx.balanceTimer, null);
    assert.equal(ctx.startupBalanceTimer, null);
    assert.equal(detached, 1);
  } finally {
    oldWindow.clearInterval = oldClearInterval;
    oldWindow.clearTimeout = oldClearTimeout;
  }
});

test("B-34: 运行提示/状态栏与设置页统一使用当前峰谷价或手工单价", () => {
  const autoCtx = { settings: { model: { model: "deepseek-flash" }, tokenPrice: { inputMiss: 0, inputHit: 0, output: 0 } } };
  const auto = cf.ColorFormatPlugin.prototype.currentUsagePrice.call(autoCtx);
  assert.ok(auto && auto.output > 0);
  const manualCtx = { settings: { model: { model: "unknown-model" }, tokenPrice: { inputMiss: 1, inputHit: 0, output: 2 } } };
  const manual = cf.ColorFormatPlugin.prototype.currentUsagePrice.call(manualCtx);
  assert.equal(manual.output, 2);
  assert.equal(manual.inputMiss, 1);
});

test("B-37/B-38/B-40: secret 读回校验、diag 路径派生、超时文案 45 秒", () => {
  assert.equal(cf.writeStoredKey({ setSecret() {}, getSecret: () => "other" }, "sk-want"), false);
  const oldApp = globalThis.app;
  globalThis.app = { plugins: { plugins: { "color-format": { manifest: { dir: "D:/vault/.obsidian/plugins/color-format" } } } } };
  try {
    assert.equal(cf.diagLogPath(), "D:/vault/.obsidian/plugins/color-format/diag.log");
  } finally {
    if (oldApp === undefined) delete globalThis.app; else globalThis.app = oldApp;
  }
  assert.equal(cf.KIND_ADVICE.timeout.includes("45 秒"), true);
  assert.equal(cf.KIND_ADVICE.timeout.includes("60 秒"), false);
});

test("B-28/B-29: 截断不重发、其他 4xx 归类 bad-request", async () => {
  let truncCalls = 0;
  const trunc = await cf.chat(
    { baseUrl: "https://api.example/v1", apiKey: "sk-12345678", model: "m", system: "", user: "", maxTokens: 10 },
    async () => {
      truncCalls += 1;
      return { status: 200, text: JSON.stringify({ choices: [{ finish_reason: "length", message: { content: "半截" } }] }) };
    }
  );
  assert.equal(trunc.ok, false);
  assert.equal(trunc.failureKind, "truncated");
  assert.equal(truncCalls, 1);

  let badCalls = 0;
  const bad = await cf.chat(
    { baseUrl: "https://api.example/v1", apiKey: "sk-12345678", model: "m", system: "", user: "", maxTokens: 10 },
    async () => {
      badCalls += 1;
      return { status: 400, text: "bad request" };
    }
  );
  assert.equal(bad.ok, false);
  assert.equal(bad.failureKind, "bad-request");
  assert.equal(badCalls, 1);
});

test("B-41: 账本按天条数与总天数封顶", () => {
  let ledger = {};
  const at = new Date(2026, 11, 15, 12, 0, 0);
  for (let i = 0; i < 205; i += 1) ledger = cf.addToLedger(ledger, { input: 1, cachedInput: 0, output: 1 }, at);
  assert.equal(ledger["2026-12-15"].entries.length, cf.MAX_LEDGER_ENTRIES_PER_DAY);
  let days = {};
  for (let i = 0; i < 185; i += 1) {
    const d = new Date(2026, 0, 1 + i, 12, 0, 0);
    days = cf.addToLedger(days, { input: 1, cachedInput: 0, output: 1 }, d);
  }
  assert.ok(Object.keys(days).length <= cf.MAX_LEDGER_DAYS);
});

test("B-06: minAppVersion 与最新稳定版对齐为 1.15.1 并同步 versions.json", () => {
  const manifest = JSON.parse(fs.readFileSync("manifest.json", "utf8").replace(/^\uFEFF/, ""));
  const versions = JSON.parse(fs.readFileSync("versions.json", "utf8").replace(/^\uFEFF/, ""));
  assert.equal(manifest.minAppVersion, "1.15.1");
  assert.equal(versions["0.2.0"], "1.15.1");
  assert.equal(versions["0.2.1"], "1.15.1");
  assert.equal(versions["0.2.2"], "1.15.1");
});

test("发布就绪: manifest 必填/选填字段、LICENSE、README 与截图齐全", () => {
  const manifest = JSON.parse(fs.readFileSync("manifest.json", "utf8").replace(/^\uFEFF/, ""));
  assert.equal(manifest.id, "color-format");
  assert.equal(manifest.name, "color-format");
  assert.equal(manifest.version, "0.2.2");
  assert.equal(manifest.author, "ozh3272674");
  assert.equal(manifest.authorUrl, "https://github.com/ozh3272674");
  assert.equal(manifest.helpUrl, "https://github.com/ozh3272674/obsidian-color-format#使用说明");
  assert.equal(manifest.isDesktopOnly, true, "使用 Node fs/path，必须声明仅桌面端");
  assert.equal("fundingUrl" in manifest, false, "无赞助链接时不要填 fundingUrl");
  assert.ok(manifest.description.length >= 10 && manifest.description.length <= 250);
  assert.match(manifest.description, /[.!?]$/, "description 必须以 . ! ? 结尾");
  for (const f of ["LICENSE", "README.md", "screenshots/右栏上色预览.png", "screenshots/排版.png", "screenshots/上色.png", "screenshots/文档整理.png"]) {
    assert.equal(fs.existsSync(f), true, `应存在 ${f}`);
  }
  const license = fs.readFileSync("LICENSE", "utf8");
  assert.match(license, /Mozilla Public License Version 2\.0/);
  assert.match(license, /Copyright \(c\) 2026 ozh3272674/);
  assert.equal(license.includes("Dynalist Inc."), false);
});

test("B-07: number 输入按 step 决定精度，保留 0.28 / 0.07 单价", () => {
  assert.equal(cf.normalizeNumberInput({ min: 0, max: 1e5, step: 0.01 }, "0.28"), 0.28);
  assert.equal(cf.normalizeNumberInput({ min: 0, max: 1e5, step: 0.01 }, "0.07"), 0.07);
  assert.equal(cf.normalizeNumberInput({ min: 0, max: 1440, step: 5 }, "30.6"), 31);
  assert.equal(cf.normalizeNumberInput({ min: 0, max: 1e5, step: 0.01 }, "100001"), null);
});

test("B-19: 后置处理后的预览按 plan 重排，保护区逐字节不变", () => {
  const source = "# 第1章 开始\n\n正文甲。\n\n```\n代码一\n\n\n代码二\n```\n";
  const prepared = cf.prepare(source, {});
  const job = prepared.jobs[0];
  assert.ok(job);
  const repl = new Map([[job.blockIndex, "改写正文。\n\n\n续写。"]]);
  const result = {
    replacements: repl,
    preview: cf.applyTextChanges(source, cf.buildBlockChanges(prepared, repl)),
  };
  const final = cf.ColorFormatPlugin.prototype.applyPostProcess.call(
    {},
    result,
    { blankLines: true, indent: false },
    prepared.plan
  );
  const postRepl = new Map([[job.blockIndex, cf.postProcess(repl.get(job.blockIndex), { compressBlank: true, indent: false })]]);
  const expected = cf.reflow(prepared.plan, postRepl).text;
  assert.equal(final.preview, expected);
  assert.ok(final.preview.includes("代码一\n\n\n代码二"));
});

test("T-03: chat 重试矩阵/失败归类/脱敏，obsidianFetcher 45s 超时常量", async () => {
  const req = { baseUrl: "https://api.example/v1", apiKey: "sk-secret-123456", model: "m", system: "", user: "", maxTokens: 10 };
  let calls = 0;
  const r5 = await cf.chat(req, async () => { calls += 1; return { status: 500, text: "err sk-secret-123456" }; }, { retries: 2, baseDelayMs: 0 });
  assert.equal(calls, 3);
  assert.equal(r5.ok, false);
  assert.equal(r5.failureKind, "server");
  assert.equal(r5.attempts, 3);
  assert.equal(r5.error.includes("sk-secret-123456"), false);
  assert.ok(r5.error.includes("***"));

  calls = 0;
  const r429 = await cf.chat(req, async () => { calls += 1; return { status: 429, text: "slow" }; }, { retries: 1, baseDelayMs: 0 });
  assert.equal(calls, 2);
  assert.equal(r429.failureKind, "rate-limit");
  assert.equal(r429.attempts, 2);

  calls = 0;
  const rAuth = await cf.chat(req, async () => { calls += 1; return { status: 401, text: "bad key" }; }, { retries: 2, baseDelayMs: 0 });
  assert.equal(calls, 1);
  assert.equal(rAuth.failureKind, "auth");

  calls = 0;
  const rTimeout = await cf.chat(req, async () => { calls += 1; throw new Error("请求超时（模拟）"); }, { retries: 2, baseDelayMs: 0 });
  assert.equal(calls, 1);
  assert.equal(rTimeout.failureKind, "timeout");

  calls = 0;
  const rNet = await cf.chat(req, async () => { calls += 1; throw new Error("ECONNRESET"); }, { retries: 1, baseDelayMs: 0 });
  assert.equal(calls, 2);
  assert.equal(rNet.failureKind, "network");

  assert.equal(cf.REQUEST_TIMEOUT_MS, 45000);
  let delay = 0;
  const oldSet = globalThis.window.setTimeout;
  globalThis.window.setTimeout = (fn, ms) => {
    if (ms > delay) delay = ms;
    return oldSet(fn, ms);
  };
  try {
    const res = await cf.obsidianFetcher("https://api.example/v1/chat/completions", { method: "POST", headers: {}, body: "{}" });
    assert.equal(res.status, 200);
    assert.equal(delay, 45000);
  } finally {
    globalThis.window.setTimeout = oldSet;
  }
});

test("T-09: bandAt 峰谷/周末/节假日、resolvePrice 无价、sanitizeLedger 上限", () => {
  const at = (h, day = 14, month = 11, year = 2026) => new Date(Date.UTC(year, month, day, h, 0, 0));
  assert.equal(cf.bandAt(at(2)), "peak");
  assert.equal(cf.bandAt(at(4)), "offPeak");
  assert.equal(cf.bandAt(at(2, 19)), "offPeak");
  assert.equal(cf.bandAt(at(2, 1, 9)), "offPeak");
  const none = cf.resolvePrice({ model: "unknown-model" });
  assert.equal(none.source, "none");
  assert.equal(cf.priceInBand(none, "peak"), null);
  const raw = {};
  for (let i = 0; i < 185; i += 1) {
    const d = new Date(2026, 0, 1 + i, 12);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    raw[key] = { input: 205, cachedInput: 0, output: 205, entries: Array.from({ length: 205 }, (_, j) => ({ at: d.getTime() + j, input: 1, cachedInput: 0, output: 1 })) };
  }
  const clean = cf.sanitizeLedger(raw);
  assert.equal(Object.keys(clean).length, cf.MAX_LEDGER_DAYS);
  const first = Object.values(clean)[0];
  assert.equal(first.entries.length, cf.MAX_LEDGER_ENTRIES_PER_DAY);
});

test("T-11: scheduleStartupBalance 定时器在 onunload 清理；PreviewView.onClose 清理渲染/时钟/滚动同步", async () => {
  const oldWindow = globalThis.window;
  const cleared = { timeout: [], interval: [] };
  globalThis.window = {
    setTimeout: () => 77,
    clearTimeout: (id) => cleared.timeout.push(id),
    clearInterval: (id) => cleared.interval.push(id),
  };
  try {
    const ctx = {
      startupBalanceTimer: null,
      balanceTimer: null,
      settings: { balanceRefreshOnStart: true, model: { apiKey: "sk-test" } },
      refreshBalance: async () => {},
      app: { workspace: { detachLeavesOfType: () => {} } },
    };
    cf.ColorFormatPlugin.prototype.scheduleStartupBalance.call(ctx);
    assert.equal(ctx.startupBalanceTimer, 77);
    cf.ColorFormatPlugin.prototype.onunload.call(ctx);
    assert.deepEqual(cleared.timeout, [77]);
    assert.equal(ctx.startupBalanceTimer, null);

    let destroyed = 0;
    let unlocked = 0;
    const ctx2 = {
      renderTimer: 5,
      clockTimer: 6,
      scrollSync: { destroy: () => { destroyed += 1; } },
      scrollSyncPath: "a.md",
      unlockPaneMinWidth: () => { unlocked += 1; },
    };
    ctx2.stopClock = cf.PreviewView.prototype.stopClock;
    await cf.PreviewView.prototype.onClose.call(ctx2);
    assert.equal(ctx2.renderTimer, null);
    assert.equal(ctx2.clockTimer, null);
    assert.equal(ctx2.scrollSync, null);
    assert.equal(ctx2.scrollSyncPath, null);
    assert.equal(destroyed, 1);
    assert.equal(unlocked, 1);
    assert.ok(cleared.timeout.includes(5));
    assert.ok(cleared.interval.includes(6));
  } finally {
    globalThis.window = oldWindow;
  }
});
