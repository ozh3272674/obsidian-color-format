// 余额历史 / 余额推算用量 / 关闭时查余额（2026-12-20 新增）
import { test } from "node:test";
import assert from "node:assert/strict";
import { loadMain } from "../_harness.mjs";

const cf = loadMain();
const at = (h, m) => new Date(2026, 11, 19, h, m, 0).toISOString();

test("settings: 用量记录只保留启动/关闭两个开关，不再暴露单价与刷新间隔", () => {
  assert.equal(cf.DEFAULT_SETTINGS.balanceRefreshOnQuit, false);
  assert.equal(cf.mergeSettings({}).balanceRefreshOnQuit, false);
  assert.equal(cf.mergeSettings({ balanceRefreshOnQuit: true }).balanceRefreshOnQuit, true);
  assert.equal(cf.mergeSettings({ balanceRefreshOnQuit: "yes" }).balanceRefreshOnQuit, false);

  const tabs = cf.SETTINGS_TABS;
  const all = tabs.flatMap((t) => t.sections.flatMap((s) => s.controls ?? []));
  assert.equal(all.some((c) => c.path === "tokenPrice.output" || c.path === "tokenPrice.inputMiss" || c.path === "tokenPrice.inputHit"), false);
  assert.equal(all.some((c) => c.path === "balanceRefreshMinutes"), false);

  const ai = tabs.find((t) => t.id === "ai");
  const sec = ai.sections.find((s) => s.id === "ai-usage-log");
  assert.ok(sec, "应有「用量记录」分节");
  assert.equal(sec.title, "用量记录");
  assert.deepEqual(sec.controls.map((c) => c.path), ["balanceRefreshOnStart", "balanceRefreshOnQuit"]);
  assert.deepEqual(sec.controls.map((c) => c.name), ["启动时查一次余额", "关闭时查一次余额"]);
  assert.ok(sec.controls.every((c) => c.kind === "toggle"));
  assert.deepEqual(sec.panels, ["balance-usage"]);
  const infoText = (sec.info ?? []).map((r) => `${r.name} ${r.desc}`).join(" ");
  assert.match(infoText, /计算原理/);
  assert.match(infoText, /可能不准确/);
});

test("about: 独立为最后一个 tab，只保留真正参考到的 ColorTxt，清除已移除功能的参考项", () => {
  const tabs = cf.SETTINGS_TABS;
  const about = tabs.find((t) => t.id === "about");
  assert.ok(about, "应有独立的 about tab");
  assert.equal(tabs[tabs.length - 1].id, "about", "about tab 应在最后");
  const credits = about.sections.find((s) => s.id === "about-credits");
  const names = (credits?.info ?? []).map((r) => r.name);
  assert.ok(names.includes("ColorTxt（彩读）"));
  for (const removed of ["obsidian-editing-toolbar", "easy-typing-obsidian", "find-replace-regex", "OpenCC（opencc-js）"]) {
    assert.equal(names.includes(removed), false, `不应再列出 ${removed}`);
  }
});

test("balance history: sanitize 过滤坏项、按时间升序并限制条数", () => {
  const raw = [
    { at: at(10, 0), source: "manual", totals: { cny: 8.5 } },
    { at: "bad-time", source: "manual", totals: { CNY: 1 } },
    { at: at(8, 0), source: "start", totals: { CNY: "10" } },
    { at: at(9, 0), source: "auto", totals: {} },
    null,
  ];
  const clean = cf.sanitizeBalanceHistory(raw);
  assert.equal(clean.length, 2);
  assert.equal(clean[0].totals.CNY, 10);
  assert.equal(clean[1].totals.CNY, 8.5);
  assert.ok(Date.parse(clean[0].at) < Date.parse(clean[1].at));
  const capped = cf.sanitizeBalanceHistory(
    Array.from({ length: 8 }, (_, i) => ({ at: at(8, i), source: "manual", totals: { CNY: i } })),
    3
  );
  assert.equal(capped.length, 3);
  assert.deepEqual(capped.map((r) => r.totals.CNY), [5, 6, 7]);
});

