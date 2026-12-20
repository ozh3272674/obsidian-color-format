import { FEATURE_META } from "./data";

/**
 * 设置页结构（纯数据）。
 *
 * 2026-12-20 重构（v0.2.0 方案 S1）：
 *   tab 顺序与命名：概览 / 排版 / 上色 / 文档整理 / 模型与费用
 *   默认页：概览
 *   「关于」并入概览页底部折叠卡，不再占 tab
 *   功能开关与「一键美化包含项」合并为一个三态下拉（一行一个控件，遵循 Obsidian Settings 样式指南）
 *
 * 每个 tab：  { id, title, icon, lead, sections }
 * 每个分节：  { id, title, icon, desc?, collapsible?, defaultCollapsed?, summary?,
 *               controls?, info?, panels?, custom? }
 *   - collapsible=true        → 整行按钮（chevron）驱动折叠
 *   - collapsible 未设          → 标题用 Setting.setHeading() 渲染
 *   - panels: ["cost-balance"] → 只读花费/余额面板
 *   - custom: "overview-*"     → 概览页的只读聚合区块（tab.ts 里实现）
 */
var DEFAULT_TAB = "overview";

var RISK_DETAIL: Record<string, string> = {
  dialogue: "模型会把对白重新归一到一种引号体系。多套引号混用的稿子会被统一，你原来的写法不会保留。",
  garble: "模型按上下文猜原本的字。猜错时得到的是一句通顺但意思不对的话，且无法从结果反推原字。",
  maskedChars: "按上下文把星号猜回汉字。猜中的是与否无法在结果里区分，需要逐处核对。",
  watermark: "删除夹在句子中间的防盗版符号。若符号本身有意义（如书名号内的装饰），会一并被删。",
  ads: "删除整行的站点推广与引流文案。行内有正文的作者按语也可能被判为站宣而整行删掉。",
};
function riskOf(f: any) {
  if (!f.risky) return void 0;
  return { label: "会改原文", detail: RISK_DETAIL[f.key] ?? "这一步的改动无法从结果反推原文。" };
}

/** 三态下拉的三个选项（官方指南：一行只放一个可变控件） */
var FEATURE_STATES = [
  { value: "off", label: "关闭" },
  { value: "on", label: "启用（不纳入一键美化）" },
  { value: "included", label: "启用并纳入一键美化" },
];

/**
 * 读一个功能在设置页上应显示的三态。
 *   off      = features[key] 为假
 *   included = 已启用，且（oneClickPicks 为空 = 全部启用项）或显式包含 key
 *   on       = 已启用，但被显式排除在一键美化之外
 */
function featureStateOf(settings: any, key: string) {
  const on = settings?.features?.[key] === true;
  if (!on) return "off";
  const picks = Array.isArray(settings?.oneClickPicks) ? settings.oneClickPicks : [];
  if (picks.length === 0) return "included";
  return picks.includes(key) ? "included" : "on";
}

/**
 * 把一个功能从当前三态改为 next，返回新的 { features, oneClickPicks }（不改原对象）。
 *
 * 写回规则沿用旧「一键美化包含项」已有的 base 逻辑：
 *   - oneClickPicks 为空（默认：全部已启用项）时，先物化成「全部已启用功能」的显式清单；
 *   - 再按选择增 / 删 key。
 * 空选 = 全部已启用项 的语义保持不变。
 */
function applyFeatureState(settings: any, key: string, next: string) {
  const features = { ...(settings?.features ?? {}) };
  const curPicks = Array.isArray(settings?.oneClickPicks) ? [...settings.oneClickPicks] : [];
  let picks = curPicks;
  if (next === "off") {
    features[key] = false;
    if (curPicks.length > 0) picks = curPicks.filter((k: string) => k !== key);
  } else {
    features[key] = true;
    const base =
      curPicks.length === 0
        ? FEATURE_META.filter((f: any) => features[f.key] === true).map((f: any) => f.key)
        : curPicks;
    picks = next === "included" ? [...base.filter((k: string) => k !== key), key] : base.filter((k: string) => k !== key);
  }
  return { features, oneClickPicks: picks };
}

