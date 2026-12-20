// 极简 obsidian API 桩：只覆盖冒烟测试所需的表面（注册命令/设置页/事件）。
// 目的不是模拟 Obsidian，而是验证产物能被装载、能完成 onload、命令数量正确。

class Events {
  on() {
    return { name: "evt" };
  }
  off() {}
  trigger() {}
}

export class Component {
  onload() {}
  onunload() {}
  addChild(c) {
    return c;
  }
  removeChild() {}
  register(cb) {
    return cb;
  }
  registerEvent() {}
  registerDomEvent() {}
  registerInterval() {}
}

export { Events };

export class Plugin extends Component {
  constructor(app, manifest) {
    super();
    this.app = app;
    this.manifest = manifest;
    this.commands = [];
    this.ribbonIcons = [];
    this.settingTabs = [];
    this.views = [];
    this._data = null;
  }
  addCommand(cmd) {
    this.commands.push(cmd);
    return cmd;
  }
  addRibbonIcon(icon, title, cb) {
    const el = { addClass() {}, setAttribute() {}, onClick() {}, remove() {}, empty() {} };
    this.ribbonIcons.push({ icon, title, cb, el });
    return el;
  }
  addSettingTab(tab) {
    this.settingTabs.push(tab);
  }
  registerView(type, factory) {
    this.views.push({ type, factory });
  }
  async loadData() {
    return this._data;
  }
  async saveData(data) {
    this._data = data;
  }
  get activeEditor() {
    return null;
  }
}

export class PluginSettingTab extends Component {
  constructor(app, plugin) {
    super();
    this.app = app;
    this.plugin = plugin;
  }
  display() {}
  hide() {}
}

function noopChain(extra = {}) {
  return new Proxy(
    Object.assign({}, extra),
    {
      get(target, prop) {
        if (prop in target) return target[prop];
        if (typeof prop !== "string") return undefined;
        return () => noopChain(extra);
      },
    },
  );
}

function elementStub() {
  return new Proxy(
    { style: {}, classList: { add() {}, remove() {} }, children: [], empty() {}, createDiv: () => elementStub(), createEl: () => elementStub() },
    {
      get(t, p) {
        if (p in t) return t[p];
        if (typeof p !== "string") return undefined;
        return () => elementStub();
      },
      set(t, p, v) {
        t[p] = v;
        return true;
      },
    },
  );
}

export { elementStub };

export class Setting {
  constructor(containerEl = elementStub()) {
    this.containerEl = containerEl;
    this.controlEl = elementStub();
    this._buttons = [];
    Setting.instances.push(this);
  }
  setName() {
    return this;
  }
  setDesc() {
    return this;
  }
  setClass() {
    return this;
  }
  setHeading() {
    return this;
  }
  setDisabled() {
    return this;
  }
  addText(cb) {
    cb?.(noopChain({ inputEl: elementStub() }));
    return this;
  }
  addTextArea(cb) {
    cb?.(noopChain({ inputEl: elementStub() }));
    return this;
  }
  addToggle(cb) {
    cb?.(noopChain({ toggleEl: elementStub(), setValue() { return this; } }));
    return this;
  }
  addDropdown(cb) {
    cb?.(noopChain({ selectEl: elementStub() }));
    return this;
  }
  addButton(cb) {
    const rec = { buttonEl: elementStub(), text: "", disabled: false, cta: false, click: null };
    const api = new Proxy(rec, {
      get(t, p) {
        if (p === "setButtonText") return (v) => { t.text = v; return api; };
        if (p === "setCta") return () => { t.cta = true; return api; };
        if (p === "setDisabled") return (v) => { t.disabled = Boolean(v); return api; };
        if (p === "onClick") return (fn) => { t.click = fn; return api; };
        if (p in t) return t[p];
        if (typeof p !== "string") return undefined;
        return () => api;
      },
      set(t, p, v) {
        t[p] = v;
        return true;
      },
    });
    this._buttons.push(rec);
    cb?.(api);
    return this;
  }
  addExtraButton(cb) {
    cb?.(noopChain({ extraSettingsEl: elementStub() }));
    return this;
  }
  addSlider(cb) {
    cb?.(noopChain({ sliderEl: elementStub() }));
    return this;
  }
  addColorPicker(cb) {
    cb?.(noopChain({}));
    return this;
  }
  addSearch(cb) {
    cb?.(noopChain({ inputEl: elementStub() }));
    return this;
  }
  addMomentFormat(cb) {
    cb?.(noopChain({}));
    return this;
  }
}

Setting.instances = [];

export class Notice {
  constructor(message) {
    this.message = message;
    Notice.instances.push(this);
  }
  setMessage(m) {
    this.message = m;
    return this;
  }
  hide() {}
}
Notice.instances = [];

export class Modal {
  constructor(app) {
    this.app = app;
    this.contentEl = elementStub();
    this.titleEl = elementStub();
    this.modalEl = elementStub();
  }
  open() {
    this.onOpen?.();
  }
  close() {
    this.onClose?.();
  }
}

export class ItemView extends Component {
  constructor(leaf) {
    super();
    this.leaf = leaf;
    this.contentEl = elementStub();
  }
  getViewType() {
    return this.__type ?? "unknown";
  }
}

export class MarkdownView extends ItemView {}
export class WorkspaceLeaf extends Component {}
export class TAbstractFile {
  constructor(path = "") {
    this.path = path;
  }
}
export class TFile extends TAbstractFile {
  constructor(path = "") {
    super(path);
    this.extension = path.includes(".") ? path.split(".").pop() : "";
  }
}
export class TFolder extends TAbstractFile {
  constructor(path = "") {
    super(path);
    this.children = [];
  }
}

export class MarkdownRenderer {
  static async render() {}
  static async renderMarkdown() {}
}

export const Platform = { isDesktop: true, isMobile: false, isMacOS: false, isWin: true, isDesktopApp: true };

export function requestUrl() {
  return Promise.resolve({ status: 200, json: {}, text: "" });
}

export function setIcon() {}
export function setTooltip(el, text, options) {
  if (el && typeof el === "object") {
    try {
      el.tooltip = text;
      el.tooltipOptions = options;
    } catch {}
  }
}
export function loadMathJax() {}
export function normalizePath(p) {
  return p;
}
export function debounce(fn) {
  return fn;
}
export function moment(v) {
  return { format: () => "" , valueOf: () => 0, isValid: () => true };
}
export const editorLivePreviewField = {};
