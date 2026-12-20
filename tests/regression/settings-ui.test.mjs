// 设置页渲染冒烟：用 obsidian 桩实际跑 display()，确认新结构（概览 / 三态下拉 / 图标 / 折叠）不抛错。
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { loadMain } from "../_harness.mjs";
import * as obs from "../stubs/obsidian.mjs";

const cf = loadMain();

function fakePlugin(overrides = {}) {
  const settings = cf.mergeSettings(overrides);
  return {
    manifest: { version: "0.2.0" },
    settings,
    paletteState: cf.pickPaletteState({}),
    usageLedger: {},
    lastBalance: null,
    balanceHistory: [],
    isKeyVerified: () => false,
    async saveSettings() {},
    async savePaletteState() {},
    refreshBalance: async () => ({ ok: true, message: "ok" }),
    checkKey: async () => ({ ok: false, message: "no" }),
    clearKey() {},
    loadModels: async () => ({ ok: false, message: "no" }),
    applyBalanceTimer() {},
    openPreview: async () => {},
    ...overrides,
  };
}

function renderTab(plugin) {
  obs.setIcon.calls.length = 0;
  obs.setIcon.unknown.length = 0;
  obs.Setting.instances.length = 0;
  const tab = new cf.FormatSettingTab({}, plugin);
  tab.containerEl = obs.elementStub();
  tab.display();
  return tab;
}

test("设置页 display(): 未配置时全量渲染无失败，图标全部来自内置清单", () => {
  const plugin = fakePlugin();
  const tab = renderTab(plugin);
  assert.equal(tab.stats.failures, 0, "所有分节/控件都应渲染成功");
  assert.ok(tab.stats.controls > 20, "实际画出的控件数应大于 20");
  assert.equal(obs.setIcon.unknown.length, 0, `出现未登记图标: ${obs.setIcon.unknown.join(",")}`);
  const used = new Set(obs.setIcon.calls.map((c) => c.iconId));
  for (const icon of ["gauge", "align-left", "palette", "folder-tree", "key-round", "alert-triangle", "zap"]) {
    assert.ok(used.has(icon), `应通过 setIcon 注入图标 ${icon}`);
  }
  // tab 按钮与折叠头都用 setIcon，而不是 CSS 画箭头（4 个可折叠分节）
  assert.ok(obs.setIcon.calls.filter((c) => c.iconId === "chevron-down" || c.iconId === "chevron-right").length >= 4);
  // 分组标题用 Setting.setHeading()（官方 Settings 文档写法）
  assert.ok(obs.Setting.instances.some((s) => s._heading === true));
});

test("设置页 display(): 已就绪时状态卡切换为就绪态，引导卡不再强制失败", () => {
  const plugin = fakePlugin({ consentAccepted: true, isKeyVerified: () => true });
  const tab = renderTab(plugin);
  assert.equal(tab.stats.failures, 0);
  assert.equal(tab.isReady(), true);
});

test("设置页 layout: 「上色」只保留上色规则，说明及以下内容已删除", () => {
  const palette = cf.SETTINGS_TABS.find((t) => t.id === "palette");
  assert.ok(palette);
  assert.deepEqual(palette.sections.map((s) => s.id), ["palette-rule"]);
  assert.equal(palette.sections.some((s) => s.title === "说明" || s.info?.length), false);
});

test("设置页 layout: 排版 / 上色 / 文档整理首行说明为两行（先功能位置，再大致效果）", () => {
  const byId = Object.fromEntries(cf.SETTINGS_TABS.map((t) => [t.id, t]));
  for (const id of ["typeset", "palette", "organizer"]) {
    const lines = byId[id].lead.split("\n");
    assert.equal(lines.length, 2, `${id} 的 lead 应恰好两行`);
    assert.ok(lines[0].trim().length > 0 && lines[1].trim().length > 0);
  }
  assert.match(byId.typeset.lead.split("\n")[0], /右键/);
  assert.match(byId.palette.lead.split("\n")[0], /左侧栏/);
  assert.match(byId.organizer.lead.split("\n")[0], /文件栏右键/);
  const css = fs.readFileSync("styles.css", "utf8");
  const m = css.match(/\.cf-settings__lead\s*\{[^}]*\}/);
  assert.ok(m, "应有 .cf-settings__lead 规则");
  assert.match(m[0], /white-space:\s*pre-line/);
});