/**
 * 功能行：一个三态下拉同时表达「启用」与「纳入一键美化」。
 * 字段仍是 features.<key>（path 供 allControls / 旧测试做可解析性检查）。
 */
function featureControl(f: any) {
  return {
    kind: "state",
    featureKey: f.key,
    path: `features.${f.key}`,
    name: f.name,
    desc: f.desc,
    risk: riskOf(f),
    after: "save",
  };
}
function featurePromptControl(f: any) {
  return {
    kind: "prompt",
    path: `taskPrompts.${f.key}`,
    promptKey: f.key,
    name: `${f.name} · 提示词`,
    desc: `模型执行「${f.name}」时会看到这段任务描述。默认只读，点右侧「提示词」可改写。`,
    rows: 5,
    after: "save",
  };
}
function featureWithPrompt(f: any) {
  const head = featureControl(f);
  if (f.engine !== "ai") return [head];
  return [head, featurePromptControl(f)];
}

var RULE_FEATURES = FEATURE_META.filter((f: any) => f.engine === "rule");
var AI_FEATURES = FEATURE_META.filter((f: any) => f.engine === "ai");

var PALETTE_RULE_CONTROLS = [
  {
    kind: "toggle",
    path: "readerPalette.crossLine",
    name: "引号与括号跨行匹配",
    desc: "开启后，一对引号或括号分处两行时仍按一组上色。",
    after: "save",
  },
];

function autoNumberHeadingsControl() {
  return {
    kind: "toggle",
    path: "autoNumberHeadings",
    name: "自动标注标题",
    desc: "一键美化时把带编号的行补成标题；不联网、不耗 token。",
    risk: {
      label: "会改原文",
      detail: "给带编号的行补 `#`，标题层级会变；可用 Ctrl+Z 撤销，或用右侧标题等级按钮重置。",
    },
    after: "save",
  };
}

