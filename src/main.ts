/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { DEFAULT_SETTINGS, mergeSettings, toDiskShape } from "./settings/data";
import { DEFAULT_PALETTE_STATE, PaletteStore, toPaletteDiskShape } from "./palette/paletteStore";
import { diag, errText } from "./debug/diag";
import { highlightEditorExtension, highlightPostProcessor } from "./palette/highlightRender";
import { PreviewView, VIEW_TYPE_PREVIEW } from "./palette/previewView";
import { MAX_STAGE, availableCommands } from "./commands/index";
import { FormatSettingTab } from "./settings/tab";
import { StatusProgress } from "./ui/statusProgress";
import { readStoredKey, writeStoredKey } from "./settings/secretStore";
import { addToLedger, localMonth, sanitizeLedger } from "./pipeline/usageLedger";
import { appendBalanceRecord, fetchBalance, sanitizeBalanceHistory } from "./settings/balance";
import { REQUEST_TIMEOUT_MS, obsidianFetcher } from "./ai/obsidianFetcher";
import { preflightReport, prepare, selfCheck } from "./pipeline/controller";
import { ReportModal } from "./ui/reportModal";
import { checkApiKey, fetchModels } from "./settings/keyActions";
import { checkSelectionSpan, resolveCommitRange } from "./pipeline/gate";
import { hasWork, resolveFeatures } from "./pipeline/presets";
import { applyLocalPreset, isLocalOnlyPreset } from "./pipeline/localPresets";
import { annotateHeadingLines, headingEditsToChanges } from "./palette/readerPalette";
import { applyChanges, applyTextChanges, buildBlockChanges } from "./pipeline/writeback";
import { postProcess, preProcess } from "./pipeline/cleanup";
import { reflow } from "./struct/reflow";
import { chapterSpansOf, bandAt, describeUsage, NO_PRICE, segmentText } from "./pipeline/segment";
import { priceInBand, resolvePrice } from "./ai/cost";
import { chunkMaxChars, splitBlock } from "./pipeline/budget";
import { runPipeline } from "./pipeline/runner";
import { decideOutcome } from "./pipeline/outcome";
import { fingerprint } from "./ai/transport";
import { ReviewModal } from "./ui/reviewModal";
import { registerOrganizerFileMenu } from "./organizer/runtime";
import * as obsidian from "obsidian";

