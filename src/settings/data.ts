/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { MAX_SKILL_CHARS } from "../prompt/assemble";
import { DEFAULT_ORGANIZER_BACKUP_DIR } from "../organizer/core";
let FEATURE_META = [
  // ===== 纯规则：不调模型 =====
  { key: "htmlClean", code: "H01", name: "\u6E05\u7406 HTML \u6B8B\u7559", desc: "\u89E3\u7801 HTML \u5B9E\u4F53\uFF0C\u53BB\u6389\u6B8B\u7559\u6807\u7B7E\u4E0E\u6CE8\u91CA", engine: "rule", risky: false },
  { key: "blankLines", code: "H09", name: "\u538B\u7F29\u7A7A\u884C", desc: "\u628A\u8FDE\u7EED\u591A\u4E2A\u7A7A\u884C\u538B\u6210\u4E00\u4E2A", engine: "rule", risky: false },
  { key: "indent", code: "H10", name: "\u884C\u9996\u5168\u89D2\u7F29\u8FDB", desc: "\u7ED9\u6BCF\u4E2A\u6BB5\u843D\u884C\u9996\u52A0\u4E24\u4E2A\u5168\u89D2\u7A7A\u683C", engine: "rule", risky: false },
  // ===== 依赖 AI：规则做不准，必须模型判断 =====
  { key: "mergeLines", code: "H02", name: "\u5408\u5E76\u786C\u6362\u884C", desc: "\u628A\u88AB\u6392\u7248\u786C\u65AD\u5F00\u7684\u540C\u4E00\u53E5\u63A5\u56DE\u4E00\u884C", engine: "ai", risky: false },
  { key: "punctuation", code: "H03", name: "\u8865\u6807\u70B9", desc: "\u7ED9\u7F3A\u5C11\u6807\u70B9\u7684\u53E5\u5B50\u65AD\u53E5\u5E76\u8865\u53E5\u672B\u70B9\u53F7", engine: "ai", risky: false },
  { key: "symbols", code: "H03", name: "\u89C4\u8303\u6807\u70B9", desc: "\u7EDF\u4E00\u7701\u7565\u53F7\u3001\u7834\u6298\u53F7\uFF0C\u6536\u655B\u8FDE\u7EED\u6807\u70B9\uFF0C\u914D\u5BF9\u5F15\u53F7", engine: "ai", risky: false },
  { key: "paragraphs", code: "H10", name: "\u8BED\u4E49\u5206\u6BB5", desc: "\u6309\u8BDD\u9898\u4E0E\u5BF9\u8BDD\u8F6E\u6B21\u5728\u6BB5\u843D\u4E4B\u95F4\u63D2\u5165\u7A7A\u884C", engine: "ai", risky: false },
  { key: "dialogue", code: "H04", name: "\u7EDF\u4E00\u5BF9\u8BDD\u7B26\u53F7", desc: "\u628A\u5BF9\u767D\u7EDF\u4E00\u6210\u4E00\u79CD\u5F15\u53F7\u4F53\u7CFB", engine: "ai", risky: true },
  { key: "garble", code: "H05", name: "\u4FEE\u590D\u4E71\u7801", desc: "\u628A\u7F16\u7801\u9519\u4E71\u7684\u5B57\u7B26\u8FD8\u539F\u4E3A\u5408\u7406\u6C49\u5B57", engine: "ai", risky: true },
  { key: "maskedChars", code: "H06", name: "\u8FD8\u539F\u5C4F\u853D\u5B57", desc: "\u6309\u4E0A\u4E0B\u6587\u731C\u56DE\u88AB\u661F\u53F7\u906E\u853D\u7684\u6C49\u5B57", engine: "ai", risky: true },
  { key: "watermark", code: "H07", name: "\u5220\u9664\u6C34\u5370\u6742\u7B26", desc: "\u5220\u9664\u53E5\u4E2D\u63D2\u5165\u7684\u9632\u76D7\u7248\u88C5\u9970\u7B26\u53F7", engine: "ai", risky: true },
  { key: "ads", code: "H08", name: "\u5220\u9664\u7AD9\u5BA3\u884C", desc: "\u5220\u9664\u6574\u884C\u7684\u7AD9\u70B9\u63A8\u5E7F\u4E0E\u5F15\u6D41\u6587\u6848", engine: "ai", risky: true }
];
let DEFAULT_FEATURES = {
  mergeLines: true,
  ads: false,
  watermark: false,
  maskedChars: false,
  garble: false,
  htmlClean: true,
  punctuation: true,
  symbols: true,
  dialogue: false,
  paragraphs: true,
  blankLines: true,
  indent: false
};
let DEFAULT_SETTINGS = {
  model: {
    baseUrl: "https://api.deepseek.com",
    apiKey: "",
    model: "deepseek-chat",
    modelList: []
  },
  maxTokens: 4096,
  requireReview: true,
  detectChapterTitles: true,
  autoNumberHeadings: true,
  consentAccepted: false,
  tokenPrice: { inputMiss: 0, inputHit: 0, output: 0 },
  balanceRefreshMinutes: 30,
  balanceRefreshOnStart: false,
  balanceRefreshOnQuit: false,
  skillSmartFormat: "",
  taskPrompts: {},
  sectionCollapsed: [],
  features: DEFAULT_FEATURES,
  oneClickPicks: [],
  docOrganizer: {
    previewBeforeApply: true,
    recursive: true,
    backupDir: DEFAULT_ORGANIZER_BACKUP_DIR
  }
};
function mergeSettings(raw: Loose) {
  const s = raw ?? {};
  const legacyModel = s.model;
  if (legacyModel && "apiKey" in legacyModel) {
    // 兼容旧数据清理：仅删除入参中的明文 apiKey（迁移判据须由调用方在调用前捕获，见 main.loadSettings）
    delete legacyModel.apiKey;
  }
  const rest = { ...s };
  delete rest.scope;
  delete rest._legacyPlaintextKeyRemoved;
  return {
    ...DEFAULT_SETTINGS,
    ...rest,
    model: pickModel(s.model),
    // 11-2：章节标题保护作为内部固定机制（不再提供 UI 开关，旧配置 false 也不生效）
    detectChapterTitles: true,
    features: { ...DEFAULT_FEATURES, ...s.features ?? {} },
    // 只保留合法的 key，丢弃已删除的功能名（老配置可能残留）
    oneClickPicks: Array.isArray(s.oneClickPicks) ? [...new Set(s.oneClickPicks.filter((k: Loose) => typeof k === "string"))].filter(
      (k: Loose) => k in DEFAULT_FEATURES
    ) : [],
    tokenPrice: {
      inputMiss: numOr0(s.tokenPrice?.inputMiss),
      inputHit: numOr0(s.tokenPrice?.inputHit),
      output: numOr0(s.tokenPrice?.output)
    },
    // 自动刷新间隔：只接受 0（关）或 1..1440 分钟；非法值回落到默认 30
    balanceRefreshMinutes: pickRefreshMinutes(s.balanceRefreshMinutes),
    balanceRefreshOnStart: s.balanceRefreshOnStart === true,
    balanceRefreshOnQuit: s.balanceRefreshOnQuit === true,
    // 自动标注标题：只有显式写 false 才关（老 data.json 里没有这个键 = 保持默认开）
    autoNumberHeadings: s.autoNumberHeadings !== false,
    // 技能提示词超长时截断而不是整篇丢弃——丢掉的后果是「用户改了但没生效」
    skillSmartFormat: typeof s.skillSmartFormat === "string" ? s.skillSmartFormat.slice(0, MAX_SKILL_CHARS) : "",
    taskPrompts: pickTaskPrompts(s.taskPrompts),
    // 折叠状态：只收字符串、去重、长度封顶；不校验 id 是否存在——
    // 删掉的分节残留的 id 只是无效项，硬校验反而让升级后整份设置被判坏。
    sectionCollapsed: pickCollapsed(s.sectionCollapsed),
    docOrganizer: pickDocOrganizer(s.docOrganizer)
  };
}
function pickDocOrganizer(raw: Loose) {
  const o = raw && typeof raw === "object" ? raw : {};
  const dir = typeof o.backupDir === "string" ? o.backupDir.trim().slice(0, 500) : "";
  return {
    previewBeforeApply: o.previewBeforeApply !== false,
    recursive: o.recursive !== false,
    backupDir: safeOrganizerBackupDir(dir)
  };
}
function safeOrganizerBackupDir(dir: Loose) {
  const s = String(dir ?? "").trim();
  if (!s) return DEFAULT_ORGANIZER_BACKUP_DIR;
  const raw = s.replace(/\\/g, "/");
  const normalized = raw
    .replace(/^\.\//, "")
    .replace(/^\/+|\/+$/g, "")
    .split("/")
    .filter((seg: string) => seg && seg !== ".")
    .join("/");
  // 仅接受库内相对路径：禁止绝对路径、上级目录，以及插件扫描目录（旧值自动迁回安全默认值）。
  if (!normalized) return DEFAULT_ORGANIZER_BACKUP_DIR;
  if (/^[A-Za-z]:\//.test(raw) || raw.startsWith("/") || raw.startsWith("~")) return DEFAULT_ORGANIZER_BACKUP_DIR;
  if (normalized.split("/").some((seg: string) => seg === "..")) return DEFAULT_ORGANIZER_BACKUP_DIR;
  if (/(^|\/)\.obsidian\/plugins(\/|$)/i.test(normalized)) return DEFAULT_ORGANIZER_BACKUP_DIR;
  return normalized;
}
function pickModel(raw: Loose) {
  const m = raw ?? {};
  const list = Array.isArray(m.modelList) ? [...new Set(m.modelList.filter((x: Loose) => typeof x === "string" && x.trim() !== ""))] : [];
  return {
    baseUrl: typeof m.baseUrl === "string" && m.baseUrl ? m.baseUrl : DEFAULT_SETTINGS.model.baseUrl,
    // Key 永不从磁盘恢复：data.json 里这一项恒为空串（见 saveSettings）
    apiKey: "",
    model: typeof m.model === "string" && m.model ? m.model : DEFAULT_SETTINGS.model.model,
    modelList: list
  };
}
function pickTaskPrompts(raw: Loose) {
  const out: Loose = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw)) {
    if (!(k in DEFAULT_FEATURES)) continue;
    if (typeof v !== "string") continue;
    const text = v.trim();
    if (!text) continue;
    out[k] = text.slice(0, MAX_SKILL_CHARS);
  }
  return out;
}
function pickCollapsed(raw: Loose) {
  if (!Array.isArray(raw)) return [];
  const out: Loose[] = [];
  for (const v of raw) {
    if (typeof v !== "string") continue;
    const id = v.trim();
    if (!id || id.length > 64) continue;
    if (!out.includes(id)) out.push(id);
    if (out.length >= 32) break;
  }
  return out;
}
function numOr0(v: Loose) {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0;
}
function pickRefreshMinutes(v: Loose) {
  if (typeof v !== "number" || !Number.isFinite(v)) return DEFAULT_SETTINGS.balanceRefreshMinutes;
  if (v === 0) return 0;
  if (v < 1 || v > 1440) return DEFAULT_SETTINGS.balanceRefreshMinutes;
  return Math.round(v);
}
function toDiskShape(settings: Loose) {
  return {
    ...settings,
    model: { ...settings.model, apiKey: "" }
  };
}

export { FEATURE_META, DEFAULT_FEATURES, DEFAULT_SETTINGS, mergeSettings, pickModel, pickTaskPrompts, pickCollapsed, pickDocOrganizer, numOr0, pickRefreshMinutes, toDiskShape };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