test("设置页 layout: 「关于」独立为最后一个 tab，顶部为插件名 + 版本 + 介绍 + 4 个快捷入口", () => {
  const tabs = cf.SETTINGS_TABS;
  const about = tabs[tabs.length - 1];
  assert.equal(about.id, "about");
  assert.equal(about.title, "关于");
  assert.equal(about.icon, "info");
  const hero = about.sections.find((s) => s.id === "about-hero");
  assert.ok(hero && hero.bare === true && hero.custom === "about-hero");
  assert.deepEqual(cf.ABOUT_LINKS.map((l) => l.label), ["检查更新", "GitHub 仓库", "使用文档", "问题反馈"]);
  assert.equal(cf.ABOUT_LINKS.some((l) => String(l.label).includes("浏览器")), false, "不要浏览器扩展入口");
  assert.ok(cf.ABOUT_LINKS.every((l) => typeof l.icon === "string" && l.icon.length > 0));
  assert.ok(cf.ABOUT_LINKS.every((l) => /^https:\/\/github\.com\/ozh3272674\/obsidian-color-format/.test(l.url)), "关于页链接指向已发布仓库");
  assert.equal(cf.ABOUT_LINKS.find((l) => l.id === "update").url.endsWith("/releases"), true, "检查更新跳 Releases 页");
  const manifest = JSON.parse(fs.readFileSync("manifest.json", "utf8"));
  assert.equal(cf.ABOUT_INTRO, manifest.description, "关于页介绍与 manifest 简介保持一致");
  const credits = about.sections.find((s) => s.id === "about-credits");
  const colorTxt = credits.info.find((r) => r.name === "ColorTxt（彩读）");
  assert.equal(colorTxt.link.url, "https://github.com/ssnangua/ColorTxt");
  assert.ok(colorTxt.icon && colorTxt.badge?.label, "致谢项带图标与标签");
  const author = about.sections.find((s) => s.id === "about-author");
  assert.equal(author.info[0].name, "ozh3272674");
  assert.equal(author.info[0].link.url, "https://github.com/ozh3272674");
});

test("设置页 styles: 关于页样式（版本徽标 / 快捷入口 / 提示条 / 展示行徽标）", () => {
  const css = fs.readFileSync("styles.css", "utf8");
  for (const sel of [".cf-about__version", ".cf-about__links", ".cf-about__link", ".cf-about__hint", ".cf-info-row__icon", ".cf-info-badge"]) {
    assert.ok(css.includes(sel), `应有关于页样式 ${sel}`);
  }
});

test("设置页 styles: tab 条为 sticky 吸顶（滚动内容时不动）", () => {
  const css = fs.readFileSync("styles.css", "utf8");
  const m = css.match(/\.cf-settings__tabs\s*\{[^}]*\}/);
  assert.ok(m, "应有 .cf-settings__tabs 规则");
  assert.match(m[0], /position:\s*sticky/);
  assert.match(m[0], /top:\s*0/);
  assert.match(m[0], /background:\s*var\(--background-primary\)/);
});

test("设置页 controls: 12 个功能渲染为三态下拉（off/on/included），不再有 pick 开关", () => {
  const plugin = fakePlugin();
  const tab = renderTab(plugin);
  assert.equal(tab.stats.failures, 0);
  const stateDropdowns = obs.Setting.instances
    .flatMap((s) => s._dropdowns)
    .filter((d) => d.options && Object.keys(d.options).join(",") === "off,on,included");
  assert.equal(stateDropdowns.length, 12, "12 个功能各一个三态下拉");
  assert.ok(stateDropdowns.every((d) => ["off", "on", "included"].includes(d.value)));
});

test("设置页 display(): 展开用量记录后有余额历史也不报错（概览用量摘要 + 折叠区明细）", () => {
  const plugin = fakePlugin();
  const at = (h) => new Date(2026, 11, 19, h, 0, 0).toISOString();
  plugin.balanceHistory = [
    cf.balanceRecordOf({ updatedAt: at(8), infos: [{ currency: "CNY", total: 10 }] }, "start"),
    cf.balanceRecordOf({ updatedAt: at(9), infos: [{ currency: "CNY", total: 9.5 }] }, "manual"),
    cf.balanceRecordOf({ updatedAt: at(10), infos: [{ currency: "CNY", total: 9 }] }, "quit"),
  ];
  plugin.lastBalance = { available: true, infos: [{ currency: "CNY", total: 9 }], updatedAt: at(10) };
  const tab = new cf.FormatSettingTab({}, plugin);
  tab.containerEl = obs.elementStub();
  tab.sectionExplicit.add("ai-usage-log");
  plugin.settings.sectionCollapsed = [];
  tab.display();
  assert.equal(tab.stats.failures, 0);
  assert.equal(obs.setIcon.unknown.length, 0);
});

test("设置页 controls: 三态下拉 on/off/included 切换写回 features 与 oneClickPicks", async () => {
  const plugin = fakePlugin({ features: { ...cf.DEFAULT_SETTINGS.features, ads: true } });
  const tab = renderTab(plugin);
  assert.equal(tab.stats.failures, 0);
  const stateDropdowns = obs.Setting.instances
    .flatMap((s) => s._dropdowns)
    .filter((d) => d.options && Object.keys(d.options).join(",") === "off,on,included");
  const target = stateDropdowns.find((d) => d.value === "included");
  assert.ok(target && typeof target.onChange === "function");
  await target.onChange("on");
  assert.equal(plugin.settings.oneClickPicks.length > 0, true);
  assert.equal(plugin.settings.oneClickPicks.includes("ads") || plugin.settings.oneClickPicks.includes("mergeLines"), true);
  await target.onChange("off");
});