test("balance usage: 余额减少的差额计用量，增加记 0；打开/关闭/手动记录都计入", () => {
  let h = [];
  h = cf.appendBalanceRecord(h, { updatedAt: at(8, 0), infos: [{ currency: "CNY", total: 10 }] }, "start");
  h = cf.appendBalanceRecord(h, { updatedAt: at(10, 0), infos: [{ currency: "CNY", total: 8.5 }] }, "manual");
  h = cf.appendBalanceRecord(h, { updatedAt: at(11, 0), infos: [{ currency: "CNY", total: 20 }] }, "quit"); // 充值 → 不计用量
  h = cf.appendBalanceRecord(h, { updatedAt: at(12, 0), infos: [{ currency: "CNY", total: 17 }] }, "manual");
  assert.equal(h.length, 4);
  const now = new Date(2026, 11, 19, 13, 0, 0);
  const u = cf.computeBalanceUsage(h, now);
  assert.equal(u.records, 4);
  const cny = u.currencies.find((c) => c.currency === "CNY");
  assert.equal(cny.today, 4.5);
  assert.equal(cny.month, 4.5);
  assert.equal(cny.total, 4.5);
  assert.equal(u.intervals.length, 2);
  assert.deepEqual(u.intervals.map((i) => i.amount), [1.5, 3]);
  assert.equal(cf.balanceSourceLabel("start"), "打开时");
  assert.equal(cf.balanceSourceLabel("quit"), "关闭时");
  assert.equal(cf.balanceSourceLabel("manual"), "手动刷新");
});

test("balance usage: 跨日/跨月归属后一次记录日期，多币种各自计算", () => {
  let h = [];
  h = cf.appendBalanceRecord(h, { updatedAt: new Date(2026, 10, 30, 23, 0).toISOString(), infos: [{ currency: "CNY", total: 10 }, { currency: "USD", total: 5 }] }, "start");
  h = cf.appendBalanceRecord(h, { updatedAt: new Date(2026, 11, 1, 8, 0).toISOString(), infos: [{ currency: "CNY", total: 9 }, { currency: "USD", total: 5 }] }, "manual");
  const u = cf.computeBalanceUsage(h, new Date(2026, 11, 1, 12, 0));
  const cny = u.currencies.find((c) => c.currency === "CNY");
  const usd = u.currencies.find((c) => c.currency === "USD");
  assert.equal(cny.today, 1);
  assert.equal(cny.month, 1);
  assert.equal(cny.total, 1);
  assert.equal(usd.today, 0);
  assert.equal(usd.total, 0);
});

test("quit balance: handleAppQuit 受开关与 Key 约束，并通过 Tasks.add 登记", async () => {
  const calls = [];
  const base = { refreshBalanceOnQuit: async (t) => { calls.push(t); } };
  const tasks = [];
  cf.ColorFormatPlugin.prototype.handleAppQuit.call(
    { ...base, settings: { balanceRefreshOnQuit: true, model: { apiKey: "sk-x" } } },
    { add: (fn) => tasks.push(fn) }
  );
  assert.equal(tasks.length, 1);
  await tasks[0]();
  assert.deepEqual(calls, [8000]);

  const tasksOff = [];
  cf.ColorFormatPlugin.prototype.handleAppQuit.call(
    { ...base, settings: { balanceRefreshOnQuit: false, model: { apiKey: "sk-x" } } },
    { add: (fn) => tasksOff.push(fn) }
  );
  assert.equal(tasksOff.length, 0);

  const tasksNoKey = [];
  cf.ColorFormatPlugin.prototype.handleAppQuit.call(
    { ...base, settings: { balanceRefreshOnQuit: true, model: { apiKey: "   " } } },
    { add: (fn) => tasksNoKey.push(fn) }
  );
  assert.equal(tasksNoKey.length, 0);
});

test("quit balance: refreshBalanceOnQuit 以 source=quit 查询并写入历史；超时也会放行", async () => {
  const seen = [];
  const ctx = { refreshBalance: async (opts) => { seen.push(opts); return { ok: true }; } };
  await cf.ColorFormatPlugin.prototype.refreshBalanceOnQuit.call(ctx, 100);
  assert.deepEqual(seen, [{ manual: false, source: "quit" }]);

  const oldWindow = globalThis.window;
  let timerCb = null;
  globalThis.window = {
    setTimeout: (fn) => { timerCb = fn; return 7; },
    clearTimeout: () => { timerCb = null; },
  };
  try {
    let resolved = false;
    const p = cf.ColorFormatPlugin.prototype.refreshBalanceOnQuit.call(
      { refreshBalance: () => new Promise(() => {}) },
      50
    ).then(() => { resolved = true; });
    assert.equal(typeof timerCb, "function");
    timerCb();
    await p;
    assert.equal(resolved, true);
  } finally {
    globalThis.window = oldWindow;
  }
});
