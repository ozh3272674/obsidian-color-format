import { mapScrollTop, registerScrollSync } from "./scrollSync";
import { DEFAULT_PALETTE, MD_HIGHLIGHT_COLORS, PALETTE_META, applyPaletteToMarkdown, builtinId, colorTxtPresetsOf, headingLevelRange, resetHeadingLevels, resolveEffectivePalette, shiftHeadingLevels } from "./readerPalette";
import { diag, errText } from "../debug/diag";
import * as obsidian from "obsidian";

declare const require: ((id: string) => any) | undefined;

var VIEW_TYPE_PREVIEW = "color-format-preview";
var HEADING_NUMBERING = [
  { value: "chinese", label: "\u6C49\u5B57", title: "\u7B2C\u4E00\u7AE0 \u6807\u9898 / \u7B2C\u4E00\u8282 \u6807\u9898" },
  { value: "digit", label: "\u6570\u5B57", title: "\u7B2C1\u7AE0 \u6807\u9898 / \u7B2C1\u8282 \u6807\u9898" },
  { value: "plain", label: "\u7EAF\u6570\u5B57", title: "1 \u6807\u9898 / 1.1 \u6807\u9898" }
  // 2026-12-09 第 5 项：删除「序号」——它的 `1.1 / 1.1.1` 与「纯数字」的
  // `1 / 1.1` 功能重复（都是阿拉伯数字点分编号，只是多带了一层），
  // 三个选项已经够用，多一个只会让人犹豫。
];
var RENDER_DEBOUNCE_MS = 120;
function setTopTooltip(el: any, text: any) {
  if (!el) return;
  // C8 / P2-4：自定义按钮/徽标的提示统一走 Obsidian 的 setTooltip（placement: top），
  // 不再写 title 属性，避免与 aria-label/宿主提示重复弹出。旧宿主无此函数时静默跳过。
  if (typeof obsidian.setTooltip === "function") {
    obsidian.setTooltip(el, text, { placement: "top" });
  }
}
/**
 * D-04/M11：编辑器通道写前可写性检查。
 *
 * `editor.transaction` 只改内存缓冲区，不会立刻落盘；只读文件要到 Obsidian
 * 自动保存时才失败，届时标题已经在编辑器里变了、还会先弹出成功提示。
 * 因此在事务前用 Node `fs.accessSync(path, W_OK)` 探测磁盘可写性（只检查
 * 权限/只读属性，不改文件内容）；不可写直接抛出，由 `applyLevelOp` 统一提示
 * 「写入失败，原文未改」。移动端或拿不到绝对路径时跳过，保持旧行为。
 */