let PRESET_OF: Record<string, string> = {
  "format-selection": "selection",
  "format-document": "document",
  "format-punctuation": "punctuation",
  "format-symbols": "symbols",
  "format-lines": "lines",
  "format-blank-lines": "blankLines",
  "format-indent": "indent",
  "format-dialogue": "dialogue",
  "format-garble": "garble",
  "format-masked": "masked",
  "format-ads": "ads",
  "format-html": "html"
};
function presetOf(handler: Loose) {
  return PRESET_OF[handler] ?? null;
}
let ColorFormatPlugin = class extends obsidian.Plugin {
  settings: Loose = mergeSettings(DEFAULT_SETTINGS);
  /** 密钥库：API Key 加密存在独立文件里，不进 data.json */
  /** Key 检测是否已通过。只存内存，重启即失效——重启后本来也要重填 Key。 */
  keyVerified: Loose = false;
  settingTab: Loose = null;
  /**
   * H14 扩展：用量账本（日期 → 用量）与最近一次余额快照。
   *
   * 两者都单独存放在插件目录下的 `usage.json`，不进 data.json：
   * 它们是运行时数据（只增不减），混进设置会让设置文件越滚越大。
   */
  usageLedger: Loose = {};
  /** 上次成功查询的余额；null 表示从未成功过（不是「余额为 0」） */
  lastBalance: Loose = null;
  /** 余额历史记录（打开时 / 关闭时 / 手动刷新）；用于按余额差额估算用量，落盘在 usage.json */
  balanceHistory: Loose[] = [];
  /** 余额查询进行中的闸门：按钮与定时器可能同时触发，只放行一个 */
  balanceInFlight: Loose = false;
  /** 自动刷新定时器 id；null = 没开 */
  balanceTimer: Loose = null;
  /** B-25：启动余额查询 8 秒定时器；必须在 onunload 清理 */
  startupBalanceTimer: Loose = null;
  /** B-35：读盘/写盘串行队列，避免设置与配色互相用旧快照覆盖 */
  writeChain: Loose = Promise.resolve();
  paletteReady: Loose = false;
  /**
   * A 族配色状态（9 个色位 × 亮/暗 + 开关 + 命名方案）。
   *
   * 与 `settings` 分开持有：它由右栏视图改，不经设置页；
   * 但落盘仍在同一个 data.json，见 paletteStore。
   */
  paletteState: Loose = structuredClone(DEFAULT_PALETTE_STATE);
  paletteStore: Loose = null;
  async onload() {
    diag("plugin: onload \u5F00\u59CB", { version: this.manifest?.version ?? "dev" });
    try {
      await this.loadSettings();
      diag("plugin: \u8BBE\u7F6E\u52A0\u8F7D\u5B8C\u6210", {});
      await this.loadUsage();
    } catch (e: Loose) {
      diag("plugin: \u8BBE\u7F6E\u52A0\u8F7D\u5931\u8D25\uFF08\u7528\u9ED8\u8BA4\u503C\u7EE7\u7EED\uFF09", { error: errText(e) });
      this.settings = mergeSettings(DEFAULT_SETTINGS);
    }
    try {
      this.paletteStore = new PaletteStore(this);
      this.paletteState = await this.paletteStore.read();
      this.paletteReady = true;
      diag("palette: \u914D\u8272\u52A0\u8F7D\u5B8C\u6210", { presets: this.paletteState.presets.length });
    } catch (e: Loose) {
      diag("palette: \u914D\u8272\u52A0\u8F7D\u5931\u8D25\uFF08\u7528\u9ED8\u8BA4\u8272\u677F\u7EE7\u7EED\uFF09", { error: errText(e) });
    }
    try {
      this.registerMarkdownPostProcessor(highlightPostProcessor);
      this.registerEditorExtension(highlightEditorExtension);
      diag("palette: \u516D\u8272\u9AD8\u4EAE\u6E32\u67D3\u5DF2\u6CE8\u518C", {});
    } catch (e: Loose) {
      diag("palette: \u516D\u8272\u9AD8\u4EAE\u6E32\u67D3\u6CE8\u518C\u5931\u8D25\uFF08\u6587\u4EF6\u4ECD\u53EF\u8BFB\uFF09", { error: errText(e) });
    }
    try {
      this.registerView(VIEW_TYPE_PREVIEW, (leaf: Loose) => new PreviewView(leaf, this));
      const ribbon = this.addRibbonIcon("wand-sparkles", "\u6DF1\u5EA6\u7F8E\u5316\u5C0F\u52A9\u624B", () => void this.openPreview());
      ribbon.addClass("color-format-ribbon");
      diag("plugin: \u53F3\u680F\u9884\u89C8\u89C6\u56FE\u5DF2\u6CE8\u518C", {});
    } catch (e: Loose) {
      diag("plugin: \u53F3\u680F\u9884\u89C8\u6CE8\u518C\u5931\u8D25\uFF08\u7F8E\u5316\u4ECD\u53EF\u7528\uFF09", { error: errText(e) });
    }
    for (const cmd of availableCommands(MAX_STAGE)) {
      const preset = presetOf(cmd.handler);
      this.addCommand({
        id: cmd.id,
        name: cmd.name,
        icon: cmd.icon,
        // 美观类命令依赖选区，用 editorCallback 让 Obsidian 自己处理
        // 「当前没有打开编辑器」的情况；诊断类命令走普通 callback。
        editorCallback: preset ? () => void this.runFormat(preset) : void 0,
        callback: preset ? void 0 : () => this.dispatch(cmd.handler)
      });
    }
    this.settingTab = new FormatSettingTab(this.app, this);
    this.addSettingTab(this.settingTab);
    diag("plugin: \u8BBE\u7F6E\u9875\u5DF2\u6CE8\u518C", {});
    try {
      this.registerEvent(
        this.app.workspace.on("editor-menu", (menu: Loose, editor: Loose) => {
          menu.addItem(
            (item: Loose) => item.setTitle("\u4E00\u952E\u7F8E\u5316").setIcon("wand-sparkles").onClick(() => void this.runFormatFromMenu(editor))
          );
        })
      );
      diag("plugin: \u53F3\u952E\u83DC\u5355\u5DF2\u6CE8\u518C", {});
    } catch (e: Loose) {
      diag("plugin: \u53F3\u952E\u83DC\u5355\u6CE8\u518C\u5931\u8D25\uFF08\u8BBE\u7F6E\u9875\u4ECD\u53EF\u7528\uFF09", { error: errText(e) });
    }
    try {
      registerOrganizerFileMenu(this);
    } catch (e: Loose) {
      diag("plugin: 文档整理右键菜单注册失败", { error: errText(e) });
    }
    try {
      const el = this.addStatusBarItem();
      this.statusProgress = new StatusProgress({
        onStop: () => diag("statusbar: \u7528\u6237\u8BF7\u6C42\u505C\u6B62", {}),
        // B-34：与设置页/运行提示统一走 resolvePrice + 当前峰谷价。
        price: () => this.currentUsagePrice()
      });
      this.statusProgress.mount(el);
      this.register(() => this.statusProgress?.finish());
      diag("plugin: \u72B6\u6001\u680F\u8FDB\u5EA6\u5DF2\u6302\u8F7D", {});
      // 2026-12-20：自动定时刷新已从设置页移除（配置项删除）；只保留启动 / 关闭 / 手动三种查询。
      this.scheduleStartupBalance();
    } catch (e: Loose) {
      diag("plugin: \u72B6\u6001\u680F\u6302\u8F7D\u5931\u8D25\uFF08\u6392\u7248\u4ECD\u53EF\u7528\uFF09", { error: errText(e) });
    }
    try {
      // 关闭 Obsidian 前再查一次余额（尽力而为：Obsidian 用 Tasks 等待；超时 8 秒后放行退出）。
      // 官方 API：'quit' 事件在 Workspace 上（obsidian.d.ts: Workspace.on('quit', (tasks: Tasks) => any)）。
      const ws = (this.app as Loose)?.workspace;
      if (ws && typeof ws.on === "function") {
        this.registerEvent(ws.on("quit", (tasks: Loose) => this.handleAppQuit(tasks)));
      }
    } catch (e: Loose) {
      diag("plugin: 退出余额查询事件注册失败", { error: errText(e) });
    }
  }
  onunload() {
    if (this.balanceTimer !== null) {
      window.clearInterval(this.balanceTimer);
      this.balanceTimer = null;
    }
    if (this.startupBalanceTimer !== null) {
      window.clearTimeout(this.startupBalanceTimer);
      this.startupBalanceTimer = null;
    }
    // B-26：卸载时分离预览叶子，避免 View 继续持有已卸载插件实例。
    try {
      this.app?.workspace?.detachLeavesOfType?.(VIEW_TYPE_PREVIEW);
    } catch {
          /* 忽略非关键错误 */
        }
  }
  /** B-34：当前时段实际生效单价（手工覆盖优先，否则模型价格表 + 峰谷）。 */
  currentUsagePrice() {
    const price = resolvePrice({ model: this.settings.model.model, manual: this.settings.tokenPrice });
    if (price.source === "none") return NO_PRICE;
    return priceInBand(price, bandAt(new Date())) ?? NO_PRICE;
  }
  /** B-35：所有 data.json 写入走串行队列，避免设置/配色并发写互相覆盖。 */
  enqueueWrite(fn: Loose) {
    const run = () => Promise.resolve().then(fn);
    const p = this.writeChain.then(run, run);
    this.writeChain = p.catch(() => {});
    return p;
  }
  /** 配色状态落盘：只改 data.json 里的 readerPalette 一块，其余键原样保留 */
  async savePaletteState() {
    try {
      await this.enqueueWrite(() => this.paletteStore?.write(this.paletteState));
    } catch (e: Loose) {
      diag("palette: \u914D\u8272\u4FDD\u5B58\u5931\u8D25", { error: errText(e) });
    }
  }
  /**
   * 打开右栏预览视图。
   *
   * 已开就复用（不重复开叶子），并把当前笔记塞进去——用户从 ribbon 点开时
   * 期望看到的就是「我正在写的这一篇」。
   */
  async openPreview() {
    const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE_PREVIEW)[0];
    let leaf = existing;
    if (!leaf) {
      const created = this.app.workspace.getRightLeaf(false);
      if (!created) {
        new obsidian.Notice("\u65E0\u6CD5\u6253\u5F00\u53F3\u680F\uFF1A\u53F3\u4FA7\u6CA1\u6709\u53EF\u7528\u7684\u9762\u677F\u4F4D\u7F6E");
        return;
      }
      await created.setViewState({ type: VIEW_TYPE_PREVIEW, active: true });
      leaf = created;
    }
    await this.app.workspace.revealLeaf(leaf);
    const file = this.app.workspace.getActiveFile();
    const view = leaf.view;
    if (file && file.extension === "md" && view instanceof PreviewView) {
      await view.setFile(file);
    }
  }
  /**
   * 右键菜单的「一键美化」入口。
   *
   * 粒度判据：**有选区就处理选区，没有就处理整篇**。
   * 这与命令面板里的「美化选区」「排版整篇」两条命令是同一套语义，
   * 只是菜单里合成一个更符合直觉的入口。
   */
  async runFormatFromMenu(editor: Loose) {
    const from = editor.getCursor("from");
    const to = editor.getCursor("to");
    const hasSelection = from.line !== to.line || from.ch !== to.ch;
    diag("menu: \u4E00\u952E\u7F8E\u5316", { hasSelection });
    await this.runFormat(hasSelection ? "selection" : "document");
  }
  async loadSettings() {
    const raw = await this.loadData();
    // B-04：mergeSettings 会从 raw.model 删除 apiKey（兼容旧测试/旧数据清理），
    // 因此迁移判据必须在 mergeSettings 之前捕获，否则保存+提示分支永不执行。
    //
    // 2026-12-20 修复「每次重开都要重填 Key」：
    // toDiskShape 每次都会把 apiKey 写成空串并留下 `"apiKey": ""` 这个键；
    // 旧判据只看「键是否存在」，于是每次启动都误判为「发现旧版明文 Key」，
    // 接着 saveSettings → persistApiKey 把空串写进 secretStorage，反而擦掉已保存的 Key。
    // 只有「非空字符串」才是真的旧版明文 Key。
    const legacyPlainKey = typeof raw?.model?.apiKey === "string" ? raw.model.apiKey.trim() : "";
    const hadPlaintextKey = legacyPlainKey.length > 0;
    this.settings = mergeSettings(raw);
    if (hadPlaintextKey) {
      await this.saveSettings();
      new obsidian.Notice("\u5DF2\u4ECE data.json \u79FB\u9664\u660E\u6587\u4FDD\u5B58\u7684 API Key\uFF0C\u8BF7\u5728\u8BBE\u7F6E\u9875\u91CD\u65B0\u586B\u5199");
      diag("plugin: \u5DF2\u79FB\u9664\u65E7\u7248\u660E\u6587 apiKey", {});
    }
    this.hydrateApiKey();
  }
  /**
   * 把 secretStorage 里的 Key 灌回内存。
   *
   * 抽成独立方法：设置页「删除」后需要重新同步一次，
   * 两处各写一遍读取逻辑必然漂移。
   *
   * 2026-12-20：成功恢复时置 keyVerified = true —— 系统密钥库里保存的 Key 视为上次已验证过的
   * 已保存状态，重开 Obsidian 后输入框保持只读（符合 docs D7），无需重新填写或再点「检测」。
   */
  hydrateApiKey() {
    const store = this.app.secretStorage;
    const saved = readStoredKey(store);
    if (saved) {
      this.settings.model.apiKey = saved;
      this.keyVerified = true;
      diag("secret: \u5DF2\u4ECE secretStorage \u6062\u590D API Key", { len: saved.length });
    } else {
      this.keyVerified = false;
      diag("secret: secretStorage \u4E2D\u6CA1\u6709\u5DF2\u4FDD\u5B58\u7684 Key", { hasStore: Boolean(store) });
    }
  }
  /**
   * 保存设置。
   *
   * **API Key 绝不写进 data.json**：`toDiskShape()` 会把 apiKey 换成空串。
   * Key 本身存进 Obsidian 的 `secretStorage`（系统凭据库），
   * 因此既不进 data.json、也不会随库的云同步外泄。
   *
   * 为什么还要在这里写一次：设置页改 Key 走的就是 `saveSettings()`，
   * 借这一处同时落两处（配置 + 密钥），调用方不用记得「还要存 Key」。
   */
  async saveSettings() {
    return this.enqueueWrite(async () => {
      // B-35：设置与 readerPalette 合并为一次 saveData（原先 saveSettings + paletteStore 各写一次）。
      const shape: Loose = toDiskShape(this.settings);
      if (this.paletteReady) shape.readerPalette = toPaletteDiskShape(this.paletteState);
      await this.saveData(shape);
      this.persistApiKey();
    });
  }
  // ---------------- H14 扩展：账本与余额 ----------------
  /** 账本与余额快照的落盘文件（插件目录下） */
  usagePath() {
    const dir = this.manifest?.dir ?? this.manifest?.id ?? "color-format";
    return `${dir}/usage.json`;
  }
  /**
   * 读账本。
   *
   * 与设置分开存、失败即视为空：账本坏了顶多显示 0 花费，
   * 绝不能让它连累 onload —— 设置页打不开的代价比丢历史花费大得多。
   */
  async loadUsage() {
    try {
      const adapter = this.app.vault.adapter;
      const path = this.usagePath();
      if (!await adapter.exists(path)) return;
      const raw = await adapter.read(path);
      const parsed = JSON.parse(raw);
      this.usageLedger = sanitizeLedger(parsed?.ledger);
      const b = parsed?.balance;
      this.lastBalance = b && Array.isArray(b.infos) ? b : null;
      this.balanceHistory = sanitizeBalanceHistory(parsed?.history);
    } catch (e: Loose) {
      diag("usage: \u8D26\u672C\u8BFB\u53D6\u5931\u8D25\uFF0C\u6309\u7A7A\u8D26\u672C\u7EE7\u7EED", { err: errText(e) });
      this.usageLedger = {};
      this.lastBalance = null;
      this.balanceHistory = [];
    }
  }
  /** 写账本（失败只记日志：账本是辅助信息，不能挡住主流程） */
  async persistUsage() {
    try {
      await this.app.vault.adapter.write(
        this.usagePath(),
        JSON.stringify({ ledger: this.usageLedger, balance: this.lastBalance, history: this.balanceHistory }, null, 2)
      );
    } catch (e: Loose) {
      diag("usage: \u8D26\u672C\u5199\u5165\u5931\u8D25", { err: errText(e) });
    }
  }
  /** 消费一笔用量并落盘（管线结束时调用） */
  async recordUsage(usage: Loose) {
    const before = this.usageLedger;
    this.usageLedger = addToLedger(this.usageLedger, usage);
    if (this.usageLedger === before) return;
    diag("usage: \u8BB0\u8D26", { day: Object.keys(this.usageLedger).slice(-1)[0], ...usage });
    await this.persistUsage();
  }
  /**
   * 查询官方余额（设置页「刷新余额」按钮 + 自动刷新定时器）。
   *
   * 只在 DeepSeek 官方接口上可用；第三方网关没有这个端点，
   * 失败时保留上一次成功的快照，并明确告诉用户「这是旧数据」。
   *
   * 2026-12-02：改为「按钮 + 定时器」共用这一个入口。
   * 定时器走 retry=0（不重试）——自动刷新失败一次就下一次再来，
   * 在后台重试只会让用户在不知情的情况下多打几次接口。
   */
  async refreshBalance(opts: Loose = {}) {
    const manual = opts.manual !== false;
    const source = typeof opts.source === "string" && opts.source ? opts.source : manual ? "manual" : "auto";
    if (this.balanceInFlight) return { ok: false, message: "\u4F59\u989D\u6B63\u5728\u5237\u65B0\uFF0C\u8BF7\u7A0D\u5019" };
    this.balanceInFlight = true;
    try {
      const res = await fetchBalance({
        baseUrl: this.settings.model.baseUrl,
        apiKey: this.settings.model.apiKey,
        fetcher: obsidianFetcher
      });
      if (!res.ok || !res.snapshot) {
        const message = res.message ?? "\u4F59\u989D\u67E5\u8BE2\u5931\u8D25";
        diag("balance: \u67E5\u8BE2\u5931\u8D25", { manual, source, message });
        return { ok: false, message };
      }
      const snapshot = res.snapshot;
      this.lastBalance = snapshot;
      // 记录余额历史（打开时 / 关闭时 / 手动刷新）→ 供「用量记录」按差额估算用量
      try {
        this.balanceHistory = appendBalanceRecord(this.balanceHistory ?? [], snapshot, source);
      } catch {
          /* 忽略非关键错误 */
        }
      await this.persistUsage();
      diag("balance: \u5DF2\u66F4\u65B0", {
        manual,
        source,
        updatedAt: snapshot.updatedAt,
        infos: snapshot.infos.map((i: Loose) => `${i.currency} total=${i.total} granted=${i.granted} topped=${i.toppedUp}`)
      });
      return { ok: true, message: "\u4F59\u989D\u5DF2\u66F4\u65B0" };
    } finally {
      this.balanceInFlight = false;
    }
  }
  /**
   * 起停自动刷新定时器。
   *
   * 2026-12-20：设置页已删除「余额自动刷新间隔」控件，onload 不再调用本方法；
   * 方法保留仅为兼容既有调用与测试。只在显式调用时生效。
   */
  applyBalanceTimer() {
    if (this.balanceTimer !== null) {
      window.clearInterval(this.balanceTimer);
      this.balanceTimer = null;
    }
    const minutes = this.settings.balanceRefreshMinutes;
    if (!(minutes > 0)) return;
    this.balanceTimer = window.setInterval(() => {
      void this.refreshBalance({ manual: false, source: "auto" });
    }, minutes * 6e4);
  }
  /** 启动时查一次（设置项开启时）——延迟 8 秒，别和 Obsidian 自己的启动抢带宽 */
  scheduleStartupBalance() {
    if (this.startupBalanceTimer !== null) {
      window.clearTimeout(this.startupBalanceTimer);
      this.startupBalanceTimer = null;
    }
    if (!this.settings.balanceRefreshOnStart) return;
    if (!this.settings.model.apiKey.trim()) return;
    this.startupBalanceTimer = window.setTimeout(() => {
      this.startupBalanceTimer = null;
      void this.refreshBalance({ manual: false, source: "start" });
    }, 8e3);
  }
  /**
   * Obsidian 退出前（app 'quit' 事件，带 Tasks）：若开启「关闭时查一次余额」，把查询登记为退出任务，
   * 让 Obsidian 等它完成再退出。官方文档注明 quit 回调仅作 best-effort，不保证一定执行。
   */
  handleAppQuit(tasks: Loose) {
    try {
      if (!this.settings.balanceRefreshOnQuit) return;
      if (!String(this.settings.model?.apiKey ?? "").trim()) return;
      const run = () => this.refreshBalanceOnQuit(8e3);
      if (tasks && typeof tasks.add === "function") tasks.add(run);
      else void run();
    } catch (e: Loose) {
      diag("balance: quit \u5904\u7406\u5931\u8D25", { err: errText(e) });
    }
  }
  /** 退出时查询余额：最多等 timeoutMs 毫秒，超时放行退出（查询仍可能已在路上，但结果可能来不及落盘） */
  async refreshBalanceOnQuit(timeoutMs: Loose = 8e3) {
    let timer: Loose;
    try {
      await Promise.race([
        this.refreshBalance({ manual: false, source: "quit" }),
        new Promise<void>((resolve: Loose) => {
          timer = window.setTimeout(() => resolve(void 0), timeoutMs);
        })
      ]);
    } catch (e: Loose) {
      diag("balance: quit \u67E5\u8BE2\u5931\u8D25", { err: errText(e) });
    } finally {
      if (timer !== void 0) window.clearTimeout(timer);
    }
  }
  /** 本月键（设置页展示用，测试也读它） */
  currentMonth() {
    return localMonth();
  }
  /**
   * 把内存里的 Key 写进 secretStorage。
   *
   * 传空串表示清空（见 secretStore.writeStoredKey 的注释）。
   * 写失败不抛错——退化成「本次会话有效」，比让保存整条失败好。
   */
  persistApiKey() {
    const store = this.app.secretStorage;
    const key = this.settings.model.apiKey.trim();
    const ok = writeStoredKey(store, key);
    if (!ok && key) {
      if (obsidian.Platform.isMobileApp) {
        new obsidian.Notice("\u8FD9\u4E2A\u5E73\u53F0\u6CA1\u6709\u7CFB\u7EDF\u5BC6\u94A5\u5E93\uFF0CAPI Key \u53EA\u5728\u672C\u6B21\u8FD0\u884C\u6709\u6548\uFF0C\u91CD\u5F00 Obsidian \u540E\u9700\u8981\u91CD\u586B\u3002");
      }
      diag("secret: \u5199\u5165 secretStorage \u5931\u8D25\uFF08Key \u4EC5\u5728\u672C\u6B21\u4F1A\u8BDD\u6709\u6548\uFF09", {
        mobile: obsidian.Platform.isMobileApp
      });
    }
  }
  /**
   * 打开查找/替换对话框。
   *
   * 用 getActiveViewOfType 取编辑器而不是 activeLeaf.editor：
   * 后者在「焦点不在编辑器、而在侧栏」时会给到 null 或过期引用。
   */
  dispatch(handler: Loose) {
    switch (handler) {
      case "preflight":
        this.runPreflight();
        return;
      case "roundtrip":
        this.runRoundTrip();
        return;
      case "settings":
        this.openSettings("typeset");
        return;
      default: {
        const preset = presetOf(handler);
        if (preset) {
          void this.runFormat(preset);
          return;
        }
        new obsidian.Notice("\u8BE5\u529F\u80FD\u5C1A\u672A\u63A5\u7EBF\uFF08\u540E\u7EED\u9636\u6BB5\u9010\u6B65\u5F00\u653E\uFF09");
      }
    }
  }
  // ---------------- S0 诊断 ----------------
  runPreflight() {
    const view = this.app.workspace.getActiveViewOfType(obsidian.MarkdownView);
    if (!view) {
      new obsidian.Notice("\u8BF7\u5148\u6253\u5F00\u4E00\u7BC7 Markdown \u7B14\u8BB0");
      return;
    }
    const prepared = prepare(view.editor.getValue(), {
      maxTokens: this.settings.maxTokens,
      chapterTitles: this.settings.detectChapterTitles
    });
    new ReportModal(this.app, "\u7ED3\u6784\u9884\u68C0", preflightReport(prepared)).open();
  }
  runRoundTrip() {
    const view = this.app.workspace.getActiveViewOfType(obsidian.MarkdownView);
    if (!view) {
      new obsidian.Notice("\u8BF7\u5148\u6253\u5F00\u4E00\u7BC7 Markdown \u7B14\u8BB0");
      return;
    }
    const result = selfCheck(view.editor.getValue());
    new ReportModal(this.app, result.ok ? "\u5F80\u8FD4\u81EA\u68C0\u901A\u8FC7" : "\u5F80\u8FD4\u81EA\u68C0\u5931\u8D25", result.message).open();
  }
  // ---------------- S1 选区美化 ----------------
  running: Loose = false;
  /**
   * 状态栏进度（H13）。
   *
   * 2026-12-01 从 ProgressModal 改过来：Modal 点外部即关闭，
   * 关窗又触发 stop() 中止任务 —— 用户点一下正文就把自己的任务杀了，
   * 而且进度条随之消失，只留一句「上一次还没结束」的提示。
   * 状态栏常驻元素没有这个问题。
   */
  statusProgress: Loose = null;
  /**
   * 重入保护。
   * 两条管线同时跑不会写坏笔记（第二次会在指纹比对时自动放弃），
   * 但会双倍扣费、并留下两个常驻进度条，所以直接挡在入口。
   */
  /**
   * 取出可用的 API Key。
   *
   * 只有一个来源：设置页里的那个输入框（内存）。不读文件、不读 data.json、
   * 不读环境变量——「Key 从哪来」只有一处答案，排查时不用猜。
   */
  resolveApiKey() {
    const key = this.settings.model.apiKey.trim();
    return key === "" ? null : key;
  }
  /** Key 是否已通过检测（设置页据此把输入框转只读） */
  isKeyVerified() {
    return this.keyVerified;
  }
  /**
   * 检测 Key 是否可用：真发一次 GET /models。
   *
   * 不拿 chat/completions 试：那个要花 token、还会被模型名干扰，
   * 「Key 错」和「模型名写错」会报成同一个错。
   */
  async checkKey() {
    const res = await checkApiKey({
      baseUrl: this.settings.model.baseUrl,
      apiKey: this.settings.model.apiKey,
      fetcher: obsidianFetcher
    });
    this.keyVerified = res.ok;
    if (!res.ok) diag("key: \u68C0\u6D4B\u672A\u901A\u8FC7", { message: res.message });
    return res;
  }
  /** 清除 Key：内存、secretStorage、校验状态一起清，并让输入框恢复可编辑 */
  clearKey() {
    this.settings.model.apiKey = "";
    this.keyVerified = false;
    this.persistApiKey();
    diag("secret: \u5DF2\u6E05\u9664\u4FDD\u5B58\u7684 API Key", {});
  }
  /** 从接口地址拉模型清单（设置页「拉取模型」按钮） */
  async loadModels() {
    const res = await fetchModels({
      baseUrl: this.settings.model.baseUrl,
      apiKey: this.settings.model.apiKey,
      fetcher: obsidianFetcher
    });
    if (!res.ok) return { ok: false, message: res.message };
    this.settings.model.modelList = res.models;
    if (!res.models.includes(this.settings.model.model)) {
      const first = res.models[0];
      if (first) this.settings.model.model = first;
    }
    return { ok: true, message: res.message };
  }
  /**
   * 执行一次美化。带并发闸门与统一错误出口。
   *
   * `running` 挡住重复触发：管线是串行的，两次同时跑会抢同一个编辑器，
   * 写回时互相踩。
   *
   * 提示文案的教训（2026-12-01）：原来说「点击进度条中止」，但进度当时是
   * 一个会被「点外部」关掉的 Modal —— 用户点一下正文，弹窗没了、任务被中止，
   * 再点菜单就只看到「上一次还没结束」。现在进度在状态栏，
   * 且**中止后必定走 finally 清标志**，所以这里的提示能兑现。
   */
  async runFormat(preset: Loose) {
    if (this.running) {
      new obsidian.Notice("\u4E0A\u4E00\u6B21\u7F8E\u5316\u8FD8\u6CA1\u7ED3\u675F\u2014\u2014\u8BF7\u70B9\u72B6\u6001\u680F\uFF08\u53F3\u4E0B\u89D2\uFF09\u7684\u300C\u505C\u6B62\u300D\uFF0C\u6216\u7B49\u5B83\u5B8C\u6210", 6e3);
      return;
    }
    this.running = true;
    try {
      await this.runFormatOnce(preset);
    } catch (e: Loose) {
      diag("format: \u9876\u5C42\u5F02\u5E38", { error: errText(e) });
      new obsidian.Notice(`\u5904\u7406\u51FA\u9519\uFF1A${e instanceof Error ? e.message : String(e)}`, 1e4);
    } finally {
      this.running = false;
      this.statusProgress?.finish();
    }
  }
  async runFormatOnce(preset: Loose) {
    const view = this.app.workspace.getActiveViewOfType(obsidian.MarkdownView);
    if (!view) {
      new obsidian.Notice("\u8BF7\u5148\u6253\u5F00\u4E00\u7BC7 Markdown \u7B14\u8BB0");
      return;
    }
    const editor = view.editor;
    const selFrom = editor.posToOffset(editor.getCursor("from"));
    const selTo = editor.posToOffset(editor.getCursor("to"));
    const selection = editor.getRange(editor.getCursor("from"), editor.getCursor("to"));
    const span = checkSelectionSpan(selection, selFrom, selTo);
    if (!span.ok) {
      new obsidian.Notice(span.reason!);
      return;
    }
    const hasSelection = selection.trim().length > 0;
    const scope = hasSelection ? "selection" : "document";
    let sourceText = hasSelection ? selection : editor.getValue();
    const baseOffset = hasSelection ? selFrom : 0;
    if (sourceText.trim().length === 0) {
      new obsidian.Notice("\u8FD9\u7BC7\u7B14\u8BB0\u6CA1\u6709\u53EF\u5904\u7406\u7684\u6B63\u6587");
      return;
    }
    const features = resolveFeatures(
      preset,
      this.settings.features,
      this.settings.oneClickPicks
    );
    if (!hasWork(features)) {
      new obsidian.Notice("\u5F53\u524D\u9884\u8BBE\u4E0B\u6CA1\u6709\u542F\u7528\u4EFB\u4F55\u5B50\u4EFB\u52A1\uFF0C\u672A\u53D1\u9001\u8BF7\u6C42");
      return;
    }
    if (isLocalOnlyPreset(preset)) {
      await runLocalFormat(this, preset, editor, hasSelection, selection, selFrom, view.file ?? null);
      return;
    }
    const apiKey = this.resolveApiKey();
    if (!apiKey) {
      new obsidian.Notice("\u8FD8\u6CA1\u6709\u53EF\u7528\u7684 API Key\uFF0C\u5DF2\u6253\u5F00\u8BBE\u7F6E");
      this.openSettings();
      return;
    }
    if (!this.settings.consentAccepted) {
      new obsidian.Notice("\u8BF7\u5148\u5728\u8BBE\u7F6E\u91CC\u786E\u8BA4\u300C\u5DF2\u9605\u8BFB\u53D1\u9001\u8303\u56F4\u8BF4\u660E\u300D");
      this.openSettings();
      return;
    }
    if (editor.listSelections().length > 1) {
      new obsidian.Notice("\u5F53\u524D\u6709\u591A\u4E2A\u5149\u6807\uFF0C\u53EA\u652F\u6301\u5355\u6BB5\u9009\u533A\u6216\u6574\u7BC7\u5904\u7406");
      return;
    }
    let docBefore = editor.getValue();
    let annotateWritten = 0;
    if (this.settings.autoNumberHeadings && (preset === "selection" || preset === "document")) {
      const ann = annotateHeadingLines(sourceText);
      if (ann.skipped > 0) {
        new obsidian.Notice(`自动标注标题：另有 ${ann.skipped} 行超出 h6，未标记`, 6e3);
        diag("format: 自动标注标题跳过", { skipped: ann.skipped, scope });
      }
      if (ann.edits.length > 0) {
        const headGuard = resolveCommitRange({
          docBefore,
          docNow: editor.getValue(),
          fingerprint
        });
        if (!headGuard.ok) {
          new obsidian.Notice(headGuard.reason!, 8e3);
          return;
        }
        try {
          const headingChanges = headingEditsToChanges(sourceText, ann.edits);
          annotateWritten = applyChanges(
            editor,
            headingChanges,
            baseOffset
          );
          docBefore = editor.getValue();
          // 自动标注已经写进编辑器，后续切分、请求、审阅和写回都必须基于标注后的文本，
          // 否则 changes 的偏移会按旧文本计算，应用时整体错位。
          sourceText = applyTextChanges(sourceText, headingChanges);
          diag("format: 自动标注标题", { count: annotateWritten, scope });
        } catch (e: Loose) {
          diag("format: 自动标注标题失败", { error: errText(e) });
        }
      }
    }
    const cleanedText = preProcess(sourceText, { cleanHtml: features.htmlClean });
    if (cleanedText !== sourceText) {
      // B-01：选区与整篇都必须在预处理改变文本长度/行数时中止。
      // changes 在 cleanedText 坐标系计算；若选区路径继续，baseOffset 叠加会错位损坏正文。
      new obsidian.Notice("预处理会改变文本长度或行数，已中止；请关闭 HTML 清理，或先手动清理后再试", 8e3);
      return;
    }
    const prepared = prepare(cleanedText, {
      maxTokens: this.settings.maxTokens,
      chapterTitles: this.settings.detectChapterTitles
    });
    if (prepared.jobs.length === 0) {
      new obsidian.Notice("\u6CA1\u6709\u53EF\u5904\u7406\u7684\u6B63\u6587\u5757\uFF08\u53EF\u80FD\u6574\u6BB5\u90FD\u5728\u4EE3\u7801\u5757\u6216\u8868\u683C\u91CC\uFF09");
      return;
    }
    const segments = segmentText({
      text: cleanedText,
      scope,
      chapters: prepared.stats.chapterTitleLines.length > 0 ? chapterSpansOf(cleanedText, prepared.stats.chapterTitleLines) : void 0
    });
    const totalChunks = prepared.jobs.reduce(
      (n: Loose, j: Loose) => n + splitBlock(j.masked, chunkMaxChars(this.settings.maxTokens)).length,
      0
    );
    const progressTotal = Math.max(1, totalChunks);
    const progress = this.statusProgress;
    progress?.begin(progressTotal);
    diag("format: \u5F00\u59CB", {
      progressTotal,
      scope,
      jobs: prepared.jobs.length,
      // 分段数单独记，仅用于观察「章节结构 vs 正文块」的差异，不参与进度
      segments: segments.length,
      totalChunks
    });
    const result = await runPipeline(prepared, {
      fetcher: obsidianFetcher,
      model: { ...this.settings.model, apiKey },
      maxTokens: this.settings.maxTokens,
      features,
      range: scope,
      // 被拒块当场重投一次：比让用户整篇重跑便宜得多（2026-12-02）
      retryRejected: 1,
      // H15：用户自定义技能整篇替换内置提示词
      skill: this.settings.skillSmartFormat.trim() || void 0,
      taskPrompts: this.settings.taskPrompts,
      onTotal: (total: Loose) => {
        progress?.setTotal(total);
      },
      onProgress: (_done: Loose, _total: Loose, label: Loose) => progress?.step(label),
      // 请求发出前也更新一次文案：失败重试时进度数字不会变，
      // 但「第 N 次尝试」会变 —— 这是唯一能证明「没卡死」的信号。
      onAttempt: (info: Loose) => progress?.note(info),
      shouldAbort: () => progress?.shouldAbort() ?? false
    }).catch((e: Loose) => {
      progress?.finish();
      diag("format: \u7BA1\u7EBF\u629B\u9519", { error: errText(e) });
      new obsidian.Notice(`\u5904\u7406\u51FA\u9519\uFF1A${e instanceof Error ? e.message : String(e)}`, 1e4);
      return null;
    });
    if (!result) return;
    const finalResult = this.applyPostProcess(result, features, prepared.plan);
    const outcome = decideOutcome(finalResult, prepared);
    const jobOf = new Map(prepared.jobs.map((j: Loose) => [j.blockIndex, j]));
    const locateBlock = (blockIndex: Loose) => {
      const job = jobOf.get(blockIndex);
      if (!job) return "";
      const head = job.raw.trim().slice(0, 16).replace(/\s+/g, "\u2423");
      const ellipsis = job.raw.trim().length > 16 ? "\u2026" : "";
      return ` @\u884C${job.lineStart}-${job.lineEnd} ${job.chars}\u5B57 \u300C${head}${ellipsis}\u300D`;
    };
    progress?.finish();
    diag("format: \u7ED3\u675F", {
      kind: outcome.kind,
      accepted: finalResult.accepted.length,
      rejected: finalResult.rejected.length,
      requests: finalResult.requests,
      retried: finalResult.retriedBlocks.length,
      aborted: finalResult.aborted,
      // 把每条失败原因写进日志：用户报「美化失败」时这是唯一的线索来源。
      // 之前只记条数，排查时完全无从下手（2026-12-01 实际踩到）。
      // 2026-12-02 起不再截断到 5 条：只记前 5 条时，真正出问题的块
      // 若排在第 6 位就彻底看不见了。改为记全量，但每条带定位信息。
      reasons: finalResult.rejected.map(
        (r: Loose) => `#${r.blockIndex}[${r.kind ?? "\u6821\u9A8C"}] ${r.reason}${locateBlock(r.blockIndex)}`
      )
    });
    if (outcome.kind === "skip") {
      if (finalResult.aborted) {
        new obsidian.Notice("\u5DF2\u505C\u6B62\uFF0C\u672C\u6B21\u6CA1\u6709\u5DF2\u5B8C\u6210\u7684\u6BB5\u843D\u53EF\u5E94\u7528", 6e3);
        return;
      }
      switch (outcome.ui.kind) {
        case "notice":
          new obsidian.Notice(outcome.message);
          break;
        case "report": {
          const text = outcome.ui.includeSkipped ? rejectSummary(finalResult.rejected, finalResult.skipped, locateBlock) : rejectSummary(finalResult.rejected, void 0, locateBlock);
          new ReportModal(this.app, outcome.ui.title, text).open();
          break;
        }
      }
      return;
    }
    const { changes } = outcome;
    const usageText = this.describeRunUsage(finalResult);
    const commit = () => {
      const docNow = editor.getValue();
      const guard = resolveCommitRange({
        docBefore,
        docNow,
        fingerprint
      });
      diag("format: 应用", {
        changes: changes.length,
        guardOk: guard.ok,
        guardReason: guard.ok ? "" : guard.reason,
        docBeforeLength: docBefore.length,
        docNowLength: docNow.length
      });
      if (!guard.ok) {
        new obsidian.Notice(guard.reason!, 8e3);
        return;
      }
      try {
        const written = applyChangesWithPreflight(this.app, view.file ?? null, editor, changes, baseOffset);
        diag("format: 应用完成", { written, changes: changes.length });
        new obsidian.Notice(
          `\u5DF2\u5199\u5165 ${written} \u5904\u4FEE\u6539${usageText ? `\uFF1B${usageText}` : ""}\uFF0C\u6309 Ctrl+Z \u53EF\u6574\u4F53\u64A4\u9500`
        );
      } catch (e: Loose) {
        diag("format: 应用失败", { error: errText(e) });
        new obsidian.Notice(`\u5199\u56DE\u5931\u8D25\uFF0C\u6B63\u6587\u672A\u6539\u52A8\uFF1A${e instanceof Error ? e.message : String(e)}`, 1e4);
      }
    };
    if (this.settings.requireReview) {
      new ReviewModal(
        this.app,
        {
          before: sourceText,
          // 预览用后置处理之后的文本，否则用户看到的与将要写入的不一致
          after: finalResult.preview,
          applied: finalResult.accepted,
          rejected: finalResult.rejected,
          partial: finalResult.aborted,
          usageText,
          note: `${finalResult.aborted ? "已中止：将写入" : "将写入"} ${changes.length} 处修改；本次共发送 ${finalResult.requests} 次请求${finalResult.skipped.length > 0 ? `；另有 ${finalResult.skipped.length} 个空白块被跳过` : ""}。`
        },
        commit
      ).open();
    } else {
      commit();
    }
  }
  /** H09 + H10 后置处理：对通过校验的块文本再跑一遍确定性规则 */
  applyPostProcess(result: Loose, features: Loose, plan: Loose = null) {
    const post = (s: Loose) => postProcess(s, { compressBlank: features.blankLines, indent: features.indent });
    const replacements = /* @__PURE__ */ new Map();
    for (const [k, v] of result.replacements) replacements.set(k, post(v));
    // B-19：预览必须按 plan 用后处理后的 replacements 重排；直接对整篇 preview 做后处理会改到保护区。
    const preview = plan ? reflow(plan, replacements).text : post(result.preview);
    return { ...result, replacements, preview };
  }
  /** H14：把 usage 转成人话；未回报用量时返回空串，不显示假数据 */
  describeRunUsage(result: Loose) {
    const u = result.usage;
    if (u.input + u.cachedInput + u.output === 0) return "";
    void this.recordUsage(u);
    return `\u7D2F\u8BA1\u6D88\u8017 Token\uFF1A${describeUsage(u, this.currentUsagePrice())}`;
  }
  openSettings(tab: Loose = "ai") {
    const setting = (this.app as Loose).setting;
    this.settingTab?.focusTab(tab);
    if (!setting || typeof setting.open !== "function") {
      diag("settings: \u65E0\u6CD5\u81EA\u52A8\u6253\u5F00\u8BBE\u7F6E\u9875", { available: Boolean(setting) });
      new obsidian.Notice("\u65E0\u6CD5\u81EA\u52A8\u6253\u5F00\u8BBE\u7F6E\u9875\uFF0C\u8BF7\u624B\u52A8\u6253\u5F00\u300C\u8BBE\u7F6E \u2192 color-format\u300D");
      return;
    }
    setting.open();
    if (typeof setting.openTabById === "function") {
      try {
        setting.openTabById("color-format");
      } catch (e: Loose) {
        diag("settings: openTabById \u5931\u8D25", { error: errText(e) });
        new obsidian.Notice("\u5DF2\u6253\u5F00\u8BBE\u7F6E\u9875\uFF0C\u8BF7\u624B\u52A8\u9009\u62E9 color-format");
      }
    }
  }
};
function applyChangesWithPreflight(app: Loose, file: Loose, editor: Loose, changes: Loose, baseOffset: Loose = 0) {
  return applyChanges(editor, changes, baseOffset);
}