function buildLayout() {
  return [
    // ============================================================
    // 1. 概览（默认页，只读聚合 + 引导；不新增业务功能）
    // ============================================================
    {
      id: "overview",
      title: "概览",
      icon: "gauge",
      lead: "先看这里：能不能用、花了多少、从哪里开始。",
      sections: [
        {
          id: "overview-guide",
          title: "三步开始用",
          icon: "info",
          custom: "overview-guide",
          controls: [],
          info: [],
        },
        {
          id: "overview-status",
          title: "当前状态",
          icon: "check",
          custom: "overview-status",
          controls: [],
          info: [],
        },
        {
          id: "overview-cost",
          title: "花费与余额",
          icon: "wallet",
          custom: "overview-cost",
          controls: [],
          info: [],
        },
        {
          id: "overview-shortcuts",
          title: "快捷入口",
          icon: "compass",
          custom: "overview-shortcuts",
          controls: [],
          info: [],
        },
        {
          id: "overview-about",
          title: "关于与致谢",
          icon: "info",
          collapsible: true,
          defaultCollapsed: true,
          summary: "致谢 · 作者 · 反馈",
          desc: "这个插件做了什么、参考了谁、去哪反馈。",
          controls: [],
          info: [
            { name: "版本", desc: "color-format {version}" },
            {
              name: "ColorTxt（彩读）",
              desc: "参考其 AI 智能排版的提示词组织、分段预算公式与保真校验",
              link: { label: "GitHub", url: "https://github.com/ssnangua/ColorTxt" },
            },
            {
              name: "obsidian-editing-toolbar",
              desc: "仅参考设计范式（命令即原子操作、描述即数据、渲染按 id 分发）",
              link: { label: "GitHub", url: "https://github.com/PKM-er/obsidian-editing-toolbar" },
            },
            {
              name: "easy-typing-obsidian",
              desc: "参考其设置页的版式组织：hero 区 → tab 条 → 卡片式分节",
              link: { label: "GitHub", url: "https://github.com/obsidian-community/easy-typing-obsidian" },
            },
            {
              name: "find-replace-regex",
              desc: "查找替换功能的匹配器 API 形态曾参考此项目（功能已移除）",
              link: { label: "GitHub", url: "https://github.com/thejusticeman/obsidian-find-replace-regex" },
            },
            {
              name: "OpenCC（opencc-js）",
              desc: "简繁转换的词表与顺序曾参考 OpenCC（功能已移除）",
              link: { label: "GitHub", url: "https://github.com/BYVoid/OpenCC" },
            },
            {
              name: "作者",
              desc: "GitHub：@ozh3272674",
              link: { label: "GitHub", url: "https://github.com/ozh3272674" },
            },
            {
              name: "问题反馈",
              desc: "仓库公开后在这里提供 Issues 链接",
            },
          ],
        },
      ],
    },

    // ============================================================
    // 2. 排版（原「脏文本处理小助手」）
    // ============================================================
    {
      id: "typeset",
      title: "排版",
      icon: "align-left",
      lead: "会改写原文并写回 .md；只给文字加颜色请到「上色」。",
      sections: [
        {
          id: "typeset-rules",
          title: "规则 · 不耗 token",
          icon: "check",
          desc: "固定规则处理，不联网、不消耗 token，同一段文字多次处理结果一致。",
          controls: [...RULE_FEATURES.map(featureControl), autoNumberHeadingsControl()],
        },
        {
          id: "typeset-ai",
          title: "AI 参与 · 耗 token",
          icon: "zap",
          desc: "需要模型理解上下文；结果受模型状态影响，可能误判。建议保持「写回前审阅」开启。",
          controls: AI_FEATURES.flatMap(featureWithPrompt),
        },
        {
          id: "typeset-review",
          title: "写回前审阅",
          icon: "send",
          controls: [
            {
              kind: "toggle",
              path: "requireReview",
              name: "写回前先审阅",
              desc: "默认开启：AI 完成后先打开审阅窗，确认后才写回。",
              after: "save",
            },
          ],
        },
        {
          id: "typeset-advanced-prompts",
          title: "高级 · 提示词",
          icon: "pencil",
          collapsible: true,
          defaultCollapsed: true,
          summary: "整篇技能提示词",
          desc: "整篇替换模型的行为准则（上限 32000 字）；留空即用内置。",
          controls: [
            {
              kind: "textarea",
              path: "skillSmartFormat",
              name: "自定义技能提示词",
              desc: "留空 = 使用内置技能提示词；填写后整篇替换。",
              placeholder: "留空使用内置提示词",
              rows: 8,
              after: "save",
            },
          ],
        },
      ],
    },

    // ============================================================
    // 3. 上色（原「深度美化小助手」）
    // ============================================================
    {
      id: "palette",
      title: "上色",
      icon: "palette",
      lead: "只给文字加标记、不改文字；具体配色在右栏面板里调。",
      sections: [
        {
          id: "palette-rule",
          title: "上色规则",
          icon: "palette",
          controls: [PALETTE_RULE_CONTROLS[0]],
        },
        {
          id: "palette-brief",
          title: "说明",
          icon: "info",
          collapsible: true,
          defaultCollapsed: true,
          summary: "A 族 / B 族",
          controls: [],
          info: [
            { name: "A 族 · 配色板", desc: "标题 / 正文 / 背景的配色，在右栏面板里调整" },
            { name: "B 族 · 字符上色", desc: "按字符给引号、括号、数字等上色，只影响显示" },
          ],
        },
      ],
    },

    // ============================================================
    // 4. 文档整理（原「文档整理小助手」）
    // ============================================================
    {
      id: "organizer",
      title: "文档整理",
      icon: "folder-tree",
      lead: "在文件栏右键 .md 文件或文件夹 → 一键整理（仅桌面端）。",
      sections: [
        {
          id: "organizer-options",
          title: "执行选项",
          icon: "folder-tree",
          controls: [
            {
              kind: "toggle",
              path: "docOrganizer.previewBeforeApply",
              name: "执行前先预览",
              desc: "默认开启：先列出将拆分 / 重命名的文档，确认后才写入。",
              after: "save",
            },
            {
              kind: "toggle",
              path: "docOrganizer.recursive",
              name: "文件夹递归子目录",
              desc: "右键文件夹时递归处理其下所有 Markdown；关闭只处理第一层。",
              after: "save",
            },
            {
              kind: "text",
              path: "docOrganizer.backupDir",
              name: "备份目录",
              desc: "删除或覆盖前把源文件备份到该目录（相对库根或绝对路径）。",
              placeholder: "_backups/doc-organizer",
              after: "save",
            },
          ],
        },
        {
          id: "organizer-rules",
          title: "整理规则",
          icon: "info",
          collapsible: true,
          defaultCollapsed: true,
          summary: "3 条只读说明",
          controls: [],
          info: [
            {
              name: "适用范围与拆分",
              desc: "仅处理 .md 与文件夹。多章合集按「第N章 / Chapter N / 序章」等标题标记拆分；单章按标题规范化文件名并同步 H1。",
            },
            {
              name: "命名与保护",
              desc: "标题规范为「第N章 标题」或「第0章 序章 XX」；正文原样保留，删除 / 覆盖前备份并移入回收站，校验失败整体回滚。",
            },
            {
              name: "AI 辅助（手动）",
              desc: "默认完全本地执行；仅在预览弹窗手动勾选「AI 辅助判断」时，才对少量无法确定的片段调用已配置模型。",
            },
          ],
        },
      ],
    },

    // ============================================================
    // 5. 模型与费用（原「AI」；id 仍保留 "ai" 以兼容既有入口）
    // ============================================================
    {
      id: "ai",
      title: "模型与费用",
      icon: "key-round",
      lead: "连接 AI 与查看花费；第一次用按 ① → ② 填完即可。",
      sections: [
        {
          id: "ai-model",
          title: "① 连接",
          icon: "key-round",
          controls: [
            {
              kind: "text",
              path: "model.baseUrl",
              name: "接口地址",
              desc: "例如 https://api.deepseek.com",
              placeholder: "https://api.deepseek.com",
              after: "save",
            },
            {
              kind: "password",
              path: "model.apiKey",
              name: "API Key",
              desc: "保存在 Obsidian 系统密钥库，不写进 data.json；填完点「检测」。",
              placeholder: "sk-...",
              readOnlyWhenVerified: true,
              actions: [
                { id: "test-key", label: "检测", tooltip: "真的发一次请求验证 Key 是否可用（不消耗 token）" },
              ],
              after: "save",
            },
            {
              kind: "dropdown",
              path: "model.model",
              name: "模型名",
              desc: "先填好 Key，点「拉取模型」获取候选；也可直接选默认模型。",
              optionsFrom: "modelList",
              actions: [
                { id: "fetch-models", label: "拉取模型", tooltip: "从接口地址取模型清单（GET /models）" },
              ],
              after: "save",
            },
          ],
        },
        {
          id: "ai-consent",
          title: "② 发送确认",
          icon: "send",
          desc: "勾选后才会真正发请求：全文处理会把正文分成 N 段、发 N 次。",
          controls: [
            {
              kind: "toggle",
              path: "consentAccepted",
              name: "已阅读发送范围说明",
              desc: "确认知悉全文处理会切段发送。",
              after: "save",
            },
          ],
        },
        {
          id: "ai-price",
          title: "花费与余额",
          icon: "wallet",
          panels: ["cost-balance"],
          controls: [],
        },
        {
          id: "ai-price-advanced",
          title: "高级 · 单价与刷新",
          icon: "settings",
          collapsible: true,
          defaultCollapsed: true,
          summary: "手工单价 · 刷新间隔",
          controls: [
            {
              kind: "number",
              path: "tokenPrice.output",
              name: "输出价（手工覆盖）",
              desc: "留 0 即按模型自动匹配；单位：元 / 百万 Token。",
              min: 0,
              max: 1e5,
              step: 0.01,
              after: "save",
            },
            {
              kind: "number",
              path: "tokenPrice.inputMiss",
              name: "输入价（未命中缓存，手工覆盖）",
              desc: "留 0 即自动；手填后不区分高峰 / 空闲时段。",
              min: 0,
              max: 1e5,
              step: 0.01,
              after: "save",
            },
            {
              kind: "number",
              path: "tokenPrice.inputHit",
              name: "输入价（命中缓存，手工覆盖）",
              desc: "留 0 即自动。",
              min: 0,
              max: 1e5,
              step: 0.01,
              after: "save",
            },
            {
              kind: "number",
              path: "balanceRefreshMinutes",
              name: "余额自动刷新间隔",
              desc: "单位分钟，0 表示不自动刷新；默认 30。",
              min: 0,
              max: 1440,
              step: 5,
              after: "save",
            },
            {
              kind: "toggle",
              path: "balanceRefreshOnStart",
              name: "启动时查一次余额",
              desc: "Obsidian 启动后向官方接口要一次余额。",
              after: "save",
            },
          ],
        },
        {
          id: "ai-budget",
          title: "高级 · 请求规模",
          icon: "settings",
          collapsible: true,
          defaultCollapsed: true,
          summary: "单段输出上限",
          controls: [
            {
              kind: "number",
              path: "maxTokens",
              name: "单段输出上限",
              desc: "单段最大输出 token 数（512–32768）；调小更安全，调大更快但易被截断。",
              min: 512,
              max: 32768,
              step: 256,
              after: "save",
            },
          ],
        },
      ],
    },
  ];
}

