// 冒烟测试：装载重建产物 main.js → 实例化插件 → onload → 校验命令/入口注册。
// 依据 docs/04-测试与验收.md 与 README §3「15 条命令全部接线」。

import { test } from "node:test";
import assert from "node:assert/strict";
import Module from "node:module";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");

// 让 require("obsidian") / codemirror 解析到桩
const stub = await import("./stubs/obsidian.mjs");
const cmStub = await import("./stubs/codemirror.mjs");
const anyStub = new Proxy(
  {},
  {
    get(t, p) {
      if (p === "__esModule") return true;
      if (typeof p !== "string") return undefined;
      return () => anyStub;
    },
    apply() {
      return anyStub;
    },
  },
);
const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === "obsidian") return stub;
  if (request.startsWith("@codemirror/")) return cmStub;
  return originalLoad.call(this, request, parent, isMain);
};

const { createRequire } = Module;
const req = createRequire(path.join(root, "main.js"));

// 最小 DOM/window 垫片：产物若有顶层访问也能装载
globalThis.document ??= { createElement: () => stub.elementStub(), body: stub.elementStub() };
globalThis.window ??= { setTimeout, clearTimeout };

const loaded = req("./main.js");
const PluginClass = loaded.default ?? loaded;

function fakeApp() {
  const events = new stub.Events();
  return {
    workspace: {
      on: () => events,
      onLayoutReady: () => {},
      getActiveViewOfType: () => null,
      getLeavesOfType: () => [],
      activeEditor: null,
      activeLeaf: null,
      getActiveFile: () => null,
      trigger: () => {},
    },
    vault: { on: () => events, getConfig: () => "", adapter: {}, getName: () => "test" },
    metadataCache: { on: () => events, getFileCache: () => null },
  };
}

test("产物可装载并导出插件类", () => {
  assert.equal(typeof PluginClass, "function");
});

test("B-18: 仓库根提供非空 styles.css（全新安装三件套齐全）", () => {
  const p = path.join(root, "styles.css");
  assert.equal(fs.existsSync(p), true);
  assert.ok(fs.statSync(p).size > 0);
});

test("onload 可完成，命令数 = 15", async () => {
  const plugin = new PluginClass(fakeApp(), {
    id: "color-format",
    name: "color-format",
    version: "0.2.0",
    minAppVersion: "1.4.4",
    description: "",
    author: "local",
    isDesktopOnly: false,
  });

  await plugin.onload();

  const ids = plugin.commands.map((c) => c.id);
  assert.equal(plugin.commands.length, 15, `实际命令: ${ids.join(", ")}`);
  assert.equal(new Set(ids).size, ids.length, "命令 id 必须唯一");
  for (const c of plugin.commands) {
    assert.equal(typeof c.name, "string");
    assert.ok(c.name.length > 0);
    // B-20：编辑器命令用 editorCallback，普通命令用 callback；原断言对 undefined 恒真。
    assert.ok(
      typeof c.callback === "function" || typeof c.editorCallback === "function",
      `命令 ${c.id} 未接线`
    );
  }

  assert.equal(plugin.settingTabs.length, 1, "应注册 1 个设置页");
  assert.ok(plugin.views.length >= 1, "应注册右栏预览视图");
  assert.equal(plugin.ribbonIcons.length >= 1, true);
});