async function runLocalFormat(plugin: Loose, preset: Loose, editor: Loose, hasSelection: Loose, selection: Loose, selFrom: Loose, file: Loose = null) {
  const sourceText = hasSelection ? selection : editor.getValue();
  const baseOffset = hasSelection ? selFrom : 0;
  const docBefore = editor.getValue();
  const prepared = prepare(sourceText, {
    maxTokens: plugin.settings.maxTokens,
    chapterTitles: plugin.settings.detectChapterTitles
  });
  if (prepared.jobs.length === 0) {
    new obsidian.Notice("\u6CA1\u6709\u53EF\u5904\u7406\u7684\u6B63\u6587\u5757\uFF08\u53EF\u80FD\u6574\u6BB5\u90FD\u5728\u4EE3\u7801\u5757\u6216\u8868\u683C\u91CC\uFF09");
    return;
  }
  const replacements = /* @__PURE__ */ new Map();
  for (const job of prepared.jobs) {
    const out = applyLocalPreset(job.raw, preset);
    if (out !== job.raw) replacements.set(job.blockIndex, out);
  }
  if (replacements.size === 0) {
    new obsidian.Notice("\u6CA1\u6709\u53EF\u6539\u52A8\u7684\u5730\u65B9\uFF08\u7ED3\u679C\u4E0E\u539F\u6587\u4E00\u81F4\uFF09");
    return;
  }
  const changes = buildBlockChanges(prepared, replacements);
  if (changes.length === 0) {
    new obsidian.Notice("\u6CA1\u6709\u53EF\u6539\u52A8\u7684\u5730\u65B9\uFF08\u7ED3\u679C\u4E0E\u539F\u6587\u4E00\u81F4\uFF09");
    return;
  }
  const guard = resolveCommitRange({ docBefore, docNow: editor.getValue(), fingerprint });
  if (!guard.ok) {
    new obsidian.Notice(guard.reason!, 8e3);
    return;
  }
  try {
    const targetFile = file ?? plugin.app?.workspace?.getActiveFile?.() ?? null;
    const written = applyChangesWithPreflight(plugin.app, targetFile, editor, changes, baseOffset);
    new obsidian.Notice(`\u5DF2\u5199\u5165 ${written} \u5904\u4FEE\u6539\uFF08\u672C\u5730\u89C4\u5219\uFF0C\u672A\u6D88\u8017 Token\uFF09\uFF0C\u6309 Ctrl+Z \u53EF\u6574\u4F53\u64A4\u9500`);
  } catch (e: Loose) {
    new obsidian.Notice(`\u5199\u56DE\u5931\u8D25\uFF0C\u6B63\u6587\u672A\u6539\u52A8\uFF1A${e instanceof Error ? e.message : String(e)}`, 1e4);
  }
}
let KIND_ADVICE: Record<string, string> = {
  auth: "API Key \u65E0\u6548\u6216\u5DF2\u8FC7\u671F\u3002\u8BF7\u5230\u300C\u8BBE\u7F6E \u2192 color-format \u2192 API Key\u300D\u91CD\u65B0\u586B\u5199\u5E76\u70B9\u300C\u68C0\u6D4B\u300D\u3002",
  "rate-limit": "\u89E6\u53D1\u4E86\u670D\u52A1\u5546\u9650\u6D41\u3002\u7B49 1\u20132 \u5206\u949F\u518D\u8BD5\uFF0C\u6216\u628A\u300C\u5355\u6BB5\u8F93\u51FA\u4E0A\u9650\u300D\u8C03\u5C0F\u4EE5\u51CF\u5C11\u8BF7\u6C42\u91CF\u3002",
  "bad-request": "\u8BF7\u6C42\u88AB\u670D\u52A1\u7AEF\u62D2\u7EDD\uFF084xx\uFF09\uFF1A\u8BF7\u68C0\u67E5\u63A5\u53E3\u5730\u5740\u3001\u6A21\u578B\u540D\u4E0E\u8BF7\u6C42\u53C2\u6570\u662F\u5426\u6B63\u786E\u3002",
  timeout: "\u8BF7\u6C42\u8D85\u65F6\uFF08\u670D\u52A1\u7AEF " + Math.round(REQUEST_TIMEOUT_MS / 1000) + " \u79D2\u65E0\u54CD\u5E94\uFF09\u3002\u8BF7\u68C0\u67E5\u7F51\u7EDC\uFF1B\u82E5\u7B14\u8BB0\u5F88\u957F\uFF0C\u5148\u9009\u4E2D\u4E00\u6BB5\u518D\u5355\u72EC\u7F8E\u5316\u3002",
  network: "\u7F51\u7EDC\u8FDE\u63A5\u5931\u8D25\u3002\u8BF7\u68C0\u67E5\u80FD\u5426\u8BBF\u95EE\u63A5\u53E3\u5730\u5740\uFF0C\u4EE5\u53CA\u4EE3\u7406/VPN \u8BBE\u7F6E\u3002",
  server: "\u670D\u52A1\u7AEF\u8FD4\u56DE 5xx\u3002\u8FD9\u662F\u5BF9\u65B9\u7684\u95EE\u9898\uFF0C\u7B49\u51E0\u5206\u949F\u518D\u8BD5\u3002",
  "bad-response": '\u670D\u52A1\u7AEF\u8FD4\u56DE\u4E86\u65E0\u6CD5\u89E3\u6790\u7684\u5185\u5BB9\u3002\u82E5\u63D0\u793A"\u53EA\u8F93\u51FA\u4E86\u601D\u8003\u8FC7\u7A0B"\uFF0C\u8BF7\u6362\u7528\u975E\u63A8\u7406\u6A21\u578B\uFF08\u5982 deepseek-chat\uFF09\u3002',
  truncated: "\u8F93\u51FA\u88AB token \u4E0A\u9650\u622A\u65AD\u3002\u8BF7\u8C03\u9AD8\u300C\u5355\u6BB5\u8F93\u51FA\u4E0A\u9650\u300D\uFF08\u5F53\u524D\u5EFA\u8BAE 8192\uFF09\uFF0C\u6216\u5148\u9009\u4E2D\u8F83\u77ED\u7684\u4E00\u6BB5\u518D\u7F8E\u5316\u3002",
  empty: "\u670D\u52A1\u7AEF\u8FD4\u56DE\u7A7A\u5185\u5BB9\u3002\u591A\u534A\u662F\u88AB\u9650\u6D41\u6216\u89E6\u53D1\u4E86\u5185\u5BB9\u5BA1\u6838\uFF0C\u7A0D\u540E\u91CD\u8BD5\u3002"
};
function rejectSummary(rejected: Loose, skipped: Loose = [], locate: Loose) {
  const lines: Loose[] = [];
  if (rejected.length > 0) {
    lines.push(`\u5171 ${rejected.length} \u4E2A\u5757\u672A\u901A\u8FC7\uFF0C\u6B63\u6587\u4FDD\u6301\u539F\u6837\uFF1A`, "");
    for (const r of rejected.slice(0, 40)) {
      lines.push(`\u5757#${r.blockIndex}${r.kind ? `\uFF3B${r.kind}\uFF3D` : ""}\uFF1A${r.reason}${locate?.(r.blockIndex) ?? ""}`);
    }
    if (rejected.length > 40) lines.push(`\u2026\u7B49\u5171 ${rejected.length} \u6761`);
    const kinds: Loose[] = [...new Set<Loose>(rejected.map((r: Loose) => r.kind).filter(Boolean))];
    if (kinds.length > 0) {
      lines.push("", "\u8BE5\u600E\u4E48\u5904\u7406\uFF1A");
      for (const k of kinds) {
        lines.push(`  \xB7 ${KIND_ADVICE[k] ?? "\u539F\u56E0\u672A\u5206\u7C7B\uFF0C\u8BF7\u67E5\u770B diag.log\u3002"}`);
      }
    }
  } else {
    lines.push("\u6CA1\u6709\u6B63\u6587\u5757\u88AB\u771F\u6B63\u5904\u7406\u3002");
  }
  if (skipped.length > 0) {
    lines.push("", `\u53E6\u6709 ${skipped.length} \u4E2A\u5757\u672A\u53D1\u9001\uFF1A`);
    for (const s of skipped.slice(0, 20)) lines.push(`\u5757#${s.blockIndex}\uFF1A${s.reason}`);
  }
  return lines.join("\n");
}

export { PRESET_OF, presetOf, ColorFormatPlugin, runLocalFormat, applyChangesWithPreflight, KIND_ADVICE, rejectSummary };

export default ColorFormatPlugin;
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