function allControls(tabs: any = buildLayout()) {
  return tabs.flatMap((t: any) => t.sections.flatMap((s: any) => s.controls ?? []));
}
function getByPath(obj: any, path: string) {
  return path.split(".").reduce((acc: any, k: any) => {
    if (acc && typeof acc === "object" && k in acc) {
      return acc[k];
    }
    return void 0;
  }, obj);
}
function setByPath(obj: any, path: string, value: any) {
  const keys = path.split(".");
  const last = keys.pop();
  if (!last) return false;
  let cur: any;
  let node = obj;
  for (const k of keys) {
    if (!node || typeof node !== "object") return false;
    cur = node;
    node = cur[k];
  }
  if (!node || typeof node !== "object") return false;
  node[last] = value;
  return true;
}
function optionsFor(c: any, runtime: any = {}) {
  if (c.optionsFrom === "modelList") {
    const list = runtime.modelList ?? [];
    const base = list.length > 0 ? list : ["deepseek-chat", "deepseek-reasoner"];
    return base.map((m: any) => ({ value: m, label: m }));
  }
  return c.options ?? [];
}

var SETTINGS_TABS = buildLayout();
var PALETTE_PATHS = /* @__PURE__ */ new Set(["readerPalette.crossLine"]);

export {
  DEFAULT_TAB,
  RISK_DETAIL,
  riskOf,
  FEATURE_STATES,
  featureStateOf,
  applyFeatureState,
  featureControl,
  featurePromptControl,
  featureWithPrompt,
  RULE_FEATURES,
  AI_FEATURES,
  PALETTE_RULE_CONTROLS,
  buildLayout,
  allControls,
  getByPath,
  setByPath,
  optionsFor,
  SETTINGS_TABS,
  PALETTE_PATHS,
};
