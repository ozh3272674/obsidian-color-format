/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import {
  ABOUT_INTRO,
  ABOUT_LINKS,
  DEFAULT_TAB,
  PALETTE_PATHS,
  SETTINGS_TABS,
  FEATURE_STATES,
  featureStateOf,
  applyFeatureState,
  getByPath,
  optionsFor,
  setByPath,
} from "./layout";
import { diag, errText } from "../debug/diag";
import { currentBand, describePricing, resolvePrice, summarizeCost } from "../ai/cost";
import { formatCost } from "../pipeline/segment";
import { describeTier } from "../ai/pricingTable";
import { balanceSourceLabel, computeBalanceUsage, formatBalance, formatUpdatedAt } from "./balance";
import { MAX_SKILL_CHARS } from "../prompt/assemble";
import { TASK_SECTIONS, resolveTaskSection } from "../prompt/tasks";
import * as obsidian from "obsidian";

interface SettingsTabRefresher {
  display(): void;
}
/** 刷新设置页内容（宿主 1.13+ 将 display 标为 deprecated，经自定义接口调用以兼容新旧版本） */
function refreshTab(tab: Loose) {
  (tab as SettingsTabRefresher).display();
}

let INPUT_DEBOUNCE_MS = 400;
let FormatSettingTab = class extends obsidian.PluginSettingTab {
  plugin: Loose;
  activeTab: Loose = DEFAULT_TAB;
  /** 本次 display() 里成功画出的控件数 / 失败的块数，页脚与测试都读它 */
  stats: Loose = { controls: 0, failures: 0 };
  /** 正在编辑哪个功能的提示词（null = 没有）；重绘时据此出「编辑中」形态 */
  editingPrompt: Loose = null;
  /** 编辑中的草稿（切 tab / 重绘都不丢） */
  editingPromptDraft: Loose = null;
  /** 「刷新余额」进行中：按钮置灰 + 文案变「刷新中…」，防止连点打爆接口 */
  balanceBusy: Loose = false;
  /** 当前展开着提示词抽屉的功能 key（会话级，不落盘；见 renderPromptDrawer） */
  openPrompts: Loose = /* @__PURE__ */ new Set();
  /** 用户显式点过折叠头的分节（只在内存里：描述"动过没有"，不是配置） */
  sectionExplicit: Loose = /* @__PURE__ */ new Set();
  /** B-36：文本/密码/文本域输入防抖（避免逐字符整份写盘）。 */
  commitTimers: Loose = /* @__PURE__ */ new Map();
  /** 本次 display() 画出的 tab 按钮与面板；「切换到某 tab」时直接复用（不重绘） */
  navEls: Loose[] = [];
  panelEls: Loose[] = [];
  constructor(app: Loose, plugin: Loose) {
    super(app, plugin);
    this.plugin = plugin;
  }
  /**
   * 从工具条跳进来时指定落在哪个 tab。
   *
   * 只记状态、不在这里重绘：调用方紧接着会 openTabById，那一步会跑 display()，
   * 用这里记下的 activeTab 出图。在这里也绘一次等于白绘一遍再被覆盖。
   */
  focusTab(id: Loose) {
    this.activeTab = id;
  }
  /**
   * 渲染入口：无条件走 display()。
   *
   * 为什么必须自己接管这一步：
   * Obsidian 1.13+ 的 SettingTab 里，`renderTab()` 是这样判定的——
   *
   *     this.settingItems.length > 0 ? 声明式渲染(this) : refreshTab(this)
   *
   * 也就是说，只要宿主那边把 `settingItems` 变成非空（新框架通过
   * `update()` 从 `getSettingDefinitions()` 取），就会**绕过 display()**，
   * 改去渲染一份我们根本没提供的 definition 列表 → 画出 0 个节点，
   * 页面全白、没有报错、连错误卡都不会有（因为 display() 压根没跑）。
   *
   * 我们这套界面是命令式搭的（大量 createDiv + new Setting），
   * 没有也不打算维护一份等价的声明式定义。所以这里直接把入口钉死：
   * 不管宿主的 `settingItems` 是什么状态，渲染都走 display()。
   *
   * 这个方法在 1.4 的老版本上不存在于基类，定义为普通方法即可——
   * 老版本不会调用它，新版本会覆盖基类同名方法，两边都安全。
   */
  renderTab() {
    const items = this.settingItems;
    diag("tab: renderTab \u88AB\u8C03\u7528", { settingItems: items?.length ?? "n/a" });
    refreshTab(this);
  }
  /**
   * 声明式设置框架的取值口。
   *
   * 返回空数组有两个作用：
   *   1. 明确告诉宿主「本 tab 不用声明式渲染」，配合 renderTab() 的硬接管；
   *   2. 顺手留一条面包屑——它被调用说明宿主确实在走新框架（这是关键分界）。
   */
  getSettingDefinitions() {
    diag("tab: getSettingDefinitions \u88AB\u5F81\u8BE2", {});
    return [];
  }
  display() {
    const { containerEl } = this;
    diag("tab: display \u5F00\u59CB", {
      connected: containerEl.isConnected,
      cls: containerEl.className,
      children: containerEl.children.length
    });
    containerEl.empty();
    containerEl.addClass("cf-settings");
    this.stats = { controls: 0, failures: 0 };
    const tabs = SETTINGS_TABS;
    let nav: Loose[] = [];
    let panels: Loose[] = [];
    // 官方 Settings 样式指南：No top-level heading —— 不再自绘「AI 一键美化 vX」大标题；
    // 版本号只在「关于」tab 顶部与页脚弱文字里出现。
    this.safe(containerEl, "\u5206\u7C7B\u9009\u9879\u5361", () => {
      const built = this.renderTabs(containerEl, tabs);
      nav = built.nav;
      panels = built.panels;
    });
    this.navEls = nav;
    this.panelEls = panels;
    for (let i = 0; i < panels.length; i++) {
      const panel = panels[i];
      const tab = tabs[i];
      this.safe(panel, `\u300C${tab.title}\u300D\u9875`, () => this.renderPanel(panel, tab));
    }
    this.safe(containerEl, "\u9009\u9879\u5361\u5207\u6362", () => this.activate(nav, panels, this.activeTab));
    this.safe(containerEl, "\u9875\u811A", () => this.renderFoot(containerEl));
    const view = typeof window !== "undefined" && typeof window.getComputedStyle === "function" ? window.getComputedStyle(containerEl) : null;
    diag("tab: display \u7ED3\u675F", {
      children: containerEl.children.length,
      controls: this.stats.controls,
      failures: this.stats.failures,
      h: containerEl.offsetHeight,
      w: containerEl.offsetWidth,
      display: view?.display ?? "n/a",
      visibility: view?.visibility ?? "n/a"
    });
  }
  // ---------------- 护栏 ----------------
  /**
   * 跑一段渲染，出错就画错误卡。
   *
   * 单独抽出来的原因：错误卡自己有出错的可能（比如父元素已经被拆掉），
   * 所以它内部再套一层 try，兜底写成纯文本节点，绝不让护栏本身变成新的崩溃点。
   */
  safe(parent: Loose, label: Loose, fn: Loose) {
    try {
      fn();
      return true;
    } catch (e: Loose) {
      this.stats.failures++;
      diag("tab: \u5206\u5757\u6E32\u67D3\u5931\u8D25", { label, error: errText(e) });
      try {
        this.renderError(parent, label, e);
      } catch {
        try {
          parent.createEl("p", { text: `\u3010${label}\u3011\u6E32\u67D3\u5931\u8D25\uFF1A${describe(e)}` });
        } catch {
          /* 忽略非关键错误 */
        }
      }
      return false;
    }
  }
  renderError(parent: Loose, label: Loose, e: Loose) {
    const box = parent.createDiv({ cls: "cf-settings__error" });
    box.createEl("strong", { text: `\u6CA1\u80FD\u753B\u51FA\u6765\uFF1A${label}` });
    box.createEl("p", { cls: "cf-settings__error-msg", text: describe(e) });
    const stack = e instanceof Error ? e.stack ?? "" : "";
    const lines = stack.split("\n").slice(1, 4).join("\n");
    if (lines) box.createEl("pre", { cls: "cf-settings__error-stack", text: lines });
    box.createEl("p", {
      cls: "cf-settings__error-hint",
      text: "\u5176\u4F59\u8BBE\u7F6E\u9879\u4E0D\u53D7\u5F71\u54CD\u3002\u82E5\u8FD9\u4E00\u5757\u53CD\u590D\u51FA\u73B0\uFF0C\u8BF7\u628A\u4E0A\u9762\u51E0\u884C\u8FDE\u540C Obsidian \u7248\u672C\u4E00\u8D77\u56DE\u62A5\u3002"
    });
  }
  // ---------------- tab 条 ----------------
  renderTabs(parent: Loose, tabs: Loose) {
    const shell = parent.createDiv({ cls: "cf-settings__shell" });
    const bar = shell.createDiv({ cls: "cf-settings__tabs" });
    bar.setAttribute("role", "tablist");
    const body = shell.createDiv({ cls: "cf-settings__body" });
    const nav: Loose[] = [];
    const panels: Loose[] = [];
    for (const tab of tabs) {
      const btn = bar.createEl("button", { cls: "cf-settings__tab" });
      btn.setAttribute("role", "tab");
      btn.setAttribute("id", `cf-tab-${tab.id}`);
      btn.setAttribute("data-tab", tab.id);
      btn.setAttribute("aria-controls", `cf-panel-${tab.id}`);
      btn.setAttribute("tabindex", "-1");
      if (tab.icon) this.iconInto(btn, tab.icon, "cf-icon cf-settings__tab-icon");
      btn.createSpan({ cls: "cf-settings__tab-label", text: tab.title });
      btn.addEventListener("click", () => this.activate(nav, panels, tab.id));
      btn.addEventListener("keydown", (ev: Loose) => {
        let next = nav.indexOf(btn);
        if (ev.key === "ArrowRight") next = (next + 1) % nav.length;
        else if (ev.key === "ArrowLeft") next = (next - 1 + nav.length) % nav.length;
        else if (ev.key === "Home") next = 0;
        else if (ev.key === "End") next = nav.length - 1;
        else return;
        ev.preventDefault?.();
        const target = nav[next];
        this.activate(nav, panels, target.getAttribute("data-tab"));
        target.focus?.();
      });
      nav.push(btn);
      const panel = body.createDiv({ cls: "cf-settings__panel" });
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("data-tab", tab.id);
      panel.setAttribute("id", `cf-panel-${tab.id}`);
      panel.setAttribute("aria-labelledby", `cf-tab-${tab.id}`);
      panels.push(panel);
    }
    return { nav, panels };
  }
  activate(nav: Loose, panels: Loose, id: Loose) {
    this.activeTab = id;
    nav.forEach((btn: Loose, i: Loose) => {
      const isActive = btn.getAttribute("data-tab") === id;
      btn.toggleClass("is-active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
      btn.setAttribute("tabindex", isActive ? "0" : "-1");
      const panel = panels[i];
      if (!panel) return;
      if (isActive) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
    });
  }
  // ---------------- 图标 / 状态小工具 ----------------
  /** 统一图标入口：只用 Obsidian 导出的 setIcon() + 内置 Lucide 图标；不内联 SVG、不调 addIcon */
  iconInto(parent: Loose, icon: Loose, cls?: Loose) {
    let el = parent;
    try {
      el = parent.createSpan({ cls: cls ?? "cf-icon", attr: { "aria-hidden": "true" } });
    } catch {
      el = parent;
    }
    try {
      (obsidian as Loose).setIcon(el, icon);
    } catch {
          /* 忽略非关键错误 */
        }
    return el;
  }
  /** 模型连接已就绪：Key 已验证 且 已同意发送范围 */
  isReady() {
    let verified = false;
    try {
      verified = typeof this.plugin.isKeyVerified === "function" ? this.plugin.isKeyVerified() === true : false;
    } catch {
      verified = false;
    }
    return Boolean(verified && this.plugin.settings?.consentAccepted);
  }
  /** 在已画出的 tab 之间切换（不重绘，保留输入焦点与抽屉状态） */
  switchTab(id: Loose) {
    if (!id) return;
    if (!this.navEls.some((b: Loose) => b.getAttribute("data-tab") === id)) return;
    this.activate(this.navEls, this.panelEls, id);
  }
  // ---------------- 内容 ----------------
  // 原名 renderTab，与基类 1.13+ 的渲染入口同名会互相遮蔽，改名 renderPanel
  renderPanel(panel: Loose, tab: Loose) {
    if (tab.lead) panel.createEl("p", { cls: "cf-settings__lead", text: tab.lead });
    for (const section of tab.sections) {
      // 首次引导只在未就绪时显示
      if (section.id === "overview-guide" && this.isReady()) continue;
      this.safe(panel, `\u5206\u8282\u300C${section.title}\u300D`, () => this.renderSection(panel, section));
    }
  }
  renderSection(parent: Loose, section: Loose) {
    const collapsed = section.collapsible === true && this.isCollapsed(section);
    const bare = section.bare === true;
    const classes = ["cf-group"];
    if (bare) classes.push("cf-group--bare");
    if (collapsed) classes.push("cf-group--collapsed");
    if (section.id === "overview-status" && this.isReady()) classes.push("cf-group--ok");
    const card = parent.createDiv({ cls: classes.join(" "), attr: { "data-section": section.id } });
    if (!bare) {
      if (section.collapsible) this.renderSectionHead(card, section);
      else this.renderHeading(card, section);
    }
    if (collapsed) return;
    const bodyEl = card.createDiv({ cls: "cf-group__body" });
    if (section.desc) bodyEl.createEl("p", { cls: "cf-group__desc", text: section.desc });
    if (section.custom) {
      this.safe(bodyEl, `\u533A\u5757\u300C${section.title}\u300D`, () => this.renderCustom(bodyEl, section.custom));
      return;
    }
    for (const panel2 of section.panels ?? []) {
      this.safe(bodyEl, `\u9762\u677F\u300C${panel2}\u300D`, () => {
        if (panel2 === "cost-balance") this.renderCostPanel(bodyEl);
        else if (panel2 === "balance-usage") this.renderBalanceUsage(bodyEl);
      });
    }
    const controls = section.controls ?? [];
    const hasInfo = (section.info ?? []).length > 0 || Boolean(section.pending && section.pending.length > 0);
    if (controls.length === 0 && (section.panels ?? []).length > 0 && !hasInfo) return;
    const list = bodyEl.createDiv({ cls: "cf-group__controls" });
    for (let i = 0; i < controls.length; i++) {
      const control = controls[i];
      if (control.kind === "prompt") continue;
      this.safe(list, `\u8BBE\u7F6E\u9879\u300C${control.name}\u300D`, () => this.renderControl(list, control, controls[i + 1]));
    }
    for (const row of section.info ?? []) {
      this.safe(list, `\u5C55\u793A\u9879\u300C${row.name}\u300D`, () => this.renderInfoRow(list, row));
    }
    if (section.pending && section.pending.length > 0) {
      bodyEl.createEl("p", {
        cls: "cf-group__pending",
        text: `\u5DF2\u5F52\u5165\u672C\u7C7B\u3001\u5C1A\u672A\u63A5\u7EBF\uFF1A${section.pending.join("\u3001")}\u3002\u5B83\u4EEC\u4E0D\u4F1A\u51FA\u73B0\u5728\u5DE5\u5177\u6761\u4E0A\uFF0C\u7B49\u63A5\u7EBF\u540E\u81EA\u52A8\u51FA\u73B0\u3002`,
      });
    }
  }
  /** 非折叠分节标题：用 Obsidian 原生 Setting.setHeading()（官方 Settings 文档写法） */
  renderHeading(card: Loose, section: Loose) {
    const heading = new obsidian.Setting(card).setName(section.title).setHeading();
    (heading as Loose)?.settingEl?.addClass?.("cf-group__heading");
    const host = (heading as Loose)?.nameEl ?? (heading as Loose)?.settingEl;
    if (section.icon && host) {
      const ic = this.iconInto(host, section.icon, "cf-icon cf-group__icon");
      try {
        if (ic && typeof host.prepend === "function") host.prepend(ic);
      } catch {
          /* 忽略非关键错误 */
        }
    }
  }
  /**
   * 可折叠分节的标题行：整行是一个按钮；chevron 用 setIcon() 注入 Obsidian 内置 Lucide 图标。
   * aria-expanded 同步写在按钮上，键盘与读屏才知道当前是开是合。
   */
  renderSectionHead(card: Loose, section: Loose) {
    const collapsed = this.isCollapsed(section);
    const head = card.createEl("button", { cls: "cf-group__head" });
    head.setAttribute("type", "button");
    head.setAttribute("aria-expanded", collapsed ? "false" : "true");
    this.iconInto(head, collapsed ? "chevron-right" : "chevron-down", "cf-icon cf-group__chevron");
    if (section.icon) this.iconInto(head, section.icon, "cf-icon");
    const title = head.createSpan({ cls: "cf-group__title" });
    title.setText(section.title);
    if (collapsed && section.summary) {
      head.createSpan({ cls: "cf-group__summary", text: section.summary });
    }
    head.addEventListener("click", () => this.toggleSection(section, this.isCollapsed(section)));
  }
  /**
   * 分节 id 是否处于收起态。
   *
   * 判据：**用户有没有显式选过**。
   *   选过 → 以 `sectionCollapsed` 里的记录为准（在数组里 = 收起）；
   *   没选过 → 用分节的 `defaultCollapsed`（AI 组默认收起）。
   * 「选过哪些分节」记在内存 `chosen`（`sectionExplicit`）：它描述
   * "用户动过没有"，不是配置，所以不落盘。
   *
   * 不能用「数组为空 = 全展开」：用户把默认收起的 AI 组手动展开后，
   * 数组也是空，重开设置页又会被默认值收回去；反过来，「选了收起」
   * 与「没选过」在空数组上也无从区分。故显式列表单独记。
   */
  isCollapsed(section: Loose) {
    if (!this.sectionExplicit.has(section.id)) return section.defaultCollapsed === true;
    return (this.plugin.settings.sectionCollapsed ?? []).includes(section.id);
  }
  /**
   * 收起 / 展开一个分节：以当前显示状态取反，并落盘记住。
   * `collapsed` 由调用方给（点击时用 `isCollapsed` 的当前值）；
   * 判「点过没有」看的是 `sectionExplicit`，重算不会把两种语义混为一谈。
   */
  toggleSection(section: Loose, collapsed: Loose) {
    const cur = this.plugin.settings.sectionCollapsed ?? [];
    const next = collapsed ? cur.filter((x: Loose) => x !== section.id) : [...cur, section.id];
    this.sectionExplicit.add(section.id);
    if (!collapsed) {
      for (const control of section.controls) {
        if (control.kind === "prompt" && control.promptKey) this.openPrompts.delete(control.promptKey);
      }
    }
    this.plugin.settings.sectionCollapsed = next;
    refreshTab(this);
    void this.plugin.saveSettings().catch((e: Loose) => {
      new obsidian.Notice(`\u6298\u53E0\u72B6\u6001\u672A\u80FD\u4FDD\u5B58\uFF1A${errText(e)}`);
      diag(`\u8BB0\u4F4F\u5206\u7EC4\u300C${section.id}\u300D\u6298\u53E0\u72B6\u6001\u5931\u8D25\uFF1A${errText(e)}`);
    });
  }
  // ---------------- 概览页区块 ----------------
  renderCustom(parent: Loose, name: Loose) {
    switch (name) {
      case "overview-guide":
        this.renderOverviewGuide(parent);
        return;
      case "overview-status":
        this.renderOverviewStatus(parent);
        return;
      case "overview-cost":
        this.renderOverviewCost(parent);
        return;
      case "overview-shortcuts":
        this.renderOverviewShortcuts(parent);
        return;
      case "about-hero":
        this.renderAboutHero(parent);
        return;
      default:
        return;
    }
  }
  /**
   * 「关于」页顶部（参考图片排版规律）：
   *   第一行：插件名 + 版本号徽标；
   *   第二行：一句插件介绍；
   *   第三行：快捷入口（检查更新 / GitHub 仓库 / 使用文档 / 问题反馈）；
   * 链接未填时保留元素并标注「待补充」，点击给出提示，不留死链。
   */
  renderAboutHero(parent: Loose) {
    const version = readVersion(this.plugin);
    const wrap = parent.createDiv({ cls: "cf-about" });
    const head = wrap.createDiv({ cls: "cf-about__head" });
    head.createDiv({ cls: "cf-about__name", text: "color-format" });
    head.createSpan({ cls: "cf-about__version", text: `v${version}` });
    const intro = String(this.plugin.manifest?.description ?? "").trim() || ABOUT_INTRO;
    wrap.createEl("p", { cls: "cf-about__intro", text: intro });
    const links = wrap.createDiv({ cls: "cf-about__links" });
    const pending: string[] = [];
    for (const item of ABOUT_LINKS) {
      const url = String(item.url ?? "").trim();
      const hasUrl = url !== "";
      if (!hasUrl) pending.push(item.label);
      const btn = links.createEl("button", {
        cls: `cf-about__link${hasUrl ? "" : " is-pending"}`,
        attr: { type: "button", ...(hasUrl ? {} : { "aria-disabled": "true" }) },
      });
      this.iconInto(btn, item.icon, "cf-icon");
      btn.createSpan({ text: item.label });
      btn.title = hasUrl ? url : "链接待补充";
      btn.addEventListener("click", () => {
        if (!hasUrl) {
          new obsidian.Notice(`「${item.label}」链接待补充`);
          return;
        }
        try {
          window.open(url, "_blank", "noopener,noreferrer");
        } catch {
          /* 忽略非关键错误 */
        }
      });
    }
    if (pending.length > 0) {
      const hint = wrap.createDiv({ cls: "cf-about__hint" });
      this.iconInto(hint, "circle-help", "cf-icon");
      hint.createSpan({ text: `待补充链接：${pending.join("、")}（填写后点击即可打开）。` });
    }
  }
  renderOverviewGuide(parent: Loose) {
    const wrap = parent.createDiv({ cls: "cf-guide" });
    const steps = [
      { icon: "key-round", text: "填写接口地址、API Key 与模型名", btn: "去填写", tab: "ai" },
      { icon: "send", text: "勾选「② 发送确认」", btn: "去确认", tab: "ai" },
      { icon: "align-left", text: "去「排版」或「上色」使用", btn: "去排版", tab: "typeset" },
    ];
    steps.forEach((s: Loose, i: number) => {
      const row = wrap.createDiv({ cls: "cf-guide__row" });
      row.createSpan({ cls: "cf-guide__num", text: String(i + 1) });
      this.iconInto(row, s.icon, "cf-icon");
      row.createSpan({ cls: "cf-guide__text", text: s.text });
      const btn = row.createEl("button", { cls: "cf-guide__btn", attr: { type: "button" } });
      btn.setText ? btn.setText(s.btn) : (btn.textContent = s.btn);
      btn.addEventListener("click", () => this.switchTab(s.tab));
    });
  }
  renderOverviewStatus(parent: Loose) {
    const verified = typeof this.plugin.isKeyVerified === "function" && this.plugin.isKeyVerified() === true;
    const consent = this.plugin.settings?.consentAccepted === true;
    const modelName = String(this.plugin.settings?.model?.model ?? "");
    const wrap = parent.createDiv({ cls: "cf-status" });
    const items = [
      { ok: verified, label: "模型连接", value: verified ? `已连接 · ${modelName}` : "未配置" },
      { ok: verified, label: "API Key", value: verified ? "已保存" : "未保存" },
      { ok: consent, label: "发送确认", value: consent ? "已同意" : "未确认" },
    ];
    for (const it of items) {
      const box = wrap.createDiv({ cls: "cf-status__item" + (it.ok ? " is-ok" : "") });
      this.iconInto(box, it.ok ? "check" : "info", "cf-icon");
      box.createSpan({ cls: "cf-status__label", text: it.label });
      box.createSpan({ cls: "cf-status__value", text: it.value });
    }
  }
  renderOverviewCost(parent: Loose) {
    const settings = this.plugin.settings;
    const price = resolvePrice({ model: settings.model.model, manual: settings.tokenPrice });
    const summary = summarizeCost(this.plugin.usageLedger ?? {}, price);
    const wrap = parent.createDiv({ cls: "cf-cost cf-cost--summary" });
    const row = wrap.createDiv({ cls: "cf-cost__row" });
    const cells = [
      { label: "今日花费", cost: summary.today },
      { label: "本月花费", cost: summary.month },
    ];
    for (const cell of cells) {
      const box = row.createDiv({ cls: "cf-cost__cell" });
      box.createDiv({ cls: "cf-cost__label", text: cell.label });
      box.createDiv({
        cls: "cf-cost__value",
        text:
          cell.cost === null
            ? summary.tokens.input + summary.tokens.cachedInput + summary.tokens.output > 0
              ? "算不出"
              : "¥0"
            : formatCost(cell.cost),
      });
    }
    const snap = this.plugin.lastBalance;
    const bal = wrap.createDiv({ cls: "cf-cost__summary-balance" });
    const head = bal.createDiv({ cls: "cf-cost__balance-head" });
    head.createSpan({ text: "官方账户余额" });
    head.createSpan({ cls: "cf-cost__updated", text: `更新时间：${formatUpdatedAt(snap?.updatedAt ?? "")}` });
    const valText =
      snap && snap.infos && snap.infos.length > 0
        ? snap.infos.map((info: Loose) => formatBalance(info.total, info.currency)).join(" · ")
        : "未查询";
    bal.createDiv({ cls: "cf-cost__value", text: valText });
    const refresh = bal.createEl("button", { cls: "cf-cost__refresh", attr: { type: "button" } });
    this.iconInto(refresh, "refresh-cw", "cf-icon");
    refresh.createSpan({ text: this.balanceBusy ? "刷新中…" : "刷新余额" });
    refresh.setAttribute("aria-label", "向官方接口查询一次账户余额");
    refresh.title = "向官方接口查询一次账户余额";
    if (this.balanceBusy) refresh.disabled = true;
    else refresh.addEventListener("click", () => void this.onRefreshBalance());
    // 余额推算用量（仅本地估算，详情与原理见「模型与费用 › 用量记录」）
    const usage = computeBalanceUsage(this.plugin.balanceHistory ?? [], new Date());
    if (usage.currencies.length > 0) {
      const line = wrap.createDiv({ cls: "cf-cost__usage" });
      line.createSpan({ cls: "cf-cost__label", text: "余额推算用量（仅供参考）" });
      for (const cur of usage.currencies) {
        line.createSpan({
          cls: "cf-cost__usage-item",
          text: `${cur.currency} 今日 ${formatBalance(cur.today, cur.currency)} · 本月 ${formatBalance(cur.month, cur.currency)}`,
        });
      }
    }
  }
  /** 「模型与费用 › 用量记录」里的动态区块：余额推算用量 + 最近余额记录 */
  renderBalanceUsage(parent: Loose) {
    const history = this.plugin.balanceHistory ?? [];
    const usage = computeBalanceUsage(history, new Date());
    const wrap = parent.createDiv({ cls: "cf-usage" });
    if (!history.length) {
      wrap.createDiv({
        cls: "cf-usage__empty",
        text: "还没有余额记录。开启启动 / 关闭时查询，或点「刷新余额」后会自动记录。",
      });
      return;
    }
    if (usage.currencies.length === 0) {
      wrap.createDiv({ cls: "cf-usage__empty", text: "记录里没有可用的余额数字。" });
      return;
    }
    const stats = wrap.createDiv({ cls: "cf-usage__stats" });
    for (const cur of usage.currencies) {
      const box = stats.createDiv({ cls: "cf-usage__cell" });
      box.createDiv({ cls: "cf-cost__label", text: `${cur.currency} · 余额推算用量` });
      const vals = box.createDiv({ cls: "cf-usage__values" });
      vals.createSpan({ text: `今日 ${formatBalance(cur.today, cur.currency)}` });
      vals.createSpan({ text: `本月 ${formatBalance(cur.month, cur.currency)}` });
      vals.createSpan({ text: `累计 ${formatBalance(cur.total, cur.currency)}` });
    }
    const recent = history.slice(-6).reverse();
    const list = wrap.createDiv({ cls: "cf-usage__records" });
    list.createDiv({ cls: "cf-usage__records-title", text: `最近余额记录（共 ${history.length} 条）` });
    for (const rec of recent) {
      const row = list.createDiv({ cls: "cf-usage__record" });
      row.createSpan({ cls: "cf-usage__time", text: formatUpdatedAt(rec.at) });
      row.createSpan({ cls: "cf-usage__source", text: balanceSourceLabel(rec.source) });
      const totals = Object.keys(rec.totals ?? {})
        .map((c: string) => formatBalance(rec.totals[c], c))
        .join(" · ");
      row.createSpan({ cls: "cf-usage__totals", text: totals });
    }
  }
  renderOverviewShortcuts(parent: Loose) {
    const row = parent.createDiv({ cls: "cf-shortcuts" });
    const add = (label: string, icon: string, fn: Loose) => {
      const b = row.createEl("button", { cls: "cf-shortcut", attr: { type: "button" } });
      this.iconInto(b, icon, "cf-icon");
      b.createSpan({ text: label });
      b.addEventListener("click", fn);
    };
    add("编辑排版设置", "align-left", () => this.switchTab("typeset"));
    add("打开上色面板", "palette", () => {
      try {
        (this.app as Loose)?.setting?.close?.();
      } catch {
          /* 忽略非关键错误 */
        }
      try {
        void this.plugin.openPreview?.();
      } catch {
          /* 忽略非关键错误 */
        }
    });
    add("模型与费用", "key-round", () => this.switchTab("ai"));
  }
  /**
   * 花费与余额面板（模型与费用页）。
   *
   * 数据三来源，各自的「可信度」不同，界面上必须分开说：
   *   1. 今日 / 本月 / 累计花费 —— 本地账本按天累加，**按单价估算**，
   *      单价没填就算不出金额（显示「未设置单价」而不是 0）；
   *   2. 余额 —— 官方接口返回的真实数字，带上次成功刷新的时间；
   *   3. 余额里的「剩余 / 赠送 / 充值」—— 官方口径 total = granted + toppedUp。
   *
   * 从不编数据：账本为空显示 0 花费（真实），余额从没查过显示「未查询」而不是 ¥0。
   */
  renderCostPanel(parent: Loose) {
    const settings = this.plugin.settings;
    const price = resolvePrice({ model: settings.model.model, manual: settings.tokenPrice });
    const summary = summarizeCost(this.plugin.usageLedger ?? {}, price);
    const card = parent.createDiv({ cls: "cf-cost" });
    const row = card.createDiv({ cls: "cf-cost__row" });
    const cells = [
      { label: "\u4ECA\u65E5\u82B1\u8D39", cost: summary.today, usage: summary.tokens },
      { label: "\u672C\u6708\u82B1\u8D39", cost: summary.month, usage: summary.tokens },
      {
        label: "\u603B\u5171\u82B1\u8D39",
        cost: summary.total,
        usage: summary.tokens,
        hint: summary.entries > 0 ? `\u5171 ${summary.entries} \u6B21\u8BB0\u5F55` : "\u8FD8\u6CA1\u6709\u8BB0\u5F55"
      }
    ];
    for (const cell of cells) {
      const box = row.createDiv({ cls: "cf-cost__cell" });
      box.createDiv({ cls: "cf-cost__label", text: cell.label });
      box.createDiv({
        cls: "cf-cost__value",
        text: cell.cost === null ? summary.tokens.input + summary.tokens.cachedInput + summary.tokens.output > 0 ? "\u7B97\u4E0D\u51FA" : "\xA50" : formatCost(cell.cost)
      });
      box.createDiv({
        cls: "cf-cost__hint",
        text: `\u8F93\u5165 ${cell.usage.input}\uFF08\u547D\u4E2D ${cell.usage.cachedInput}\uFF09 \xB7 \u8F93\u51FA ${cell.usage.output}`
      });
      if (cell.hint) box.createDiv({ cls: "cf-cost__hint", text: cell.hint });
    }
    if (summary.unpriced && summary.unpriced > 0) {
      card.createDiv({
        cls: "cf-cost__warn",
        text: `${summary.unpriced} \u6761\u8BB0\u5F55\u6CA1\u6709\u53EF\u7528\u5355\u4EF7\uFF0C\u672A\u8BA1\u5165\u91D1\u989D\uFF08\u89C1\u4E0B\u65B9\u300C\u5355\u4EF7\u6765\u6E90\u300D\uFF09\u3002`
      });
    }
    if (summary.untimed && summary.untimed.input + summary.untimed.cachedInput + summary.untimed.output > 0) {
      card.createDiv({
        cls: "cf-cost__warn",
        text: "\u90E8\u5206\u65E9\u671F\u8BB0\u5F55\u6CA1\u6709\u65F6\u523B\uFF0C\u6309\u5F53\u5929 0 \u70B9\uFF08\u7A7A\u95F2\u4EF7\uFF09\u4F30\u7B97\uFF0C\u91D1\u989D\u53EF\u80FD\u504F\u4F4E\u3002"
      });
    }
    const priceBox = card.createDiv({ cls: "cf-cost__price" });
    const priceHead = priceBox.createDiv({ cls: "cf-cost__price-head" });
    priceHead.createSpan({ text: "\u5355\u4EF7\u6765\u6E90" });
    priceHead.createSpan({
      cls: `cf-cost__source cf-cost__source--${price.source}`,
      text: price.source === "auto" ? "\u81EA\u52A8\u5339\u914D" : price.source === "manual" ? "\u624B\u5DE5\u8986\u76D6" : "\u672A\u5339\u914D"
    });
    const b = currentBand(price);
    priceBox.createDiv({ cls: "cf-cost__price-line", text: describePricing(price) });
    const tierHost = priceBox.createDiv({ cls: "cf-cost__tiers" });
    if (price.source !== "none") {
      const rows = [
        { label: "\u9AD8\u5CF0", tier: price.peak, on: b.band === "peak" && price.source === "auto" },
        { label: "\u7A7A\u95F2", tier: price.offPeak, on: b.band === "offPeak" && price.source === "auto" }
      ];
      for (const row2 of rows) {
        const line = tierHost.createDiv({ cls: "cf-cost__tier" + (row2.on ? " cf-cost__tier--now" : "") });
        line.createSpan({ cls: "cf-cost__tier-name", text: row2.label });
        line.createSpan({ cls: "cf-cost__tier-price", text: describeTier(row2.tier) });
        if (row2.on) line.createSpan({ cls: "cf-cost__tier-now", text: "\u5F53\u524D" });
      }
    }
    priceBox.createDiv({
      cls: "cf-cost__price-note",
      text: price.source === "auto" && price.checkedAt ? `\u4EF7\u683C\u8868\u6838\u5BF9\u4E8E ${price.checkedAt} \xB7 \u5B98\u65B9\u89C4\u5219\uFF1A\u5DE5\u4F5C\u65E5 9\u201312\u300114\u201318 \u70B9\u4E3A\u9AD8\u5CF0\uFF0C\u5468\u672B\u4E0E\u6CD5\u5B9A\u8282\u5047\u65E5\u5168\u5929\u7A7A\u95F2` : price.source === "manual" ? "\u624B\u5DE5\u586B\u5199\u7684\u5355\u4EF7\u4E0D\u533A\u5206\u5CF0\u8C37\uFF1B\u6E05\u7A7A\u4E3A 0 \u5373\u56DE\u5230\u81EA\u52A8\u5339\u914D" : `\u5F53\u524D\u6A21\u578B\u300C${settings.model.model}\u300D\u4E0D\u5728\u5185\u7F6E\u4EF7\u683C\u8868\u91CC\u3002\u53EF\u5728\u4E0B\u65B9\u586B\u5199\u5355\u4EF7\uFF0C\u6216\u6539\u7528\u5B98\u65B9\u6A21\u578B\u540D`
    });
    const bal = card.createDiv({ cls: "cf-cost__balance" });
    const head = bal.createDiv({ cls: "cf-cost__balance-head" });
    head.createSpan({ text: "\u5B98\u65B9\u8D26\u6237\u4F59\u989D" });
    head.createSpan({
      cls: "cf-cost__updated",
      text: `\u66F4\u65B0\u65F6\u95F4\uFF1A${formatUpdatedAt(this.plugin.lastBalance?.updatedAt ?? "")}`
    });
    const refresh = bal.createEl("button", { cls: "cf-cost__refresh", attr: { type: "button" } });
    this.iconInto(refresh, "refresh-cw", "cf-icon");
    refresh.createSpan({ text: this.balanceBusy ? "\u5237\u65B0\u4E2D\u2026" : "\u5237\u65B0\u4F59\u989D" });
    refresh.setAttribute("aria-label", "\u5411\u5B98\u65B9\u63A5\u53E3\u67E5\u8BE2\u4E00\u6B21\u8D26\u6237\u4F59\u989D");
    refresh.title = "\u5411\u5B98\u65B9\u63A5\u53E3\u67E5\u8BE2\u4E00\u6B21\u8D26\u6237\u4F59\u989D";
    if (this.balanceBusy) {
      refresh.disabled = true;
    } else {
      refresh.addEventListener("click", () => {
        void this.onRefreshBalance();
      });
    }
    const snap = this.plugin.lastBalance;
    if (!snap) {
      bal.createDiv({ cls: "cf-cost__empty", text: "\u8FD8\u6CA1\u67E5\u8BE2\u8FC7\u3002\u70B9\u4E0A\u9762\u300C\u5237\u65B0\u4F59\u989D\u300D\u5411\u5B98\u65B9\u63A5\u53E3\u53D6\u4E00\u6B21\u3002" });
    } else if (snap.infos.length === 0) {
      bal.createDiv({ cls: "cf-cost__empty", text: "\u63A5\u53E3\u8FD4\u56DE\u91CC\u6CA1\u6709\u4F59\u989D\u660E\u7EC6\u3002" });
    } else {
      const grid = bal.createDiv({ cls: "cf-cost__row" });
      for (const info of snap.infos) {
        const box = grid.createDiv({ cls: "cf-cost__cell" });
        box.createDiv({ cls: "cf-cost__label", text: `\u5269\u4F59\uFF08${info.currency}\uFF09` });
        box.createDiv({ cls: "cf-cost__value", text: formatBalance(info.total, info.currency) });
        box.createDiv({
          cls: "cf-cost__hint",
          text: `\u8D60\u9001 ${formatBalance(info.granted, info.currency)} \xB7 \u5145\u503C ${formatBalance(info.toppedUp, info.currency)}`
        });
      }
      if (!snap.available) {
        bal.createDiv({ cls: "cf-cost__warn", text: "\u8D26\u6237\u5F53\u524D\u4E0D\u53EF\u7528\u4E8E API \u8C03\u7528\uFF08\u4F59\u989D\u4E0D\u8DB3\u6216\u88AB\u9650\u5236\uFF09\u3002" });
      }
    }
  }
  /**
   * 点击「刷新余额」。
   *
   * 三件事必须做对：
   *   1. 置忙、出提示、重绘——用户点了必须立刻看到「在转」；
   *   2. 无论成功失败都要收尾（finally 清 busy），否则按钮永久禁用；
   *   3. 失败也重绘——「更新时间」必须保持真实的旧时间，不能因为失败就抹掉。
   */
  async onRefreshBalance() {
    if (this.balanceBusy) return;
    this.balanceBusy = true;
    refreshTab(this);
    try {
      const res = await this.plugin.refreshBalance();
      new obsidian.Notice(res.message);
    } catch (e: Loose) {
      diag("\u8BBE\u7F6E\u9875\u5237\u65B0\u4F59\u989D\u5931\u8D25", { err: errText(e) });
      new obsidian.Notice(`\u5237\u65B0\u4F59\u989D\u5931\u8D25\uFF1A${errText(e)}`);
    } finally {
      this.balanceBusy = false;
      refreshTab(this);
    }
  }
  /**
   * 渲染一条只读展示行（关于页用）。
   *
   * 用原生 Setting 而不是手搓 DOM：这样它与其他设置行**同一套间距与对齐**，
   * 「关于」页不会看起来像另一个插件的界面。
   * 有 link 时在右侧放按钮；url 为空表示占位（渲染成禁用态，样式完整但点不动）。
   */
  renderInfoRow(parent: Loose, row: Loose) {
    const setting = new obsidian.Setting(parent).setName(row.name);
    if (row.desc) setting.setDesc(String(row.desc).replace("{version}", readVersion(this.plugin)));
    // 关于页的展示行：标题前可带图标、标题后带小徽标（与设置项同一套浅底框）
    if (row.icon || row.badge) {
      (setting as Loose).settingEl?.addClass?.("cf-info-row");
      const host = (setting as Loose).nameEl;
      if (host) {
        if (row.icon) {
          const ic = this.iconInto(host, row.icon, "cf-icon cf-info-row__icon");
          try {
            if (ic && typeof host.prepend === "function") host.prepend(ic);
          } catch {
          /* 忽略非关键错误 */
        }
        }
        if (row.badge) {
          const badge = host.createSpan({ cls: "cf-info-badge" });
          if (row.badge.icon) this.iconInto(badge, row.badge.icon, "cf-icon");
          badge.createSpan({ text: row.badge.label });
        }
      }
    }
    if (!row.link) return;
    const { label, url } = row.link;
    if (!url) return; // 无链接只留一行文字，不再画「点不动的禁用按钮」
    setting.addButton((b: Loose) => {
      b.setButtonText(label);
      if (typeof b.setIcon === "function") b.setIcon("external-link");
      b.setTooltip(url);
      b.onClick(() => window.open(url, "_blank", "noopener,noreferrer"));
    });
  }
  renderControl(parent: Loose, spec: Loose, prompt?: Loose) {
    const current = this.valueOf(spec.path);
    const block = prompt ? parent.createDiv({ cls: "cf-prompt-block" }) : null;
    const row = new obsidian.Setting(block ?? parent).setName(spec.name);
    if (block) row.settingEl.addClass("cf-prompt-block__head");
    if (spec.kind === "textarea" || spec.kind === "prompt") row.settingEl.addClass("cf-setting--stacked");
    if (spec.risk && row.nameEl) this.renderRiskBadge(row.nameEl, spec.risk);
    if (spec.desc) row.setDesc(spec.desc);
    const locked = spec.readOnlyWhenVerified === true && this.plugin.isKeyVerified();
    switch (spec.kind) {
      case "toggle": {
        row.addToggle((t: Loose) => {
          t.setValue(Boolean(current));
          t.onChange(async (v: Loose) => {
            await this.commit(spec, v);
          });
        });
        break;
      }
      case "dropdown":
        row.addDropdown(
          (d: Loose) => d.addOptions(
            Object.fromEntries(
              optionsFor(spec, { modelList: this.plugin.settings.model.modelList }).map((o: Loose) => [o.value, o.label])
            )
          ).setValue(String(current)).onChange(async (v: Loose) => {
            await this.commit(spec, v);
          })
        );
        break;
      case "state": {
        const featureKey = spec.featureKey;
        const curState = featureStateOf(this.plugin.settings, featureKey);
        row.addDropdown((d: Loose) => {
          d.addOptions(Object.fromEntries(FEATURE_STATES.map((o: Loose) => [o.value, o.label])));
          d.setValue(curState);
          d.onChange(async (v: Loose) => {
            const next = applyFeatureState(this.plugin.settings, featureKey, String(v));
            this.plugin.settings.features = next.features;
            this.plugin.settings.oneClickPicks = next.oneClickPicks;
            await this.plugin.saveSettings();
            this.applyAfter(spec);
          });
        });
        break;
      }
      case "number":
        row.addText((t: Loose) => {
          t.inputEl.type = "number";
          if (spec.min !== void 0) t.inputEl.min = String(spec.min);
          if (spec.max !== void 0) t.inputEl.max = String(spec.max);
          if (spec.step !== void 0) t.inputEl.step = String(spec.step);
          t.setValue(String(current)).onChange(async (v: Loose) => {
            const n = normalizeNumberInput(spec, v);
            if (n === null) return;
            await this.commit(spec, n);
          });
        });
        break;
      case "prompt": {
        this.renderPromptControl(row, spec);
        break;
      }
      case "textarea": {
        row.addTextArea((t: Loose) => {
          if (spec.placeholder) t.setPlaceholder(spec.placeholder);
          t.inputEl.rows = spec.rows ?? 6;
          t.setValue(String(current ?? "")).onChange((v: Loose) => {
            this.scheduleCommit(spec, v.slice(0, MAX_SKILL_CHARS));
          });
        });
        break;
      }
      default: {
        row.addText((t: Loose) => {
          if (spec.kind === "password") t.inputEl.type = "password";
          if (spec.placeholder) t.setPlaceholder(spec.placeholder);
          if (locked) {
            t.inputEl.readOnly = true;
            t.inputEl.addClass("cf-input--locked");
            row.nameEl?.addClass("is-locked");
          }
          t.setValue(String(current)).onChange((v: Loose) => {
            this.scheduleCommit(spec, v.trim());
          });
        });
      }
    }
    if (block && prompt) this.renderPromptDrawer(block, row, prompt, spec);
    this.renderActions(row, spec);
    this.stats.controls++;
  }
  /**
   * 风险角标：一句「会改原文」，悬停给出具体后果。
   *
   * 不做成红色警示条：9 行里有 5 行会挂角标，满屏红条反而让人麻木。
   * 用主题的 warning 色做一个小尺寸标签，需要细节时鼠标停上去就有——
   * 不占版面、不打断纵向扫读，符合这一版「克制原生」的取向。
   *
   * `title` 之外再写 `aria-label`：读屏不念 title，只念可访问名。
   */
  renderRiskBadge(parent: Loose, risk: Loose) {
    const badge = parent.createSpan({
      cls: "cf-risk-badge",
      attr: { title: risk.detail, "aria-label": `${risk.label}\uFF1A${risk.detail}`, tabindex: "0" }
    });
    this.iconInto(badge, "alert-triangle", "cf-icon cf-risk-badge__icon");
    badge.createSpan({ cls: "cf-risk-badge__label", text: risk.label });
  }
  /**
   * 提示词抽屉：行尾按钮开关，展开后在开关行下方画只读框与编辑按钮。
   *
   * 展开状态不落盘、只存内存（`openPrompts`）：它描述的是「我正在看哪一段」，
   * 是会话级意图，不是配置。下次打开设置页默认全收着，页面保持短。
   * 例外：正在编辑的那一段强制展开——否则「编辑中」的框会随按钮收起而消失，
   * 草稿还在内存里却看不见，用户会以为丢了。
   */
  renderPromptDrawer(block: Loose, row: Loose, prompt: Loose, head: Loose) {
    const key = prompt.promptKey;
    if (!key) return;
    const settings = this.plugin.settings;
    const edited = Boolean((settings.taskPrompts ?? {})[key]);
    const editing = this.editingPrompt === key;
    const groupOpen = !block.closest(".cf-group--collapsed");
    const open = editing || groupOpen && this.openPrompts.has(key);
    row.addButton((cb: Loose) => {
      cb.buttonEl.addClass("cf-prompt-toggle");
      if (edited) cb.buttonEl.addClass("cf-prompt-toggle--edited");
      cb.buttonEl.setAttribute("aria-expanded", open ? "true" : "false");
      if (typeof cb.setIcon === "function") cb.setIcon("file-text");
      cb.setButtonText(open ? "\u6536\u8D77\u63D0\u793A\u8BCD" : "\u63D0\u793A\u8BCD").setTooltip(edited ? "\u67E5\u770B\u6216\u4FEE\u6539\u8FD9\u6BB5\u63D0\u793A\u8BCD\uFF08\u5DF2\u81EA\u5B9A\u4E49\uFF09" : "\u67E5\u770B\u6216\u4FEE\u6539\u8FD9\u6BB5\u63D0\u793A\u8BCD").onClick(() => {
        if (open) this.openPrompts.delete(key);
        else this.openPrompts.add(key);
        refreshTab(this);
      });
    });
    if (!open) return;
    const slot = block.createDiv({ cls: "cf-prompt-drawer" });
    this.safe(
      slot,
      `\u8BBE\u7F6E\u9879\u300C${head.name} \xB7 \u63D0\u793A\u8BCD\u300D`,
      () => (
        // 行名去掉了「· 提示词」前缀：它就在功能开关正下方，重复只会多占一列宽度
        this.renderControl(slot, { ...prompt, name: "\u4EFB\u52A1\u63CF\u8FF0" })
      )
    );
  }
  /**
   * 提示词行：只读展示 → 点「编辑」解锁 → 保存或取消。
   *
   * 三个状态（只读 / 编辑中 / 已改过）靠**重绘整页**切换，而不是就地改 DOM：
   * 「编辑按钮的文字」「框能不能改」「是否显示恢复默认」全由同一个状态推导，
   * 就地改等于把推导规则再写一遍，迟早与重绘路径不一致。
   *
   * 提示词很长，所以文本框是 textarea 而不是单行输入框；
   * 只读态用 `readOnly` 而不是 `disabled`——disabled 会让文字变灰发虚，
   * 而这里恰恰要用户看清里面的内容。
   */
  renderPromptControl(setting: Loose, spec: Loose) {
    const key = spec.promptKey;
    if (!key) {
      setting.setDesc("\uFF08\u672A\u914D\u7F6E promptKey\uFF0C\u65E0\u6CD5\u5C55\u793A\u63D0\u793A\u8BCD\uFF09");
      return;
    }
    const settings = this.plugin.settings;
    const edited = Boolean((settings.taskPrompts ?? {})[key]);
    const editing = this.editingPrompt === key;
    const effective = edited ? settings.taskPrompts[key] : resolveTaskSection(key, settings.taskPrompts ?? {}, settings.skillSmartFormat ?? "");
    const wrap = setting.controlEl.createDiv({ cls: "cf-prompt" });
    const area = wrap.createEl("textarea", { cls: "cf-prompt__box cf-prompt__area" });
    area.rows = spec.rows ?? 5;
    area.value = editing ? this.editingPromptDraft ?? effective : effective;
    area.readOnly = !editing;
    area.addClass(editing ? "cf-prompt__box--editing" : "cf-prompt__box--readonly");
    if (!editing) {
      area.setAttribute("title", edited ? "\u5DF2\u81EA\u5B9A\u4E49\uFF08\u70B9\u51FB\u53F3\u4FA7\u300C\u7F16\u8F91\u300D\u4FEE\u6539\uFF09" : "\u5185\u7F6E\u9ED8\u8BA4\uFF08\u70B9\u51FB\u53F3\u4FA7\u300C\u7F16\u8F91\u300D\u4FEE\u6539\uFF09");
      area.style.height = `${(spec.rows ?? 5) * 1.45}em`;
    }
    const label = wrap.createDiv({ cls: "cf-prompt__meta" });
    label.setText(
      editing ? `\u7F16\u8F91\u4E2D \xB7 ${area.value.length} / ${MAX_SKILL_CHARS} \u5B57` : edited ? "\u5F53\u524D\uFF1A\u81EA\u5B9A\u4E49" : "\u5F53\u524D\uFF1A\u5185\u7F6E\u9ED8\u8BA4\uFF08\u53EA\u8BFB\uFF09"
    );
    if (editing) {
      area.addEventListener("input", () => {
        this.editingPromptDraft = area.value;
        label.setText(`\u7F16\u8F91\u4E2D \xB7 ${area.value.length} / ${MAX_SKILL_CHARS} \u5B57`);
      });
      this.renderPromptEditActions(wrap, key);
      return;
    }
    setting.addButton((b: Loose) => {
      b.buttonEl.addClass("cf-prompt-edit");
      if (typeof b.setIcon === "function") b.setIcon("pencil");
      return b.setButtonText("\u7F16\u8F91").setTooltip("\u89E3\u9501\u8FD9\u6BB5\u63D0\u793A\u8BCD\u4EE5\u4FBF\u4FEE\u6539").onClick(() => {
        this.editingPrompt = key;
        this.editingPromptDraft = edited ? settings.taskPrompts[key] : TASK_SECTIONS[key];
        refreshTab(this);
      });
    });
    if (edited) {
      setting.addButton((b: Loose) => {
        b.buttonEl.addClass("cf-prompt-restore");
        if (typeof b.setIcon === "function") b.setIcon("rotate-ccw");
        return b.setButtonText("\u6062\u590D\u9ED8\u8BA4").setTooltip("\u5220\u9664\u81EA\u5B9A\u4E49\u5185\u5BB9\uFF0C\u6539\u56DE\u5185\u7F6E\u63D0\u793A\u8BCD").onClick(async () => {
          delete settings.taskPrompts[key];
          await this.plugin.saveSettings();
          refreshTab(this);
        });
      });
    }
  }
  /**
   * 编辑中的两个动作：保存 / 取消。
   *
   * 单独挂按钮而不是在 textarea 里就地渲染，因为 Setting 的按钮区是
   * addButton 独占的——同一个 Setting 里既放「编辑」又放「保存」会让
   * 两个状态共用一行，用户分不清现在按哪个。
   */
  renderPromptEditActions(parent: Loose, key: Loose) {
    const bar = parent.createDiv({ cls: "cf-prompt__actions" });
    const save = bar.createEl("button", { text: "\u4FDD\u5B58", cls: "mod-cta" });
    const cancel = bar.createEl("button", { text: "\u53D6\u6D88" });
    save.addEventListener("click", async () => {
      const text = (this.editingPromptDraft ?? "").trim().slice(0, MAX_SKILL_CHARS);
      if (text) this.plugin.settings.taskPrompts[key] = text;
      else delete this.plugin.settings.taskPrompts[key];
      await this.plugin.saveSettings();
      this.editingPrompt = null;
      this.editingPromptDraft = null;
      refreshTab(this);
    });
    cancel.addEventListener("click", () => {
      this.editingPrompt = null;
      this.editingPromptDraft = null;
      refreshTab(this);
    });
  }
  /**
   * 设置行右侧的动作按钮（检测 Key / 拉取模型）。
   *
   * 每个动作执行完都 `display()` 整页重绘：按钮文字、输入框只读态、
   * 下拉框选项三者的可见状态都由「当前设置 + isKeyVerified()」推导，
   * 就地改 DOM 等于把这些推导规则再写一遍，两处必然漂移。
   */
  renderActions(setting: Loose, spec: Loose) {
    const actions = spec.actions;
    if (!actions || actions.length === 0) return;
    const verified = this.plugin.isKeyVerified();
    for (const action of actions) {
      const shown = action.id === "test-key" && verified ? { id: "clear-key", label: "\u5220\u9664", tooltip: "\u6E05\u9664\u5DF2\u68C0\u6D4B\u901A\u8FC7\u7684 Key\uFF0C\u6E05\u7A7A\u540E\u53EF\u4EE5\u91CD\u65B0\u586B\u5199" } : action;
      setting.addButton((b: Loose) => {
        b.setButtonText(shown.label);
        const icon = shown.id === "clear-key" ? "rotate-ccw" : shown.id === "fetch-models" ? "download" : shown.id === "test-key" ? "check" : null;
        if (icon && typeof b.setIcon === "function") b.setIcon(icon);
        if (shown.tooltip) b.setTooltip(shown.tooltip);
        b.onClick(async () => {
          await this.runAction(shown.id);
        });
      });
    }
  }
  /** 执行一个行内动作：调用插件 → 提示结果 → 重绘 */
  async runAction(id: Loose) {
    try {
      if (id === "test-key") {
        const res2 = await this.plugin.checkKey();
        new obsidian.Notice(res2.message);
        if (res2.ok) refreshTab(this);
        return;
      }
      if (id === "clear-key") {
        this.plugin.clearKey();
        await this.plugin.saveSettings();
        new obsidian.Notice("\u5DF2\u6E05\u9664 Key\uFF0C\u53EF\u91CD\u65B0\u586B\u5199");
        refreshTab(this);
        return;
      }
      if (id === "refresh-balance") {
        const res2 = await this.plugin.refreshBalance();
        new obsidian.Notice(res2.message);
        refreshTab(this);
        return;
      }
      const res = await this.plugin.loadModels();
      new obsidian.Notice(res.message);
      if (res.ok) refreshTab(this);
    } catch (e: Loose) {
      diag("\u8BBE\u7F6E\u9875\u52A8\u4F5C\u5931\u8D25", { id, err: errText(e) });
      new obsidian.Notice(`\u64CD\u4F5C\u5931\u8D25\uFF1A${errText(e)}`);
    }
  }
  /**
   * 读一条控件的当前值。
   *
   * 绝大多数控件读 `settings`；`readerPalette.*` 那一组住在 paletteState 里，
   * 单独分流。两处都返回「界面该显示的值」，渲染器不必知道值从哪来。
   */
  scheduleCommit(spec: Loose, value: Loose) {
    const key = String(spec.path ?? spec.name ?? "");
    const prev = this.commitTimers.get(key);
    if (prev !== void 0) window.clearTimeout(prev);
    const timer = window.setTimeout(() => {
      this.commitTimers.delete(key);
      void this.commit(spec, value);
    }, INPUT_DEBOUNCE_MS);
    this.commitTimers.set(key, timer);
  }
  valueOf(path: Loose) {
    if (PALETTE_PATHS.has(path)) {
      if (path === "readerPalette.crossLine") return this.plugin.paletteState.crossLine !== false;
      return void 0;
    }
    return getByPath(this.plugin.settings, path);
  }
  /** 写值 → 保存 → 触发该控件声明的副作用 */
  async commit(spec: Loose, value: Loose) {
    if (PALETTE_PATHS.has(spec.path)) {
      this.commitPalette(spec.path, value);
      await this.plugin.savePaletteState();
      this.applyAfter(spec);
      return;
    }
    setByPath(this.plugin.settings, spec.path, value);
    await this.plugin.saveSettings();
    this.applyAfter(spec);
  }
  /**
   * 按 readerPalette 路径写 paletteState。
   *
   * 逐个列而不是用 setByPath：paletteState 的键有归一化规则
   * （crossLine 缺省 true，只有显式 false 才关），通用写值会绕过它。
   * 新增项时这里会因穷尽检查报错，不会静默漏写。
   */
  commitPalette(path: Loose, value: Loose) {
    if (path === "readerPalette.crossLine") {
      this.plugin.paletteState.crossLine = value !== false;
    }
  }
  /**
   * 保存之后的副作用。
   *
   * 目前只有两件：改了自动刷新间隔要重排定时器；改了模型或新填了 API Key
   * 要允许「启动时自动刷新」在下一次启动生效——后者不需要动作，读设置即可。
   */
  applyAfter(spec: Loose) {
    if (spec.path === "balanceRefreshMinutes") {
      this.plugin.applyBalanceTimer?.();
      return;
    }
    // 2026-12-20：启动 / 关闭时查余额由插件在对应时机触发；
    // 「用量记录」的两个开关保存后没有即时副作用（下一次启动 / 退出才生效）。
  }
  // ---------------- 页脚 ----------------
  /**
   * 页脚是排障入口，不是装饰：
   * 它能区分「没渲染」（没有页脚）与「渲染了但内容空」（页脚在、控件数 0），
   * 也能确认在跑的到底是哪一版构建。
   */
  renderFoot(parent: Loose) {
    const version = readVersion(this.plugin);
    const foot = parent.createDiv({ cls: "cf-settings__foot" });
    foot.createSpan({ cls: "cf-settings__version", text: `v${version}` });
    if (this.stats.failures > 0) {
      foot.createSpan({ cls: "cf-settings__foot-error", text: `有 ${this.stats.failures} 块未渲染，详见诊断日志` });
      const btn = foot.createEl("button", { cls: "cf-settings__copy", attr: { type: "button" } });
      btn.setText ? btn.setText("复制诊断信息") : (btn.textContent = "复制诊断信息");
      btn.addEventListener("click", () => {
        const payload = JSON.stringify({ version, failures: this.stats.failures, controls: this.stats.controls, tabs: SETTINGS_TABS.length });
        try {
          void navigator.clipboard?.writeText?.(payload);
          new obsidian.Notice("已复制诊断信息");
        } catch {
          new obsidian.Notice("无法访问剪贴板");
        }
      });
    }
  }
};
function describe(e: Loose) {
  if (e instanceof Error) return `${e.name}: ${e.message}`;
  return String(e);
}
function readVersion(plugin: Loose) {
  const manifest = plugin?.manifest;
  return manifest?.version ?? "dev";
}
/** B-07：number 控件按 step 决定小数精度；step>=1 才取整，保留 0.28/0.07 等单价。 */
function normalizeNumberInput(spec: Loose, value: Loose) {
  const n = Number(value);
  const min = typeof spec?.min === "number" ? spec.min : Number.NEGATIVE_INFINITY;
  const max = typeof spec?.max === "number" ? spec.max : Number.POSITIVE_INFINITY;
  if (!Number.isFinite(n) || n < min || n > max) return null;
  const step = Number(spec?.step);
  if (!Number.isFinite(step) || step <= 0 || step >= 1) return Math.round(n);
  const decimals = Math.min(10, Math.max(0, Math.ceil(-Math.log10(step))));
  return Number(n.toFixed(decimals));
}

export { FormatSettingTab, describe, readVersion, normalizeNumberInput };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