function editorWritePreflight(app: any, file: any) {
  if (!file) return;
  try {
    if (obsidian.Platform && obsidian.Platform.isDesktopApp === false) return;
    if (typeof require !== "function") return;
  } catch {
    return;
  }
  let nodeFs: any = null;
  try {
    nodeFs = require("fs");
  } catch {
    return;
  }
  if (!nodeFs || typeof nodeFs.accessSync !== "function") return;
  let fullPath: any = null;
  try {
    const adapter = app?.vault?.adapter;
    if (adapter) {
      if (typeof adapter.getFullPath === "function") {
        try {
          fullPath = adapter.getFullPath(file.path);
        } catch {
        }
      }
      if (!fullPath && typeof adapter.getBasePath === "function") {
        try {
          const base = adapter.getBasePath();
          if (base) fullPath = `${String(base).replace(/[\\/]+$/, "")}/${file.path}`;
        } catch {
        }
      }
    }
  } catch {
  }
  if (!fullPath) return;
  const mode = nodeFs.constants && typeof nodeFs.constants.W_OK === "number" ? nodeFs.constants.W_OK : 2;
  nodeFs.accessSync(fullPath, mode);
}
var PreviewView = class extends obsidian.ItemView {
  plugin: any;
  /** 当前预览的源文件；由入口（ribbon / 文件切换 / 命令）写入 */
  file: any = null;
  /**
   * 设置层是否展开。**默认收起**（2026-12-10 改）。
   *
   * 为什么默认收起：右栏的用途是「看配色效果」，设置层一展开就盖住大半个手机框，
   * 用户每次打开右栏都先看到一堆开关、而不是预览。现在只在点顶栏设置按钮时展开，
   * 点预览区（Light Dismiss）收起。
   *
   * 注意：这是**面板自身的瞬时状态**，不写进 data.json——
   * 记住「上次开着」会让下次打开又盖住预览，与本次要求相反。
   */
  settingsOpen: any = false;
  /** 分节标题编号方式；实际生效值以 paletteState.headingStyle 为准 */
  headingStyle: any = "digit";
  theme: any = "light";
  /** 预览的滚动容器（手机框里的 .cf-converter-preview），不与设置层共用滚动条 */
  previewEl: any = null;
  /** 被锁了最小宽度的侧栏；关闭视图时解绑 */
  lockedPane: any = null;
  /** 悬浮设置层（.cf-settings-overlay），开合靠 .is-visible */
  settingsEl: any = null;
  settingsBtn: any = null;
  /** 「以图片导出」按钮：功能未接入，当前隐藏，保留 DOM 供后续启用 */
  exportBtn: any = null;
  /** 顶栏第一行的文档名（次要色，未选文档时是灰提示） */
  docTitleEl: any = null;
  /** 手机导航栏中间的标题 */
  navTitleEl: any = null;
  renderSeq: any = 0;
  renderTimer: any = null;
  /** 最近一次渲染过的源文件；文章切换的判定基准 */
  lastSourceFile: any = null;
  /** 最近一次读到的原始正文（未上色）：只读徽标与按钮灰化的判定基准 */
  lastSourceText: any = null;
  /** 标题等级小节的 DOM（重画面板时更新，不重建） */
  levelBadge: any = null;
  levelToggle: any = null;
  levelBtnPromote: any = null;
  levelBtnUp: any = null;
  levelBtnDown: any = null;
  /** P2-10：标题等级写回进行中。快速连点时只放行第一次，避免两次读改写互相覆盖。 */
  levelBusy: any = false;
  /** 与编辑器的滚动同步；换文件时重建 */
  scrollSync: any = null;
  scrollSyncPath: any = null;
  /** 当前绑定的预览滚动元素：容器被重建过就说明旧绑定失效，必须重挂 */
  scrollSyncEl: any = null;
  onEditorChange: any;
  /** 状态栏时钟：只在 60s 上跨分钟的那一下改一次文本，不整块重画 */
  clockTimer: any = null;
  clockEl: any = null;
  constructor(leaf: any, plugin: any) {
    super(leaf);
    this.plugin = plugin;
    this.onEditorChange = () => {
      const focused = this.app.workspace.getActiveViewOfType(obsidian.MarkdownView);
      const path = focused ? focused.file?.path ?? "" : this.app.workspace.getActiveFile()?.path ?? "";
      if (!path || path !== this.file?.path) return;
      this.scheduleRender();
    };
  }
  getViewType() {
    return VIEW_TYPE_PREVIEW;
  }
  getDisplayText() {
    return "\u6587\u6863\u9884\u89C8";
  }
  getIcon() {
    return "wand-sparkles";
  }
  async onOpen() {
    const root = this.contentEl;
    root.empty();
    root.addClass("cf-preview-view");
    root.addClass("cf-converter-container");
    this.theme = document.body.classList.contains("theme-dark") ? "dark" : "light";
    this.settingsOpen = false;
    this.headingStyle = this.plugin.paletteState.headingStyle ?? "digit";
    this.renderHeader(root);
    this.settingsEl = this.buildSettingsOverlay(root);
    const frame = this.mountPhoneFrame(root);
    this.lockPaneMinWidth(root);
    this.previewEl = frame.content;
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", (leaf: any) => this.onActiveLeafChange(leaf))
    );
    this.registerEvent(this.app.workspace.on("editor-change", this.onEditorChange));
    this.renderSettings();
    const initial = this.app.workspace.getActiveFile();
    if (initial && initial.extension === "md") this.file = initial;
    this.setDocTitle(this.file?.basename ?? "\u672A\u9009\u62E9\u6587\u6863");
    this.syncSettingsVisibility();
    await this.renderPreview();
    this.watchResize(root);
    this.stopClock();
    this.clockTimer = window.setInterval(() => this.tickClock(), 3e4);
    this.clockTimer.unref?.();
  }
  /**
   * 窗口尺寸变了就重算顶栏高度。
   *
   * 不能直接 `window.addEventListener`：测试环境里 window 就是 globalThis，
   * 没有事件接口。真身桌面端一定有 addEventListener，拿不到就当作没有这个能力。
   */
  watchResize(root: any) {
    const target = window;
    if (typeof target.addEventListener !== "function") return;
    const onResize = () => this.syncHeaderHeight(root);
    target.addEventListener("resize", onResize);
    this.register(() => target.removeEventListener?.("resize", onResize));
  }
  async onClose() {
    if (this.renderTimer !== null) window.clearTimeout(this.renderTimer);
    this.renderTimer = null;
    this.stopClock();
    this.scrollSync?.destroy();
    this.scrollSync = null;
    this.scrollSyncPath = null;
    this.unlockPaneMinWidth();
  }
  stopClock() {
    if (this.clockTimer !== null) window.clearInterval(this.clockTimer);
    this.clockTimer = null;
  }
  /** 分钟变了才改文本：手机状态栏的时间不需要秒级精度 */
  tickClock() {
    if (!this.clockEl) return;
    const now = clockText();
    if (this.clockEl.textContent === now) return;
    this.clockEl.setText(now);
  }
  /** 入口统一走这里：设源文件 → 重渲染 */
  async setFile(file: any) {
    this.file = file;
    this.setDocTitle(file.basename);
    await this.renderPreview();
  }
  // ---------------- 文章切换（参考项目 registerActiveFileChange） ----------------
  /**
   * 从事件里的 leaf 取 Markdown 视图。
   *
   * 不用 `getActiveViewOfType(MarkdownView)`：右栏获得焦点后它返回 null，
   * 预览就会退化成「保持上一篇不动」——这正是「切了文章预览不更新」的成因。
   */
  markdownViewOf(leaf: any) {
    const view = leaf?.view;
    if (!view) return null;
    if (view instanceof obsidian.MarkdownView) return view;
    const candidate = view;
    return typeof candidate.getViewType === "function" && candidate.getViewType() === "markdown" && candidate.file ? candidate : null;
  }
  onActiveLeafChange(leaf: any) {
    if (leaf && leaf.view === this) return;
    const view = this.markdownViewOf(leaf);
    const file = view?.file ?? this.app.workspace.getActiveFile();
    if (!file || file.extension !== "md") return;
    if (this.file?.path !== file.path) {
      this.file = file;
      this.setDocTitle(file.basename);
    }
    void this.renderPreview();
    this.syncScroll();
  }
  /**
   * 把预览的滚动绑到「当前这篇」的编辑器上。
   *
   * 参考项目在每次 active-leaf-change 时重建绑定；这里多记一个 `scrollSyncPath`，
   * 同一篇笔记反复触发事件时不重复挂监听（重复挂会让一次滚动同步两遍，看起来像抖动）。
   */
  syncScroll() {
    const path = this.file?.path ?? "";
    const preview = this.previewEl;
    if (this.scrollSyncPath === path && this.scrollSync && this.scrollSyncEl === preview) return;
    this.scrollSync?.destroy();
    this.scrollSync = null;
    this.scrollSyncPath = null;
    this.scrollSyncEl = null;
    if (!path || !preview) return;
    const view = this.findMarkdownView(path);
    const scroller = view?.contentEl.querySelector(".cm-scroller");
    if (!scroller) return;
    this.scrollSync = registerScrollSync(scroller, preview);
    this.scrollSyncPath = path;
    this.scrollSyncEl = preview;
  }
  /** MathJax 只加载一次；失败也不阻塞正文渲染（公式退化成问号而已） */
  mathJaxReady: any = null;
  ensureMathJax() {
    if (!this.mathJaxReady) {
      this.mathJaxReady = (0, obsidian.loadMathJax)().catch((err: any) => {
        console.warn("[color-format] MathJax \u52A0\u8F7D\u5931\u8D25\uFF0C\u516C\u5F0F\u5C06\u65E0\u6CD5\u6392\u7248", err);
        this.mathJaxReady = null;
      });
    }
    return this.mathJaxReady;
  }
  /**
   * 按编辑器当前位置把预览推到同一比例处（单向、主动推一次）。
   *
   * 与 `registerScrollSync` 的分工：那个管「用户滚动时互相跟随」，
   * 这个管「内容刚换过、高度变了之后两边别错位」。
   * 找不到编辑器（这篇没开着）就什么都不做。
   */
  alignPreviewToEditor() {
    const preview = this.previewEl;
    const path = this.file?.path ?? "";
    if (!preview || !path) return;
    const view = this.findMarkdownView(path);
    const scroller = view?.contentEl.querySelector(".cm-scroller");
    if (!scroller) return;
    const target = mapScrollTop(scroller.scrollTop, scroller, preview);
    if (Math.abs(target - preview.scrollTop) > 1) preview.scrollTop = target;
  }
  renderHeader(root: any) {
    const bar = root.createDiv({ cls: "cf-preview-header" });
    const top = bar.createDiv({ cls: "cf-preview-header-top" });
    const title = top.createDiv({ cls: "cf-toolbar-title" });
    const pluginLine = title.createDiv({ cls: "cf-toolbar-plugin-line" });
    pluginLine.createSpan({ cls: "cf-toolbar-plugin-name", text: "\u6DF1\u5EA6\u7F8E\u5316\u5C0F\u52A9\u624B" });
    this.docTitleEl = title.createDiv({ cls: "cf-toolbar-doc-name", text: "\u672A\u9009\u62E9\u6587\u6863" });
    const bottom = bar.createDiv({ cls: "cf-preview-header-bottom" });
    const segment = bottom.createDiv({ cls: "cf-preview-mode-segment" });
    const modeBtn = segment.createEl("button", {
      cls: "cf-mode-btn active",
      attr: { type: "button", "aria-label": "\u9605\u8BFB\u914D\u8272\u9884\u89C8" }
    });
    (0, obsidian.setIcon)(modeBtn, "align-left");
    const actions = bottom.createDiv({ cls: "cf-toolbar-actions" });
    const iconBtn = (icon: any, label: any, onClick: any) => {
      const btn = actions.createDiv({ cls: "cf-icon-btn", attr: { "aria-label": label } });
      (0, obsidian.setIcon)(btn, icon);
      btn.addEventListener("click", onClick);
      return btn;
    };
    this.settingsBtn = iconBtn("sliders-horizontal", "\u516C\u4F17\u53F7\u6392\u7248\u6837\u5F0F\u8BBE\u7F6E", () => {
      this.settingsOpen = !this.settingsOpen;
      this.syncSettingsVisibility();
    });
    iconBtn("copy", "\u4FDD\u5B58", () => void this.save());
    this.exportBtn = iconBtn("send", "\u4EE5\u56FE\u7247\u5BFC\u51FA", () => {
    });
    this.exportBtn.addClass("is-hidden");
  }
  /**
   * 悬浮设置层：照 apple-settings-overlay。
   *
   * 它不从下往上顶出一块面板，而是从顶栏底下「滑下来」盖住预览上半截
   * （毛玻璃 + 底部圆角 + 上移 20px 的淡入），预览本身不重排。
   */
  /**
   * 给右栏下最小宽度闸门（照参考项目的 pane-min-width）。
   *
   * 为什么必须下在侧栏而不是视图里：用户拖的是侧栏，只有把 min-width 盖在
   * 侧栏上，拖动才会被顶住；下在 view-content 上会被 Obsidian 写入的行内
   * width 盖掉，表现为「拖窄了内容被裁切」而不是「拖不动」。
   *
   * 400 这个数是量出来的：396px 时机身刚好放得下，380px 起出现横向滚动。
   * 窄窗口兜底见 styles.css 里 `calc(100vw - 360px)`，避免侧栏把正文挤没。
   */
  lockPaneMinWidth(root: any) {
    const pane = root.closest(".workspace-split.mod-sidedock");
    if (!pane) return;
    pane.classList.add("cf-pane-min-width");
    pane.style.setProperty("--cf-pane-min-width", "400px");
    this.lockedPane = pane;
  }
  unlockPaneMinWidth() {
    if (!this.lockedPane) return;
    this.lockedPane.classList.remove("cf-pane-min-width");
    this.lockedPane.style.removeProperty("--cf-pane-min-width");
    this.lockedPane = null;
  }
  buildSettingsOverlay(root: any) {
    const overlay = root.createDiv({ cls: "cf-settings-overlay" });
    const area = overlay.createDiv({ cls: "cf-settings-area" });
    area.createDiv({ cls: "cf-settings-article-wrapper" });
    this.syncHeaderHeight(root);
    return overlay;
  }
  /** 把顶栏真实高度写进 --cf-header-height（参考项目 --apple-header-height 同款做法） */
  syncHeaderHeight(root: any = this.contentEl) {
    const headerEl = root.querySelector(".cf-preview-header");
    if (!headerEl) return;
    const h = headerEl.offsetHeight || 0;
    if (h > 0) root.style.setProperty("--cf-header-height", `${h}px`);
  }
  syncSettingsVisibility() {
    this.settingsEl?.toggleClass("is-visible", this.settingsOpen);
    this.settingsBtn?.toggleClass("active", this.settingsOpen);
  }
  /**
   * 手机框：照 phone-frame.js + styles.css 的 .apple-phone-frame 那一套。
   *
   * 为什么要有：右栏里的底色、正文色、引号/标点色，最终都是在微信里被人看到的。
   * 铺满整栏的预览看不出「一行到底能放多少字」，也看不出手机端的留白，
   * 配色对不对会判断错——这正是参考项目坚持留手机壳的原因。
   */
  mountPhoneFrame(root: any) {
    const usePhone = !obsidian.Platform.isMobile;
    const wrapper = root.createDiv({
      cls: `cf-preview-wrapper ${usePhone ? "mode-phone" : "mode-classic"}`
    });
    wrapper.addEventListener("click", () => {
      if (!this.settingsOpen) return;
      this.settingsOpen = false;
      this.syncSettingsVisibility();
    });
    if (!usePhone) {
      return { content: wrapper.createDiv({ cls: "cf-converter-preview markdown-rendered" }) };
    }
    const frame = wrapper.createDiv({ cls: "cf-phone-frame" });
    const status = frame.createDiv({ cls: "cf-phone-status-bar" });
    this.clockEl = status.createSpan({ cls: "cf-status-time", text: clockText() });
    status.createDiv({ cls: "cf-status-island" });
    const icons = status.createDiv({ cls: "cf-status-icons" });
    const signal = icons.createDiv({ cls: "cf-status-signal" });
    for (let i = 0; i < 4; i += 1) signal.createSpan({});
    (0, obsidian.setIcon)(icons.createDiv({ cls: "cf-status-wifi" }), "wifi");
    icons.createDiv({ cls: "cf-status-battery" }).createDiv({ cls: "cf-status-battery-level" });
    const nav = frame.createDiv({ cls: "cf-phone-header" });
    this.navTitleEl = nav.createDiv({ cls: "title", text: "\u672A\u9009\u62E9\u6587\u6863" });
    const capsule = nav.createDiv({ cls: "cf-phone-capsule" });
    capsule.createSpan({ cls: "dots", text: "\xB7\xB7\xB7" });
    capsule.createDiv({ cls: "divider" });
    capsule.createDiv({ cls: "circle" });
    const content = frame.createDiv({ cls: "cf-converter-preview markdown-rendered" });
    frame.createDiv({ cls: "cf-home-indicator" });
    return { content };
  }
  /** 文档名同时进顶栏第一行和手机导航栏 */
  setDocTitle(name: any) {
    if (this.docTitleEl) {
      this.docTitleEl.setText(name);
      this.docTitleEl.toggleClass("is-empty", name === "\u672A\u9009\u62E9\u6587\u6863");
    }
    if (this.navTitleEl) this.navTitleEl.setText(name);
    this.syncHeaderHeight();
  }
  // ---------------- 预览 ----------------
  /**
   * 生成「回写后的 Markdown」。
   *
   * 源文本优先取**当前编辑器缓冲区**而不是磁盘：用户可能还没保存，
   * 预览却去读旧文件，看到的就会是上一次的内容。
   */
  async buildMarkdown() {
    const file = this.file ?? this.app.workspace.getActiveFile();
    if (!file || file.extension !== "md") return null;
    this.file = file;
    this.setDocTitle(file.basename);
    const source = await this.readSource(file);
    if (this.file?.path !== file.path) return null;
    this.lastSourceText = source;
    this.refreshLevelUi();
    const state = this.plugin.paletteState;
    const palette = resolveEffectivePalette(state[this.theme], state.switches);
    const out = applyPaletteToMarkdown(source, palette, {
      background: true,
      // 2026-12-09：此前这里没传 headingStyle，所以分节标题的 4 个按钮
      // 只改了状态和按钮高亮，预览里的标题纹丝不动——用户报的就是这条。
      headingStyle: state.headingStyle ?? "digit"
    });
    return out.changed ? out.markdown : null;
  }
  /**
   * 取源文本：这篇正开着就用编辑器缓冲区（用户可能还没存盘），否则读磁盘。
   *
   * 不用 `getActiveViewOfType(MarkdownView)`：它只认「当前焦点」那一篇，
   * 而右栏获得焦点后返回 null，预览就会退化成读旧文件。
   */
  async readSource(file: any) {
    const view = this.findEditorView(file);
    if (view) return view.editor.getValue();
    try {
      return await this.app.vault.read(file);
    } catch {
      return "";
    }
  }
  /** 找到开着这篇笔记的 Markdown 视图（没开着返回 null） */
  findMarkdownView(path: any) {
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      const view = this.markdownViewOf(leaf);
      if (view?.file?.path === path) return view;
    }
    return null;
  }
  findEditorView(file: any) {
    const view = this.findMarkdownView(file.path);
    return view?.editor ? { editor: view.editor } : null;
  }
  scheduleRender() {
    if (this.renderTimer !== null) window.clearTimeout(this.renderTimer);
    this.renderTimer = window.setTimeout(() => {
      this.renderTimer = null;
      void this.renderPreview();
    }, RENDER_DEBOUNCE_MS);
  }
  async renderPreview() {
    const el = this.previewEl;
    if (!el) return;
    const seq = ++this.renderSeq;
    const markdown = await this.buildMarkdown();
    if (seq !== this.renderSeq || !this.previewEl) return;
    const target = this.previewEl;
    target.empty();
    const palette = resolveEffectivePalette(
      this.plugin.paletteState[this.theme],
      this.plugin.paletteState.switches
    );
    if (markdown === null) {
      target.createDiv({
        cls: "cf-preview-empty",
        text: "\u5F53\u524D\u6CA1\u6709\u53EF\u9884\u89C8\u7684\u7B14\u8BB0\u3002\u5148\u6253\u5F00\u4E00\u7BC7 Markdown \u7B14\u8BB0\uFF0C\u6216\u5728\u6B63\u6587\u53F3\u952E\u9009\u300C\u4E00\u952E\u7F8E\u5316\u300D\u3002"
      });
      target.style.background = "var(--background-primary)";
      return;
    }
    target.style.background = "var(--background-primary)";
    await this.ensureMathJax();
    await obsidian.MarkdownRenderer.render(this.app, markdown, target, this.file?.path ?? "", this);
    this.lastSourceFile = this.file;
    this.syncScroll();
    this.alignPreviewToEditor();
  }
  // ---------------- 设置面板 ----------------
  renderSettings() {
    const el = this.settingsEl;
    if (!el) return;
    el.empty();
    this.section(el, "\u914D\u8272\u65B9\u6848", (box: any) => {
      const grid = box.createDiv({ cls: "cf-scheme-grid" });
      this.schemeButton(grid, builtinId(this.theme), "\u9ED8\u8BA4", DEFAULT_PALETTE[this.theme as "light" | "dark"]);
      for (const preset of colorTxtPresetsOf(this.theme)) {
        this.schemeButton(grid, preset.id, preset.name, preset.palette);
      }
    });
    this.section(el, "\u8272\u5F69\u4EE4\u724C", (box: any) => {
      for (const meta of PALETTE_META) {
        this.paletteRow(box, meta.key, meta.name);
      }
    });
    this.section(el, "\u6807\u9898\u7B49\u7EA7", (box: any) => {
      const row = box.createDiv({ cls: "cf-level-row" });
      const head = row.createDiv({ cls: "cf-palette-row__head" });
      head.createSpan({ cls: "cf-palette-row__name", text: "\u6807\u9898\u7B49\u7EA7" });
      this.levelBadge = head.createSpan({ cls: "cf-level-badge", text: "\u2014" });
      setTopTooltip(this.levelBadge, "正文当前最高标题等级（只读，不可点击）");
      const levelEnabled = this.plugin.paletteState.headingLevel?.enabled !== false;
      this.levelToggle = head.createEl("button", {
        cls: `cf-palette-row__toggle${levelEnabled ? " is-on" : ""}`,
        attr: {
          role: "switch",
          "aria-checked": levelEnabled ? "true" : "false"
        }
      });
      setTopTooltip(this.levelToggle, levelEnabled ? "点击关闭标题等级功能" : "点击开启标题等级功能");
      this.levelToggle.addEventListener("click", () => {
        const state = this.plugin.paletteState;
        const cur = state.headingLevel?.enabled !== false;
        state.headingLevel = { enabled: !cur };
        this.persist();
        this.renderSettings();
      });
      const grid = box.createDiv({ cls: "cf-heading-grid cf-level-grid" });
      const make = (label: any, title: any, op: any) => {
        const btn = grid.createEl("button", {
          cls: "cf-heading-btn",
          text: label,
          attr: { "data-level-op": op.kind === "shift" ? op.delta === -1 ? "up" : "down" : "reset" }
        });
        setTopTooltip(btn, title);
        btn.addEventListener("click", () => {
          void this.applyLevelOp(op);
        });
        return btn;
      };
      this.levelBtnPromote = make("\u91CD\u7F6E", "\u6807\u9898\u7B49\u7EA7\u56DE\u5230\u4ECE h1 \u5F00\u59CB\uFF08\u5176\u4F59\u5C42\u7EA7\u8DDF\u7740\u8D70\uFF09", { kind: "reset" });
      this.levelBtnUp = make("\u589E\u5927\u6807\u9898\u53F7", "\u5168\u7BC7\u6807\u9898\u5404\u5347\u4E00\u7EA7\uFF08h3\u2192h2\uFF09", { kind: "shift", delta: -1 });
      this.levelBtnDown = make("\u51CF\u5C0F\u6807\u9898\u53F7", "\u5168\u7BC7\u6807\u9898\u5404\u964D\u4E00\u7EA7\uFF08h1\u2192h2\uFF09", { kind: "shift", delta: 1 });
      this.refreshLevelUi();
    });
    this.section(el, "\u5206\u8282\u6807\u9898", (box: any) => {
      const grid = box.createDiv({ cls: "cf-heading-grid" });
      for (const opt of HEADING_NUMBERING) {
        const btn = grid.createEl("button", {
          cls: `cf-heading-btn${this.headingStyle === opt.value ? " is-active" : ""}`,
          text: opt.label
        });
        setTopTooltip(btn, opt.title);
        btn.addEventListener("click", () => {
          this.headingStyle = opt.value;
          this.plugin.paletteState.headingStyle = opt.value;
          this.persist();
          this.renderSettings();
          this.scheduleRender();
        });
      }
    });
  }
  /**
   * 配色方案按钮：只显示方案名，选中态高亮。
   *
   * 2026-12-09 修正：原先按钮里还挂了一排三个小色点做配色预览，
   * 但右栏只有 300～400px、按钮是两列均分，那排圆点压在了方案名上面，
   * 用户看到的是「文字被几个小圆点挡住」。色点预览的收益远不如可读性，
   * 直接去掉——用户点下去就能在预览区看到真实效果，不需要按钮上再示意一次。
   */
  schemeButton(grid: any, id: any, name: any, palette: any) {
    const btn = grid.createEl("button", {
      cls: `cf-scheme-btn${this.plugin.paletteState.selectedId[this.theme] === id ? " is-active" : ""}`
    });
    setTopTooltip(btn, name);
    btn.createSpan({ cls: "cf-scheme-btn__name", text: name });
    btn.addEventListener("click", () => {
      const state = this.plugin.paletteState;
      state[this.theme] = { ...palette };
      state.selectedId[this.theme] = id;
      this.persist();
      this.renderSettings();
      this.scheduleRender();
    });
  }
  /**
   * 一个色位占**两行**（2026-12-10 方案 A 由三行改两行）：
   *
   *   第 1 行 `__head`     —— 名称 + 开关（开关紧跟在名称右边）
   *   第 2 行 `__swatches` —— 6 个六色色点（红橙黄绿蓝紫）
   *
   * 原来还有第 3 行 `__custom`（自定义胶囊 + 原生取色器），方案 A 一并删掉：
   * 纯 Markdown 的 `==…==` 只认六个颜色，放一个「自定义」取色器进去，
   * 用户选到的色值写不进文件，等于骗人。
   *
   * 为什么要两段分开：早先这两段塞在同一个 flex 行里，靠 CSS 想让它们
   * 「看起来分两行」，但 DOM 上没有独立段，结果永远挤成一行。
   * 结构决定布局——先做成真正的兄弟节点，CSS 才有东西可排。
   *
   * 2026-12-10 第二次收口：章节标题也补了开关，5 个色位一律带开关，
   * 不再区分「必选位 / 可选位」——见 `resolveEffectivePalette`。
   */
  paletteRow(box: any, key: any, name: any) {
    const state = this.plugin.paletteState;
    const row = box.createDiv({ cls: "cf-palette-row" });
    const head = row.createDiv({ cls: "cf-palette-row__head" });
    head.createSpan({ cls: "cf-palette-row__name", text: name });
    {
      const tg = head.createEl("button", {
        cls: `cf-palette-row__toggle${state.switches[key] !== false ? " is-on" : ""}`,
        attr: { role: "switch" }
      });
      setTopTooltip(tg, state.switches[key] !== false ? "点击关闭该色位" : "点击开启该色位");
      tg.addEventListener("click", () => {
        const sw = state.switches;
        if (sw[key] === false) delete sw[key];
        else sw[key] = false;
        this.persist();
        this.renderSettings();
        this.scheduleRender();
      });
      tg.setAttribute("aria-checked", state.switches[key] !== false ? "true" : "false");
    }
    const swatches = row.createDiv({ cls: "cf-palette-row__swatches" });
    for (const hc of MD_HIGHLIGHT_COLORS) {
      const on = state[this.theme][key].toLowerCase() === hc.fallback.toLowerCase();
      const dot = swatches.createEl("button", {
        cls: `cf-swatch${on ? " is-active" : ""}`,
        attr: {
          // emoji 同时写进 data 属性：测试与无障碍都能拿到「这一颗是哪个颜色」
          "data-color-id": hc.id
        }
      });
      setTopTooltip(dot, hc.name);
      dot.style.setProperty("--cf-swatch-color", hc.fallback);
      dot.addEventListener("click", () => this.setPaletteColor(key, hc.fallback));
    }
  }
  /** 写一个色位并视为「离开原方案」 */
  setPaletteColor(key: any, color: any) {
    const state = this.plugin.paletteState;
    if (state[this.theme][key] === color) return;
    state[this.theme][key] = color;
    state.selectedId[this.theme] = null;
    this.persist();
    this.renderSettings();
    this.scheduleRender();
  }
  /**
   * 刷新只读徽标与三个按钮的灰化态。
   *
   * 判据全部由 `lastSourceText` 现算，不存偏移量（R3）：文件里改一个 `#`
   * 徽标就该跟着变，缓存值迟早和文件对不上。
   */
  refreshLevelUi() {
    const md = this.lastSourceText;
    const range2 = md === null ? null : headingLevelRange(md);
    const disabled = this.plugin.paletteState.headingLevel?.enabled === false;
    if (this.levelBadge) {
      this.levelBadge.setText(disabled ? "\u2014" : range2 ? `h${range2.min}` : "\u2014");
      setTopTooltip(this.levelBadge, disabled ? "标题等级功能已关闭（只读）" : "正文当前最高标题等级（只读，不可点击）");
    }
    if (this.levelToggle) {
      if (disabled) this.levelToggle.classList.remove("is-on");
      else this.levelToggle.classList.add("is-on");
      this.levelToggle.setAttribute("aria-checked", disabled ? "false" : "true");
      setTopTooltip(this.levelToggle, disabled ? "点击开启标题等级功能" : "点击关闭标题等级功能");
    }
    if (disabled) {
      for (const btn of [this.levelBtnPromote, this.levelBtnUp, this.levelBtnDown]) {
        if (!btn) continue;
        btn.disabled = true;
        setTopTooltip(btn, "\u6807\u9898\u7B49\u7EA7\u5DF2\u5728\u914D\u7F6E\u91CC\u5173\u95ED");
      }
      return;
    }
    if (this.levelBtnPromote) {
      setTopTooltip(this.levelBtnPromote, "\u6807\u9898\u7B49\u7EA7\u56DE\u5230\u4ECE h1 \u5F00\u59CB\uFF08\u5176\u4F59\u5C42\u7EA7\u8DDF\u7740\u8D70\uFF09");
    }
    if (this.levelBtnUp) {
      this.levelBtnUp.disabled = range2 === null || range2.min <= 1;
      setTopTooltip(
        this.levelBtnUp,
        range2 === null ? "\u6B63\u6587\u8FD8\u6CA1\u6709\u6807\u9898" : range2.min <= 1 ? "\u5DF2\u6709 h1\uFF0C\u65E0\u6CD5\u518D\u589E\u5927" : "\u5168\u7BC7\u6807\u9898\u5404\u5347\u4E00\u7EA7\uFF08h3\u2192h2\uFF09"
      );
    }
    if (this.levelBtnDown) {
      this.levelBtnDown.disabled = range2 === null || range2.max >= 6;
      setTopTooltip(
        this.levelBtnDown,
        range2 === null ? "\u6B63\u6587\u8FD8\u6CA1\u6709\u6807\u9898" : range2.max >= 6 ? "\u5DF2\u6709 h6\uFF0C\u65E0\u6CD5\u518D\u51CF\u5C0F" : "\u5168\u7BC7\u6807\u9898\u5404\u964D\u4E00\u7EA7\uFF08h1\u2192h2\uFF09"
      );
    }
  }
  /**
   * 执行一次标题等级操作。
   *
   * ---------------- 2026-12-11 重构（用户 m10886 第 1、2、4 项） ----------------
   *
   * 旧实现借用 `applyPaletteToMarkdown()`（上色管线）来定级，两个后果都成了报障：
   *   1. 上色管线给**每一行**追加行标记 `<!--cf-->`，于是「点一下按钮，正文每行
   *      结尾多出 `<!--cf-->`」；
   *   2. 它还会按右栏保存的配色给整篇重新包 `==高亮==`，等于「点按钮顺手改了样式」。
   *
   * 现在只做一件事：改行首 `#` 的个数。走 `shiftHeadingLevels` / `resetHeadingLevels`
   * 两个纯函数，产出的整篇文本与原文的差异只在标题行的 `#` 段——不碰样式、不写标记、
   * 不重排正文。写回仍然走 `writeMarkdown`（`editor.transaction`，一步撤销）。
   */
  async applyLevelOp(op: any) {
    const file = this.file ?? this.app.workspace.getActiveFile();
    if (!file || file.extension !== "md") {
      new obsidian.Notice("\u6CA1\u6709\u53EF\u4F5C\u7528\u7684\u7B14\u8BB0");
      return;
    }
    if (this.plugin.paletteState.headingLevel?.enabled === false) {
      new obsidian.Notice("\u6807\u9898\u7B49\u7EA7\u5DF2\u5728\u914D\u7F6E\u91CC\u5173\u95ED");
      return;
    }
    if (this.levelBusy) return;
    this.levelBusy = true;
    try {
      const evaluate = (src: any) => {
        if (op.kind === "shift") {
          const out = shiftHeadingLevels(src, op.delta);
          if (out.blocked) {
            return { ok: false, notice: "有标题已到 h1 或 h6，这次调整会越界，已取消（不做半截改动）" };
          }
          if (!out.changed) return { ok: false, notice: "没有可调整的标题" };
          return {
            ok: true,
            next: out.markdown,
            message: `已调整 ${out.count} 条标题，Ctrl+Z 可撤销`
          };
        }
        const out = resetHeadingLevels(src);
        if (out.blocked) {
          return { ok: false, notice: "重置后会超出 h6，已取消（不做半截改动）" };
        }
        if (out.from === null) return { ok: false, notice: "正文里还没有标题，无从重置" };
        if (!out.changed) {
          return { ok: false, notice: "标题等级本来就从 h1 开始，未改动" };
        }
        return {
          ok: true,
          next: out.markdown,
          message: out.from === 1
            ? `标题跳级已排顺（共 ${out.count} 条），Ctrl+Z 可撤销`
            : `标题已从 h1 重新起级（原为 h${out.from}，共 ${out.count} 条），Ctrl+Z 可撤销`
        };
      };
      const source = await this.readSource(file);
      const first = evaluate(source);
      if (!first.ok) {
        new obsidian.Notice(first.notice!);
        return;
      }
      let message = first.message!;
      let writtenNext = first.next!;
      try {
        // C5 / P2-3：无编辑器分支在 vault.process 回调内基于最新 data 重新计算本次标题操作，
        // 避免覆盖读取之后外部（Sync / 其他插件）对文件的修改。
        const result = await this.writeMarkdown(file, first.next, (data: any) => {
          const recalculated = evaluate(data);
          if (!recalculated.ok) return { applied: false, notice: recalculated.notice };
          return { applied: true, markdown: recalculated.next, message: recalculated.message };
        });
        if (result && result.applied === false) {
          new obsidian.Notice(result.notice || "文件已变化，请重试", 6e3);
          return;
        }
        if (result && result.applied === true) {
          if (result.message) message = result.message;
          if (typeof result.markdown === "string") writtenNext = result.markdown;
        }
      } catch (err: any) {
        console.error("[color-format] 标题等级写回失败", err);
        let channel = "vault";
        try {
          if (this.findEditorView(file)) channel = "editor";
        } catch {
        }
        diag("palette: 标题等级写回失败", {
          op: op?.kind ?? "unknown",
          channel,
          path: file.path,
          error: errText(err)
        });
        new obsidian.Notice("写入失败，原文未改");
        return;
      }
      let channel = "vault";
      try {
        if (this.findEditorView(file)) channel = "editor";
      } catch {
      }
      diag("palette: 标题等级写回完成", { op: op?.kind ?? "unknown", channel, message });
      new obsidian.Notice(message);
      await this.renderPreview();
      this.lastSourceText = writtenNext;
      this.renderSettings();
    } finally {
      this.levelBusy = false;
    }
  }
  /**
   * 写回正文：编辑器开着就走 `editor.transaction`（一步撤销），否则 `vault.process`。
   *
   * 为什么不用 `setValue`：它清空整个缓冲区、且**不进撤销栈**，
   * 用户改错只能去文件恢复里找。`process` 在「读到最新 → 写回」之间是原子的。
   */
  async writeMarkdown(file: any, markdown: any, recompute: any = null) {
    const view = this.findEditorView(file);
    if (view) {
      // D-04/M11：先确认磁盘文件可写，再改编辑器缓冲区，避免只读文件被事务改掉标题后才在保存阶段失败。
      editorWritePreflight(this.app, file);
      const { editor } = view;
      const before = typeof editor.getValue === "function" ? editor.getValue() : "";
      const selections = typeof editor.listSelections === "function" ? editor.listSelections() : [];
      const mappedOffsets: any[] = [];
      if (before && selections.length > 0 && typeof editor.getCursor === "function" && typeof editor.posToOffset === "function" && typeof editor.offsetToPos === "function") {
        // D-07：整篇替换后保留原多选/区间选区。用新旧文本的公共前后缀做偏移映射：
        // 前缀/后缀内的位置不动，中段按比例映射；映射后夹在新文本范围内。
        let prefix = 0;
        const maxPrefix = Math.min(before.length, markdown.length);
        while (prefix < maxPrefix && before[prefix] === markdown[prefix]) prefix += 1;
        let suffix = 0;
        const maxSuffix = Math.min(before.length - prefix, markdown.length - prefix);
        while (suffix < maxSuffix && before[before.length - 1 - suffix] === markdown[markdown.length - 1 - suffix]) suffix += 1;
        const mapOffset = (offset: any) => {
          const oldLen = before.length;
          const newLen = markdown.length;
          if (offset <= prefix) return offset;
          if (offset >= oldLen - suffix) return newLen - (oldLen - offset);
          const oldMid = oldLen - suffix - prefix;
          const newMid = newLen - suffix - prefix;
          if (oldMid <= 0) return prefix;
          const mapped = prefix + Math.round((offset - prefix) / oldMid * newMid);
          return Math.max(prefix, Math.min(newLen - suffix, mapped));
        };
        for (const sel of selections) {
          mappedOffsets.push({
            anchor: mapOffset(editor.posToOffset(sel.anchor)),
            head: mapOffset(editor.posToOffset(sel.head))
          });
        }
      }
      const last = editor.lastLine();
      const cursor = editor.getCursor();
      editor.transaction({
        changes: [
          {
            from: { line: 0, ch: 0 },
            to: { line: last, ch: editor.getLine(last).length },
            text: markdown
          }
        ]
      });
      if (mappedOffsets.length > 0 && typeof editor.setSelections === "function") {
        // 偏移转行列必须在新文本已写入编辑器之后做，否则 offsetToPos 仍按旧文档计算。
        editor.setSelections(mappedOffsets.map((r: any) => ({
          anchor: editor.offsetToPos(r.anchor),
          head: editor.offsetToPos(r.head)
        })));
        return { applied: true, markdown };
      }
      const line = Math.min(cursor.line, editor.lastLine());
      editor.setCursor({ line, ch: Math.min(cursor.ch, editor.getLine(line).length) });
      return { applied: true, markdown };
    }
    let outcome: any = null;
    await this.app.vault.process(file, (data: any) => {
      if (typeof recompute === "function") {
        const recalculated = recompute(data);
        outcome = recalculated;
        if (recalculated && recalculated.applied === false) return data;
        if (recalculated && typeof recalculated.markdown === "string") return recalculated.markdown;
        return data;
      }
      return markdown;
    });
    if (outcome) return outcome;
    return { applied: true, markdown };
  }
  /**
   * 小节：照参考项目 createSection —— `<label class="apple-setting-label">`
   * 后面接 `<div class="apple-setting-content">`。标签用 label 元素而不是 div，
   * 是为了和参考项目的 DOM 一致（无障碍上也更正确：它确实是一个分组的名字）。
   */
  section(parent: any, label: any, build: any) {
    const wrap = parent.createDiv({ cls: "cf-setting-section" });
    wrap.createEl("label", { cls: "cf-setting-label", text: label });
    const box = wrap.createDiv({ cls: "cf-setting-content" });
    build(box);
  }
  colorRow(box: any, key: any, name: any, desc: any) {
    const state = this.plugin.paletteState;
    new obsidian.Setting(box).setName(name).setDesc(desc).addColorPicker((cp: any) => {
      cp.setValue(state[this.theme][key]);
      cp.onChange((v: any) => {
        if (state[this.theme][key] === v) return;
        state[this.theme][key] = v;
        state.selectedId[this.theme] = null;
        this.persist();
        this.scheduleRender();
      });
    }).addExtraButton((b: any) => {
      b.setIcon("rotate-ccw").setTooltip("\u6062\u590D\u9ED8\u8BA4").onClick(() => {
        state[this.theme][key] = DEFAULT_PALETTE[this.theme as "light" | "dark"][key];
        state.selectedId[this.theme] = null;
        this.persist();
        this.renderSettings();
        this.scheduleRender();
      });
    });
  }
  // ---------------- 保存 ----------------
  persist() {
    void this.plugin.savePaletteState();
  }
  /**
   * 把配色写进当前笔记。
   *
   * 用 `vault.process` 而不是 `vault.modify`：前者在「读到最新内容 → 写回」
   * 之间是原子的，用户在预览期间于别处改了文件也不会被这次写入覆盖掉。
   *
   * 关于撤销：外部写入不进编辑器的撤销栈，所以提示语写的是
   * 「可在文件恢复里找回」而不是「Ctrl+Z」——写一个按不动的快捷键等于误导。
   */
  async save() {
    const file = this.file ?? this.app.workspace.getActiveFile();
    if (!file || file.extension !== "md") {
      new obsidian.Notice("\u6CA1\u6709\u53EF\u4FDD\u5B58\u7684\u7B14\u8BB0");
      return;
    }
    const state = this.plugin.paletteState;
    const palette = resolveEffectivePalette(state[this.theme], state.switches);
    const options = {
      background: true,
      crossLine: state.crossLine !== false,
      headingStyle: state.headingStyle ?? "digit"
    };
    let changed = false;
    let applied = false;
    let fromEditor = false;
    try {
      const view = this.findEditorView(file);
      if (view) {
        // B-02：编辑器开着时按缓冲区计算，走 writeMarkdown 的只读预检 + editor.transaction，
        // 不读磁盘旧内容、不 setValue 覆盖未保存改动，并可 Ctrl+Z 撤销。
        fromEditor = true;
        const source = typeof view.editor.getValue === "function" ? view.editor.getValue() : "";
        const out = applyPaletteToMarkdown(source, palette, options);
        changed = out.changed && out.markdown !== source;
        if (!changed) {
          new obsidian.Notice("\u6CA1\u6709\u53EF\u5199\u5165\u7684\u5185\u5BB9\uFF08\u6574\u7BC7\u90FD\u5728\u4EE3\u7801\u5757\u6216\u5DF2\u662F\u6700\u65B0\uFF09");
          return;
        }
        const res = await this.writeMarkdown(file, out.markdown);
        applied = res?.applied !== false;
      } else {
        const res = await this.writeMarkdown(file, "", (data: any) => {
          const out = applyPaletteToMarkdown(data, palette, options);
          changed = out.changed && out.markdown !== data;
          return changed ? { applied: true, markdown: out.markdown } : { applied: false };
        });
        applied = res?.applied !== false;
      }
    } catch (e: any) {
      diag("palette: \u914D\u8272\u4FDD\u5B58\u5931\u8D25", { error: errText(e) });
      new obsidian.Notice(`\u5199\u5165\u5931\u8D25\uFF0C\u539F\u6587\u672A\u6539\uFF1A${e instanceof Error ? e.message : String(e)}`, 1e4);
      return;
    }
    if (!applied || !changed) {
      new obsidian.Notice("\u6CA1\u6709\u53EF\u5199\u5165\u7684\u5185\u5BB9\uFF08\u6574\u7BC7\u90FD\u5728\u4EE3\u7801\u5757\u6216\u5DF2\u662F\u6700\u65B0\uFF09");
      return;
    }
    if (fromEditor) {
      new obsidian.Notice("\u5DF2\u5199\u5165\u914D\u8272\uFF0CCtrl+Z \u53EF\u64A4\u9500\uFF08\u4E5F\u53EF\u5728\u6587\u4EF6\u6062\u590D\u91CC\u627E\u56DE\u65E7\u7248\u672C\uFF09");
    } else {
      new obsidian.Notice("\u5DF2\u5199\u5165\u914D\u8272\uFF08\u53EF\u5728\u6587\u4EF6\u6062\u590D\u91CC\u627E\u56DE\u65E7\u7248\u672C\uFF09");
    }
    await this.renderPreview();
  }
};
function clockText() {
  const now = /* @__PURE__ */ new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

export { VIEW_TYPE_PREVIEW, HEADING_NUMBERING, RENDER_DEBOUNCE_MS, setTopTooltip, editorWritePreflight, PreviewView, clockText };
