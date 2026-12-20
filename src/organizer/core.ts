/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
// 文档整理小助手 · 核心规则（纯函数，可脱离 Obsidian 测试）

export const DEFAULT_ORGANIZER_BACKUP_DIR = "_backups/doc-organizer";
export const ORGANIZER_BACKUP_MANIFEST_NAME = "backup-manifest.json";

export function createEmptyCleanup() {
  return {
    isolatedNumbers: 0,
    styleWords: 0,
    templateInstructions: 0,
    timestamps: 0,
    downloaderHeaders: 0,
    separators: 0,
    frontmatterLines: 0,
    versionHeadings: 0,
  };
}

export function normalizeLineEndings(text: Loose) {
  return String(text ?? "").replace(/\r\n|\n\r|\r|\n/g, "\n");
}

function toBytes(input: Loose) {
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  if (typeof input === "string") return new TextEncoder().encode(input);
  return new Uint8Array();
}

/** 读取源文件字节：优先 UTF-8（含 BOM），失败回退 GB18030。 */
export function decodeSourceBytes(input: Loose) {
  let bytes = toBytes(input);
  let hadBom = false;
  if (bytes.length >= 3 && bytes[0] === 0xef && bytes[1] === 0xbb && bytes[2] === 0xbf) {
    hadBom = true;
    bytes = bytes.slice(3);
  }
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return { text: text.replace(/^\uFEFF/, ""), encoding: hadBom ? "UTF-8 (BOM)" : "UTF-8", hadBom };
  } catch {
    try {
      const text = new TextDecoder("gb18030").decode(bytes);
      return { text: text.replace(/^\uFEFF/, ""), encoding: "GB18030", hadBom };
    } catch {
      return {
        text: new TextDecoder("utf-8").decode(bytes).replace(/^\uFEFF/, ""),
        encoding: "UTF-8 (容错)",
        hadBom,
      };
    }
  }
}

export function parseChineseNumber(raw: Loose) {
  let s = String(raw ?? "").trim().replace(/[０-９]/g, (ch: Loose) => String(ch.charCodeAt(0) - 0xff10));
  if (/^\d+$/.test(s)) return Number.parseInt(s, 10);
  const digits: Loose = {
    零: 0, 〇: 0, 一: 1, 壹: 1, 二: 2, 两: 2, 贰: 2, 三: 3, 叁: 3, 四: 4, 肆: 4,
    五: 5, 伍: 5, 六: 6, 陆: 6, 七: 7, 柒: 7, 八: 8, 捌: 8, 九: 9, 玖: 9,
  };
  const units: Loose = { 十: 10, 拾: 10, 百: 100, 佰: 100, 千: 1000, 仟: 1000 };
  let total = 0;
  let section = 0;
  let number = 0;
  let any = false;
  for (const ch of s) {
    if (ch in digits) {
      number = digits[ch];
      any = true;
    } else if (ch in units) {
      any = true;
      if (number === 0) number = 1;
      section += number * units[ch];
      number = 0;
    } else if (ch === "万" || ch === "萬") {
      any = true;
      section += number;
      if (section === 0) section = 1;
      total += section * 10000;
      section = 0;
      number = 0;
    } else {
      return Number.NaN;
    }
  }
  if (!any) return Number.NaN;
  return total + section + number;
}

function normalizePath(path: Loose) {
  return String(path ?? "").replace(/\\/g, "/").replace(/\/+/g, "/").replace(/^\/+/, "").replace(/\/+$/, "");
}
function dirname(path: Loose) {
  const p = normalizePath(path);
  const i = p.lastIndexOf("/");
  return i < 0 ? "" : p.slice(0, i);
}
function basename(path: Loose) {
  const p = normalizePath(path);
  const i = p.lastIndexOf("/");
  return i < 0 ? p : p.slice(i + 1);
}
function joinPath(dir: Loose, name: Loose) {
  const d = normalizePath(dir);
  return d ? `${d}/${name}` : name;
}
function stripMdExt(name: Loose) {
  return String(name ?? "").replace(/\.md$/i, "");
}
function stripLeadingSep(s: Loose) {
  return String(s ?? "").replace(/^[\s\u3000:：.、\-）)\]】]+/, "");
}

function readNumberToken(tok: Loose) {
  const normalized = String(tok ?? "").replace(/[０-９]/g, (ch: Loose) => String(ch.charCodeAt(0) - 0xff10));
  if (/^\d+$/.test(normalized)) return Number.parseInt(normalized, 10);
  return parseChineseNumber(tok);
}

let CN_DI_RE = /^第\s*([0-9０-９零〇一二两三四五六七八九十百千万]+)\s*章/;
let CN_NO_DI_RE = /^([0-9０-９]+)\s*章/;
let EN_RE = /^Chapter\s+0*([0-9]+)\b/i;
let PREFACE_RE = /^(序章|前言|引子|楔子)(?=$|[\s\u3000:：])/;

function splitTitleBody(stripped: Loose) {
  const re = /\s{2,}/g;
  let m: Loose;
  while ((m = re.exec(stripped))) {
    if (stripped.slice(m.index).trim() !== "") {
      return { titleText: stripped.slice(0, m.index).trim(), bodyText: stripped.slice(m.index).trimStart() };
    }
  }
  return { titleText: stripped.trim(), bodyText: "" };
}

function shouldRejectNarrative(restRaw: Loose, titleText: Loose) {
  if (/^[\s\u3000:：.、-]/.test(restRaw)) return false;
  const t = String(titleText ?? "").trim();
  if (/^[，。！？、；：,.!?;:]/.test(t)) return true;
  return t.length > 12 || /[。！？；…]$/.test(t);
}

function cleanTitleText(raw: Loose) {
  return stripLeadingSep(String(raw ?? ""))
    .replace(/\s*[（(]\d+\s*[-~—–至]\s*\d+[)）]\s*$/, "")
    .replace(/[_\s]+$/, "")
    .trim();
}
function parseTitleParts(restRaw: Loose) {
  const parts = splitTitleBody(stripLeadingSep(restRaw));
  return { titleText: cleanTitleText(parts.titleText), bodyText: parts.bodyText };
}
function parseMarkerAtStart(content: Loose, isHeading: Loose) {
  let m: Loose;
  if ((m = CN_DI_RE.exec(content)) || (m = CN_NO_DI_RE.exec(content))) {
    const n = readNumberToken(m[1]);
    if (!Number.isFinite(n)) return null;
    const restRaw = content.slice(m[0].length);
    const parts = parseTitleParts(restRaw);
    if (!isHeading && shouldRejectNarrative(restRaw, parts.titleText)) return null;
    return { kind: "cn", number: n, prefaceKind: "", titleText: parts.titleText, bodyText: parts.bodyText, markerStart: 0, markerEnd: m[0].length, prefix: "" };
  }
  if ((m = EN_RE.exec(content))) {
    const n = Number.parseInt(m[1], 10);
    const restRaw = content.slice(m[0].length);
    const parts = parseTitleParts(restRaw);
    if (!isHeading && shouldRejectNarrative(restRaw, parts.titleText)) return null;
    return { kind: "en", number: n, prefaceKind: "", titleText: parts.titleText, bodyText: parts.bodyText, markerStart: 0, markerEnd: m[0].length, prefix: "" };
  }
  if ((m = PREFACE_RE.exec(content))) {
    const restRaw = content.slice(m[0].length);
    const parts = parseTitleParts(restRaw);
    return { kind: "preface", number: 0, prefaceKind: m[1], titleText: parts.titleText, bodyText: parts.bodyText, markerStart: 0, markerEnd: m[0].length, prefix: "" };
  }
  return null;
}

function isPlausibleGluedLine(content: Loose, idx: Loose, restRaw: Loose, parts: Loose) {
  if (idx <= 0) return false;
  const before = content[idx - 1] ?? "";
  const before2 = content[idx - 2] ?? "";
  // 参照常见小说分章项目：正文中的「第N章」提及不能当章节切点。
  // B-08：标记前必须是句末/引号类标点，或至少 2 个连续空白；只有单个空格
  // （如「大家好 第四章 很好看  接下来…」）不算强边界，避免误切正文。
  const punctBoundary = /[。！？!?；;：:”"’'」』）)\]】]/.test(before);
  const spaceBoundary = /[\s\u3000]/.test(before) && /[\s\u3000]/.test(before2);
  if (!punctBoundary && !spaceBoundary) return false;
  if (!parts.titleText || !parts.bodyText) return false;
  if (/^[，。！？、；：,.!?;:]/.test(parts.titleText)) return false;
  if (parts.titleText.length > 40) return false;
  if (/^[，。！？、；：,.!?;:]/.test(restRaw.trim())) return false;
  return true;
}

function findGluedMarker(content: Loose) {
  const candidates: Loose[] = [];
  let re1 = /第\s*([0-9０-９零〇一二两三四五六七八九十百千万]+)\s*章/g;
  let m: Loose;
  while ((m = re1.exec(content))) {
    const idx = m.index;
    if (idx <= 0 || content.slice(0, idx).trim() === "") continue;
    const restRaw = content.slice(idx + m[0].length);
    const parts = splitTitleBody(stripLeadingSep(restRaw));
    if (!isPlausibleGluedLine(content, idx, restRaw, parts)) continue;
    candidates.push({
      kind: "cn",
      number: readNumberToken(m[1]),
      prefaceKind: "",
      titleText: parts.titleText,
      bodyText: parts.bodyText,
      markerStart: idx,
      markerEnd: idx + m[0].length,
    });
  }
  let re2 = /Chapter\s+0*([0-9]+)\b/gi;
  while ((m = re2.exec(content))) {
    const idx = m.index;
    if (idx <= 0 || content.slice(0, idx).trim() === "") continue;
    const restRaw = content.slice(idx + m[0].length);
    const parts = splitTitleBody(stripLeadingSep(restRaw));
    if (!isPlausibleGluedLine(content, idx, restRaw, parts)) continue;
    candidates.push({
      kind: "en",
      number: Number.parseInt(m[1], 10),
      prefaceKind: "",
      titleText: parts.titleText,
      bodyText: parts.bodyText,
      markerStart: idx,
      markerEnd: idx + m[0].length,
    });
  }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.markerStart - b.markerStart);
  return candidates[0];
}

function parseLineMarker(line: Loose) {
  const hm = /^\s{0,3}#{1,6}\s+(.*?)\s*#*\s*$/.exec(line);
  const isHeading = Boolean(hm);
  const contentRaw = hm ? hm[1].trim() : line;
  const leadMatch = /^[\s\u3000]*/.exec(contentRaw);
  const lead = (leadMatch ? leadMatch[0] : "").length;
  const content = contentRaw.slice(lead);
  if (!content) return null;
  const start = parseMarkerAtStart(content, isHeading);
  if (start) return { ...start, prefix: "" };
  if (isHeading) return null;
  const glued = findGluedMarker(content);
  if (!glued) return null;
  return { ...glued, prefix: content.slice(0, glued.markerStart) };
}

function parseVersionHeading(line: Loose) {
  const hm = /^\s{0,3}#{1,6}\s+(.*?)\s*#*\s*$/.exec(line);
  const content = (hm ? hm[1] : line).trim();
  if (!content) return null;
  const m = /^(?:【|\[|（|\()?\s*((?:\d{4}\s*年?\s*)?(?:原版|旧版|新版|修订版|修订|修改版|重制版|精校版|校对版|完结版|正式版)(?:\s*[0-9一二三四五六七八九十]*)?)\s*(?:】|\]|）|\))?\s*[:：]?\s*$/i.exec(content);
  if (!m) return null;
  return m[1].replace(/\s+/g, "");
}

function parseHeadingTitleText(text: Loose) {
  const t = String(text ?? "").trim();
  let m: Loose;
  if ((m = /第\s*([0-9０-９零〇一二两三四五六七八九十百千万]+)\s*章/.exec(t))) {
    const rest = t.slice(m.index + m[0].length);
    return { kind: "cn", number: readNumberToken(m[1]), prefaceKind: "", titleText: cleanTitleText(rest) };
  }
  if ((m = /(?:^|[^0-9０-９第\-~—–至])([0-9０-９]+)\s*章/.exec(t))) {
    const rest = t.slice(m.index + m[0].length);
    return { kind: "cn", number: readNumberToken(m[1]), prefaceKind: "", titleText: cleanTitleText(rest) };
  }
  if ((m = /Chapter\s+0*([0-9]+)\b/i.exec(t))) {
    const rest = t.slice(m.index + m[0].length);
    return { kind: "en", number: Number.parseInt(m[1], 10), prefaceKind: "", titleText: cleanTitleText(rest) };
  }
  if ((m = /(序章|前言|引子|楔子)(?=$|[\s\u3000:：])/.exec(t))) {
    const rest = t.slice(m.index + m[0].length);
    return { kind: "preface", number: 0, prefaceKind: m[1], titleText: cleanTitleText(rest) };
  }
  return null;
}

function hasRangeBatchTitle(stem: Loose) {
  const s = String(stem ?? "");
  return /第?\s*\d+\s*[-~—–至]\s*\d+\s*章/.test(s) || /^[（(]?\d+\s*[-~—–至]\s*\d+[)）]?$/.test(s.trim());
}

function normalizeNameForCompare(s: Loose) {
  return String(s ?? "")
    .replace(/^[\s【[（(《「『]+|[\s】\]）)》」』]+$/g, "")
    .replace(/[\s_\-·:：,，.。]+/g, "");
}

function nameSimilarity(a: Loose, b: Loose) {
  const x = normalizeNameForCompare(a);
  const y = normalizeNameForCompare(b);
  if (x.length < 2 || y.length < 2) return 0;
  if (x === y) return 1;
  const m = x.length;
  const n = y.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      dp[i][j] = x[i - 1] === y[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return (2 * dp[m][n]) / (m + n);
}

function ordinalTitleExtra(rest: Loose) {
  let t = String(rest ?? "").trim();
  const m = /^[（(](.*)[)）]$/.exec(t);
  if (m && m[1].trim()) t = m[1].trim();
  return t.replace(/[\s_]+$/, "").trim();
}

/**
 * 处理「与所属文件夹相似的作品名前缀 + （1）（2）序号」的单章文档名。
 * 例：文件夹「某作品」/+「【某作品】（2）（副标题）.md」→「第2章 副标题.md」。
 * 只接受前缀与所属文件夹名相似度 ≥ 0.65 的情形，不碰普通（1）.md 或无关文件。
 */
function parseFolderOrdinalTitle(stem: Loose, folderName: Loose) {
  if (!folderName) return null;
  const s = String(stem ?? "").trim();
  if (!s) return null;
  const markerRe = /[（(]\s*(\d+)\s*[)）]/g;
  let m: Loose;
  while ((m = markerRe.exec(s))) {
    const num = Number.parseInt(m[1], 10);
    if (!Number.isFinite(num) || num <= 0) continue;
    const before = s.slice(0, m.index).trim();
    if (!before) continue;
    let removed = before;
    let core = before;
    const wrapped = /^([【[（(《「『])(.*)([】\]）)》」』])$/.exec(before);
    if (wrapped) core = wrapped[2].trim();
    if (nameSimilarity(core, folderName) < 0.65) continue;
    const rest = s.slice(m.index + m[0].length).trim();
    return { number: num, titleText: ordinalTitleExtra(rest), removedPrefix: removed };
  }
  return null;
}

let SPECIAL_NUM_SRC = "[0-9０-９零〇一二两三四五六七八九十百千万]+";
let SPECIAL_LABEL_SRC =
  "(?:番外(?:篇)?(?:之)?|前传|外传|后传|续篇|(?:(?:新春|新年|节日|圣诞|情人节|万圣|周年|纪念|特别)?特别篇)|后记|尾声|终章|完本感言|附录|角色介绍|人物介绍|设定集)";

function specialBoundaryOk(after: Loose, label: Loose) {
  if (!after) return true;
  if (/之$/.test(String(label ?? ""))) return true;
  const a = String(after);
  if (/^[\s\u3000:：\-—–_+＋（(]/.test(a)) return true;
  return new RegExp("^" + SPECIAL_NUM_SRC).test(a);
}

function specialLabelAtStart(text: Loose) {
  const t = String(text ?? "").trim();
  if (!t) return null;
  const m = new RegExp("^(" + SPECIAL_LABEL_SRC + ")").exec(t);
  if (!m) return null;
  const label = m[1];
  const after = t.slice(label.length);
  if (!specialBoundaryOk(after, label)) return null;
  return { label, after };
}

function unwrapWholeParen(text: Loose) {
  const t = String(text ?? "").trim();
  if (t.length < 2) return null;
  const open = t[0];
  const close = t[t.length - 1];
  if (!((open === "（" && close === "）") || (open === "(" && close === ")"))) return null;
  let depth = 0;
  for (let i = 0; i < t.length; i += 1) {
    const ch = t[i];
    if (ch === "（" || ch === "(") depth += 1;
    else if (ch === "）" || ch === ")") {
      depth -= 1;
      if (depth < 0) return null;
      if (depth === 0 && i < t.length - 1) return null;
    }
  }
  if (depth !== 0) return null;
  return t.slice(1, -1).trim();
}

/**
 * 把去掉相似作品名前缀后的剩余部分规范为特殊篇目标题：
 * - 「番外二 沈妙的应酬（tag）」保持「番外N 副标题」；
 * - 「番外（1）旧标题」→「番外1 旧标题」；「番外三——旧标题」→「番外三 旧标题」；
 * - 「（番外篇一 副标题）」去掉整题外层括号；支持外传/前传/后传/续篇/特别篇/后记/尾声等。
 */
function normalizeSpecialTitleText(rest: Loose) {
  let t = String(rest ?? "").trim();
  if (!t) return null;
  const inner = unwrapWholeParen(t);
  if (inner !== null && specialLabelAtStart(inner)) t = inner;
  if (!specialLabelAtStart(t)) return null;
  t = t.replace(
    new RegExp(
      "^((?:番外(?:篇)?|前传|外传|后传|续篇|(?:(?:新春|新年|节日|圣诞|情人节|万圣|周年|纪念|特别)?特别篇)))\\s*[（(]\\s*(" +
        SPECIAL_NUM_SRC +
        ")\\s*[)）]\\s*"
    ),
    (all: Loose, label: Loose, num: Loose, offset: Loose, str: Loose) => {
      const next = str.slice(offset + all.length);
      return label + num + (next ? " " : "");
    }
  );
  t = t.replace(
    new RegExp(
      "^((?:番外(?:篇)?(?:之)?|前传|外传|后传|续篇|(?:(?:新春|新年|节日|圣诞|情人节|万圣|周年|纪念|特别)?特别篇)|后记|尾声|终章|完本感言|附录|角色介绍|人物介绍|设定集)(?:" +
        SPECIAL_NUM_SRC +
        ")?)\\s*[:：\\-—–_]+\\s*"
    ),
    "$1 "
  );
  t = t.replace(/[\s\u3000]+/g, " ").trim();
  return t;
}

function parseFolderSpecialTitle(stem: Loose, folderName: Loose) {
  if (!folderName) return null;
  const s = String(stem ?? "").trim();
  if (!s) return null;
  const positions = new Set<number>();
  const tokenRe = new RegExp(SPECIAL_LABEL_SRC, "g");
  let m: Loose;
  while ((m = tokenRe.exec(s))) positions.add(m.index);
  for (let i = 1; i < s.length; i += 1) {
    if (s[i] === "（" || s[i] === "(") positions.add(i);
  }
  const ordered = [...positions].sort((a, b) => a - b);
  for (const idx of ordered) {
    if (idx <= 0) continue;
    const prefix = s.slice(0, idx).trim();
    const rest = s.slice(idx).trim();
    if (!prefix || !rest) continue;
    let core = prefix.replace(/[\s_\-—–:：]+$/, "").trim();
    const wrapped = /^([【[（(《「『])(.*)([】\]）)》」』])$/.exec(core);
    if (wrapped) core = wrapped[2].trim();
    if (nameSimilarity(core, folderName) < 0.65) continue;
    const title = normalizeSpecialTitleText(rest);
    if (!title) continue;
    return {
      kind: "special",
      number: null,
      prefaceKind: "",
      titleText: "",
      specialTitle: title,
      removedPrefix: prefix,
    };
  }
  return null;
}

function specialIdentityFromText(text: Loose) {
  let t = String(text ?? "").trim();
  if (!t) return null;
  const inner = unwrapWholeParen(t);
  if (inner !== null && specialLabelAtStart(inner)) t = inner;
  const lm = specialLabelAtStart(t);
  if (!lm) return null;
  let after = lm.after;
  let numText = "";
  let nm: Loose;
  if ((nm = new RegExp("^[（(]\\s*(" + SPECIAL_NUM_SRC + ")\\s*[)）]").exec(after))) {
    numText = nm[1];
    after = after.slice(nm[0].length);
  } else if ((nm = new RegExp("^(" + SPECIAL_NUM_SRC + ")").exec(after))) {
    numText = nm[1];
    after = after.slice(nm[0].length);
  }
  const key = lm.label;
  return { key, number: numText ? readNumberToken(numText) : null };
}

function sameSpecialIdentity(finalTitle: Loose, rawLine: Loose) {
  const a = specialIdentityFromText(finalTitle);
  const b = specialIdentityFromText(rawLine);
  if (!a || !b) return false;
  if (a.key !== b.key) return false;
  return a.number === b.number;
}

function isDownloaderHeader(paragraph: Loose) {
  const t = String(paragraph ?? "").trim();
  // B-09：整段加粗不再无条件当下载器页眉；作者话本身必须保留，避免把 **作者的话** 等删掉。
  if (/^\*\*[^*]+\*\*$/.test(t)) {
    if (/^\*\*\s*(?:作者的话|作者有话|作者有话说|作者PS|PS)\s*(?:[:：].*)?\*\*$/.test(t)) return false;
    if (/作者|书名|下载|首发|网址|版权|www\.|https?:|小说|网站/i.test(t)) return true;
  }
  if (/^【[^】]+】/.test(t) && /作者\s*[:：]/.test(t)) return true;
  return false;
}

let PURE_DECOR_LINE_RE = /^[\s\u3000\-—–―─━_=*＊~～·•\\/|]+$/;
let DIVIDER_WORD_STRIP_RE = /[\s\u3000\-—–―─━_=*＊~～·•\\/|:：.。!！?？,，;；<>《》「」『』【】[\]（）()]/g;
let BODY_DIVIDER_WORD_RE = /^(?:以下正文|进入正文|开始正文|正文分界线?|正文分割线?|正文开始|正文结束|正文)$/;
let AUTHOR_NOTE_HINT_RE = /作者的话|作者有话|作者\s*[:：]|作者PS|PS\s*[:：]|请假条|请假|上架感言|完本感言|新书|通知|公告|求票|求收藏|求推荐|求月票|求订阅|打赏|月票|推荐票|订阅|加更|爆肝|断更|停更|恢复更新|更新说明|码字|存稿|更新|下一章|下一?章|这一章|这章|本章|上一章|评论区|投票|感谢|谢谢|抱歉|不好意思|兄弟|老哥|读者|大家|各位/g;

function dividerCoreText(line: Loose) {
  return String(line ?? "").replace(DIVIDER_WORD_STRIP_RE, "");
}

function isExplicitBodyDividerLine(line: Loose) {
  const raw = String(line ?? "").trim();
  if (!raw) return false;
  const core = dividerCoreText(raw);
  return core !== "" && BODY_DIVIDER_WORD_RE.test(core);
}

function isBodyDividerLine(line: Loose) {
  const raw = String(line ?? "").trim();
  if (!raw) return false;
  if (isExplicitBodyDividerLine(raw)) return true;
  if (PURE_DECOR_LINE_RE.test(raw)) return raw.replace(/\s+/g, "").length >= 3;
  return false;
}

function isMarkdownHrLine(line: Loose) {
  return /^ {0,3}(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/.test(String(line ?? ""));
}

function isRenameRemovableDivider(line: Loose) {
  // B-10：合法 Markdown 水平分隔线（--- / *** / ___）保留，只清模板装飾线。
  return isBodyDividerLine(line) && !isMarkdownHrLine(line);
}

function looksLikeAuthorNotePrefix(lines: Loose) {
  const text = lines.map((l: Loose) => String(l ?? "")).join("\n").trim();
  if (!text) return false;
  const eff = text.replace(/[\s\u3000]/g, "");
  if (eff.length < 8 || eff.length > 1600) return false;
  const matches = text.match(AUTHOR_NOTE_HINT_RE) || [];
  const unique = new Set(matches).size;
  const strong = /作者的话|作者有话|作者\s*[:：]|请假条|上架感言|更新说明|这一章|这章|下一章|求票|求月票|求订阅|求推荐|加更|爆肝|评论区|恢复更新/.test(text);
  if (!strong) return false;
  if (unique < 2 && !/作者的话|作者有话|作者\s*[:：]|请假条|上架感言|更新说明/.test(text)) return false;
  const dialogueChars = (text.match(/[「」『』“”"]/g) || []).length;
  if (dialogueChars >= 8) return false;
  return true;
}

/**
 * 识别「首个章节标题前 = 作者的话 + 正文分界线」的前言结构（参照 zh-chapter-splitter / DeShelf / DSH 的前言与作者注处理思路）。
 * - 最后一条非空前言行必须是正文分界线：显式「正文/正文开始/正文分界线/正文分割线」等（可夹杂横线或星号），
 *   或普通装饰分割线 + 前言具备明显作者话/更新说明特征；
 * - 该前言不生成第0章，而是并入第一章正文开头（分界线作为残留清理）。
 */
function detectAuthorNotePrefix(lines: Loose) {
  if (!Array.isArray(lines) || lines.length < 2) return null;
  let markerLineIndex = -1;
  let marker: Loose = null;
  for (let i = 0; i < lines.length; i += 1) {
    const m = parseLineMarker(lines[i]);
    if (m) {
      markerLineIndex = i;
      marker = m;
      break;
    }
  }
  if (markerLineIndex <= 0 || !marker) return null;
  const preIdx: number[] = [];
  for (let i = 0; i < markerLineIndex; i += 1) {
    if (String(lines[i] ?? "").trim() !== "") preIdx.push(i);
  }
  if (preIdx.length < 2) return null;
  const dividerIdx = preIdx[preIdx.length - 1];
  const dividerLine = lines[dividerIdx];
  if (!isBodyDividerLine(dividerLine)) return null;
  const contentLines = preIdx.filter((i) => i !== dividerIdx).map((i) => lines[i]);
  if (contentLines.length === 0) return null;
  const eff = contentLines.join("").replace(/[\s\u3000]/g, "");
  if (eff.length < 2) return null;
  const explicit = isExplicitBodyDividerLine(dividerLine);
  if (!explicit && !looksLikeAuthorNotePrefix(contentLines)) return null;
  return { markerLineIndex, marker };
}

function residueKind(paragraph: Loose) {
  const t = String(paragraph ?? "").trim();
  if (!t) return "";
  if (/^\d+$/.test(t)) return "isolatedNumbers";
  if (/^(?:white|horizontal)$/i.test(t)) return "styleWords";
  if (/^Include\s+(?:front\/back|front|back)\s+template$/i.test(t)) return "templateInstructions";
  if (/^\d{4}年\d{1,2}月\d{1,2}日(?:凌晨|早上|上午|中午|下午|晚上)?\d{1,2}[点时時]\d{1,2}分?$/.test(t)) return "timestamps";
  if (isBodyDividerLine(t)) return "separators";
  return "";
}

function buildParagraphs(lines: Loose, cleanup: Loose, leadingDownloader: Loose, noHardJoin: Loose = false) {
  const rawParas: string[] = [];
  let cur = "";
  let joinNext = false;
  const flush = () => {
    if (cur !== "") rawParas.push(cur);
    cur = "";
    joinNext = false;
  };
  for (const rawLine of lines) {
    if (String(rawLine ?? "").trim() === "") {
      flush();
      continue;
    }
    const cont = !noHardJoin && / {2,}$/.test(String(rawLine));
    const text = String(rawLine).replace(/^[\s\u3000]+/, "").replace(/[\s\u3000]+$/, "");
    if (!text) {
      flush();
      continue;
    }
    if (joinNext && cur !== "") cur += text;
    else {
      flush();
      cur = text;
    }
    joinNext = cont;
  }
  flush();
  const cleaned: string[] = [];
  let atStart = leadingDownloader;
  for (const p of rawParas) {
    if (atStart && cleaned.length === 0 && isDownloaderHeader(p)) {
      cleanup.downloaderHeaders += 1;
      continue;
    }
    const kind = residueKind(p);
    if (kind) {
      cleanup[kind] += 1;
      continue;
    }
    cleaned.push(p);
  }
  return cleaned;
}

function stripFrontmatterLines(lines: Loose, cleanup: Loose) {
  if (lines.length === 0 || lines[0].trim() !== "---") return lines;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === "---" || lines[i].trim() === "...") {
      cleanup.frontmatterLines += i + 1;
      return lines.slice(i + 1);
    }
  }
  return lines;
}

function sameIdentity(a: Loose, b: Loose) {
  if (!a || !b) return false;
  if (a.kind === "preface" || (a.kind === "cn" && a.number === 0)) {
    const ca = prefaceCategory(a);
    const cb = prefaceCategory(b);
    return cb !== "" && ca === cb && (b.kind === "preface" || (b.kind === "cn" && b.number === 0));
  }
  return a.kind === b.kind && a.number === b.number;
}

function prefaceCategory(marker: Loose) {
  if (marker.kind === "preface") {
    return marker.prefaceKind === "前言" ? "前言" : "序章";
  }
  if (marker.kind === "cn" && marker.number === 0) {
    const t = String(marker.titleText ?? "").trim();
    if (/^前言(?=$|[\s\u3000:：])/.test(t)) return "前言";
    return "序章";
  }
  return "";
}

function prefaceExtra(marker: Loose) {
  if (marker.kind === "preface") return String(marker.titleText ?? "").trim();
  if (marker.kind === "cn" && marker.number === 0) {
    const t = String(marker.titleText ?? "").trim();
    const m = /^(序章|前言|引子|楔子)(?=$|[\s\u3000:：])\s*[:：]?\s*(.*)$/.exec(t);
    return m ? m[2].trim() : t;
  }
  return "";
}

function formatTitle(marker: Loose, titleText: Loose, version: Loose) {
  let base = "";
  let extra = "";
  if (marker.kind === "special") {
    base = String(marker.specialTitle ?? "").trim();
    extra = "";
  } else if (marker.kind === "preface" || (marker.kind === "cn" && marker.number === 0)) {
    const cat = prefaceCategory(marker);
    base = `第0章 ${cat || "序章"}`;
    if (marker.kind === "preface") extra = String(titleText ?? "").trim();
    else extra = prefaceExtra({ ...marker, titleText: titleText || marker.titleText });
  } else if (marker.kind === "en") {
    base = `Chapter ${marker.number}`;
    extra = stripLeadingSep(titleText).trim();
  } else {
    base = `第${marker.number}章`;
    extra = stripLeadingSep(titleText).trim();
  }
  let title = base + (extra ? ` ${extra}` : "");
  if (version) title += `（${version}）`;
  return title;
}

function splitRawPages(lines: Loose, cleanup: Loose) {
  const pages: Loose[] = [];
  let opening: Loose = null;
  let current: Loose = null;
  let currentVersion = "";
  const getOpening = () => {
    if (!opening) opening = { kind: "untitled", number: null, prefaceKind: "", titleText: "", bodyLines: [], version: "", marker: null };
    return opening;
  };
  const appendBody = (s: Loose) => {
    if (current) current.bodyLines.push(s);
    else getOpening().bodyLines.push(s);
  };
  const freshLines = stripFrontmatterLines(lines, cleanup);
  for (const line of freshLines) {
    const version = parseVersionHeading(line);
    const marker = parseLineMarker(line);
    if (marker) {
      if (marker.prefix && marker.prefix.trim() !== "") appendBody(marker.prefix.replace(/[\s\u3000]+$/, ""));
      if (current && sameIdentity(current.marker, marker) && !String(current.titleText ?? "").trim()) {
        const hasBody = current.bodyLines.some((l: Loose) => String(l).trim() !== "");
        if (!hasBody && String(marker.titleText ?? "").trim()) {
          current.titleText = marker.titleText;
          if (marker.bodyText) current.bodyLines.push(marker.bodyText);
          continue;
        }
        if (!hasBody && !String(marker.titleText ?? "").trim()) continue;
      }
      if (current) pages.push(current);
      current = {
        kind: marker.kind,
        number: marker.number,
        prefaceKind: marker.prefaceKind,
        titleText: marker.titleText,
        bodyLines: [],
        version: currentVersion,
        marker,
      };
      if (marker.bodyText) current.bodyLines.push(marker.bodyText);
      continue;
    }
    if (version) {
      currentVersion = version;
      cleanup.versionHeadings += 1;
      continue;
    }
    if (String(line ?? "").trim() === "") {
      if (current) current.bodyLines.push("");
      else if (opening) opening.bodyLines.push("");
      continue;
    }
    appendBody(line);
  }
  if (current) pages.push(current);
  if (opening) pages.unshift(opening);
  return pages;
}

function resolvePages(rawPages: Loose, sourcePath: Loose, cleanup: Loose, baseKey: Loose, suggestions: Loose, noHardJoin: Loose = false, authorNoteOpening: Loose = false) {
  // baseKey 用于区分任务 id；suggestions 是 taskId -> title
  const resolved: Loose[] = [];
  const sourceNameInfo = parseHeadingTitleText(stripMdExt(basename(sourcePath)));
  let pendingFrontParas: string[] = [];
  for (let rawIndex = 0; rawIndex < rawPages.length; rawIndex += 1) {
    const raw = rawPages[rawIndex];
    if (raw.kind === "untitled") {
      const paragraphs = buildParagraphs(raw.bodyLines, cleanup, true, noHardJoin);
      if (paragraphs.length === 0) continue;
      if (authorNoteOpening) {
        pendingFrontParas = paragraphs.slice();
        continue;
      }
      resolved.push({
        rawIndex,
        kind: "untitled",
        number: 0,
        marker: { kind: "preface", number: 0, prefaceKind: "序章", titleText: "" },
        titleText: "",
        paragraphs,
        version: raw.version || "",
        baseTitle: "第0章 序章",
        titleSource: "untitled",
        needsAiTitle: false,
        taskId: "",
      });
      continue;
    }
    const paragraphs = buildParagraphs(raw.bodyLines, cleanup, false, noHardJoin);
    let titleText = String(raw.titleText ?? "").trim();
    if (!titleText) {
      // 正文开头残留同章标题行：取标题并移除该行
      if (paragraphs.length > 0) {
        const p0 = parseMarkerAtStart(paragraphs[0].trim(), false);
        if (p0 && p0.titleText && sameIdentity(raw.marker, p0)) {
          titleText = p0.titleText;
          paragraphs.shift();
          if (p0.bodyText) paragraphs.unshift(p0.bodyText);
        }
      }
    }
    if (pendingFrontParas.length > 0) {
      paragraphs.unshift(...pendingFrontParas);
      pendingFrontParas = [];
    }
    let titleSource = titleText ? "source" : "";
    const isPreface = raw.kind === "preface" || (raw.kind === "cn" && raw.number === 0);
    const hasNumberedTitle = !isPreface && (raw.kind === "cn" || raw.kind === "en");
    if (hasNumberedTitle && !titleText && sourceNameInfo && sameIdentity(raw.marker, sourceNameInfo) && String(sourceNameInfo.titleText ?? "").trim()) {
      titleText = sourceNameInfo.titleText;
      titleSource = "filename";
    }
    const taskId = `${baseKey}#${rawIndex}`;
    if (hasNumberedTitle && !titleText && suggestions && String(suggestions[taskId] ?? "").trim()) {
      titleText = String(suggestions[taskId]).trim();
      titleSource = "ai";
    }
    const needsAiTitle = Boolean(hasNumberedTitle && !titleText);
    const marker = raw.marker;
    const baseTitle = formatTitle(marker, titleText, raw.version || "");
    resolved.push({
      rawIndex,
      kind: raw.kind,
      number: raw.number,
      marker,
      titleText,
      paragraphs,
      version: raw.version || "",
      baseTitle,
      titleSource,
      needsAiTitle,
      taskId: hasNumberedTitle ? taskId : "",
    });
  }
  return resolved;
}

function findFrontmatterEnd(lines: Loose) {
  if (lines.length > 0 && lines[0].trim() === "---") {
    for (let i = 1; i < lines.length; i += 1) {
      if (lines[i].trim() === "---" || lines[i].trim() === "...") return i;
    }
  }
  return -1;
}

function skipResult(sourcePath: Loose, common: Loose, cleanup: Loose, reason: Loose): Loose {
  return {
    mode: "skip",
    sourcePath: normalizePath(sourcePath),
    encoding: common.encoding,
    hadBom: common.hadBom,
    hadCr: common.hadCr,
    reason,
    anomalies: [],
    cleanup: { ...cleanup },
    sourceText: common.sourceText
  };
}

function resolveSourceNameInfo(sourcePath: Loose, folderName: Loose) {
  const sourceStem = stripMdExt(basename(sourcePath));
  let nameInfo: Loose = parseHeadingTitleText(sourceStem);
  const folderSpecial = !nameInfo ? parseFolderSpecialTitle(sourceStem, folderName) : null;
  const folderOrdinal = !nameInfo && !folderSpecial ? parseFolderOrdinalTitle(sourceStem, folderName) : null;
  if (!nameInfo && folderSpecial) nameInfo = folderSpecial;
  if (!nameInfo && folderOrdinal) {
    nameInfo = {
      kind: "cn",
      number: folderOrdinal.number,
      prefaceKind: "",
      titleText: folderOrdinal.titleText
    };
  }
  return { sourceStem, nameInfo, folderSpecial, folderOrdinal };
}

function detectRenameHeading(lines: Loose, frontmatterEnd: Loose, folderSpecial: Loose, folderOrdinal: Loose) {
  let h1Index = -1;
  let h1Info: Loose = null;
  let firstContentIndex = -1;
  for (let i = frontmatterEnd + 1; i < lines.length; i += 1) {
    if (lines[i].trim() === "") continue;
    firstContentIndex = i;
    const hm = /^\s{0,3}#{1,6}\s+(.*?)\s*#*\s*$/.exec(lines[i]);
    if (hm) h1Index = i;
    break;
  }
  if (h1Index >= 0) {
    const h1m = /^\s{0,3}#{1,6}\s+(.*?)\s*#*\s*$/.exec(lines[h1Index]);
    const content = (h1m ? h1m[1] : "").trim();
    h1Info = parseHeadingTitleText(content);
  } else if (firstContentIndex >= 0) {
    // 许多下载稿首行是纯文本章节标题（无 #），命名模式同样把它当作 H1 候选并规范化。
    const rawFirst = lines[firstContentIndex].trim();
    if (rawFirst && !rawFirst.startsWith("#")) {
      const firstMarker = parseMarkerAtStart(rawFirst, false);
      if (firstMarker) {
        h1Info = firstMarker;
        h1Index = firstContentIndex;
      } else if (folderOrdinal) {
        // 文件首行仅是旧序号（如「（2）」）时，把它当作旧标题行替换，不在正文里重复保留。
        const oldOrd = /^[（(]\s*(\d+)\s*[)）]\s*$/.exec(rawFirst);
        if (oldOrd && Number.parseInt(oldOrd[1], 10) === folderOrdinal.number) h1Index = firstContentIndex;
      } else if (folderSpecial && sameSpecialIdentity(folderSpecial.specialTitle, rawFirst)) {
        // 首行是旧特殊篇目标题（如「番外（2）沈妙的应酬」「番外三——被删除的记录」）时替换为规范 H1。
        h1Index = firstContentIndex;
      }
    }
  }
  return { h1Index, h1Info };
}

function analyzeSplitSource(sourcePath: Loose, common: Loose, cleanup: Loose, rawPages: Loose, suggestions: Loose, uniformTrailingSpaces: Loose, hasAuthorNoteOpening: Loose): Loose {
  const pages = resolvePages(rawPages, sourcePath, cleanup, `${sourcePath}:split`, suggestions, uniformTrailingSpaces, hasAuthorNoteOpening);
  // 来源元数据 + 异常
  const anomalies: string[] = [];
  const cleanupCounts = { ...cleanup };
  const numbers: Loose[] = [];
  for (const p of pages) {
    if (p.kind === "cn" || p.kind === "en") {
      if (p.number && p.number > 0) numbers.push(p.number);
      if (p.needsAiTitle) anomalies.push(`第${p.number}章缺少标题文字，已保留「${p.baseTitle}」（可在预览中勾选 AI 辅助补全）`);
    }
  }
  // 重复章号
  const counts: Loose = {};
  for (const n of numbers) counts[n] = (counts[n] || 0) + 1;
  const dupNums = Object.keys(counts).filter((k: Loose) => counts[k] > 1).map(Number).sort((a, b) => a - b);
  if (dupNums.length > 0) anomalies.push(`重复章号：${dupNums.map((n) => n).join("、")}（已按出现顺序全部保留）`);
  // 缺号（按数值范围检查）
  if (numbers.length > 0) {
    const uniq = [...new Set(numbers)].sort((a, b) => a - b);
    const missing: number[] = [];
    const min = uniq[0];
    const max = uniq[uniq.length - 1];
    for (let n = min; n <= max; n += 1) if (!uniq.includes(n)) missing.push(n);
    if (missing.length > 0) anomalies.push(`缺号：${missing.join("、")}（未擅自增补）`);
  }
  const expectedBodyChars = pages.map((p: Loose) => p.paragraphs.join("\n\n")).join("\n\n").replace(/\s+/g, "");
  const sourceComparableText = common.sourceText.replace(/\s+/g, "");
  return {
    mode: "split",
    sourcePath: normalizePath(sourcePath),
    encoding: common.encoding,
    hadBom: common.hadBom,
    hadCr: common.hadCr,
    pages,
    anomalies,
    cleanup: cleanupCounts,
    sourceComparableText,
    expectedBodyChars,
    sourceText: common.sourceText,
    rawTitleTasks: pages
      .filter((p: Loose) => p.needsAiTitle)
      .map((p: Loose) => ({
        id: p.taskId,
        sourcePath: normalizePath(sourcePath),
        pageIndex: p.rawIndex,
        kind: "title",
        number: p.number,
        marker: p.kind === "en" ? `Chapter ${p.number}` : `第${p.number}章`,
        snippet: p.paragraphs.slice(0, 2).join("\n").slice(0, 1200)
      }))
  };
}

function analyzeSource(sourcePath: Loose, file: Loose, suggestions: Loose, cleanup: Loose): Loose {
  let decoded: Loose;
  if (typeof file.text === "string") {
    decoded = { text: file.text.replace(/^\uFEFF/, ""), encoding: "UTF-8", hadBom: false };
  } else {
    decoded = decodeSourceBytes(file.bytes);
  }
  const hadBom = Boolean(decoded.hadBom);
  const normalized = normalizeLineEndings(decoded.text);
  const hadCr = /\r/.test(decoded.text);
  const common = { encoding: decoded.encoding, hadBom, hadCr, sourceText: normalized };
  cleanup.frontmatterLines = cleanup.frontmatterLines || 0;
  const lines = normalized.split("\n");
  const nonBlankLines = lines.filter((l: Loose) => l.trim() !== "");
  const trailingTwoCount = nonBlankLines.filter((l: Loose) => / {2,}$/.test(l)).length;
  const uniformTrailingSpaces = nonBlankLines.length >= 3 && trailingTwoCount / nonBlankLines.length >= 0.8;
  const fmClose = findFrontmatterEnd(lines);
  const detectLines = fmClose >= 0 ? lines.slice(fmClose + 1) : lines;
  const detectOffset = fmClose >= 0 ? fmClose + 1 : 0;
  const detectedNote = detectAuthorNotePrefix(detectLines);
  const authorNotePrefix = detectedNote
    ? { markerLineIndex: detectedNote.markerLineIndex + detectOffset, marker: detectedNote.marker }
    : null;
  const rawPages = splitRawPages(lines, cleanup);
  const markerPages = rawPages.filter((p: Loose) => p.kind !== "untitled");
  const hasAuthorNoteOpening = Boolean(authorNotePrefix && markerPages.length >= 1);
  const folderName = basename(dirname(sourcePath));
  const { sourceStem, nameInfo, folderSpecial, folderOrdinal } = resolveSourceNameInfo(sourcePath, folderName);
  const firstRaw = rawPages[0];
  let hasRealOpening = false;
  if (firstRaw && firstRaw.kind === "untitled") {
    const tmpClean = createEmptyCleanup();
    hasRealOpening = buildParagraphs(firstRaw.bodyLines, tmpClean, true).length > 0;
  }
  const needRename = !(markerPages.length >= 2 || (markerPages.length >= 1 && hasRealOpening && !hasAuthorNoteOpening));
  if (!needRename) {
    return analyzeSplitSource(sourcePath, common, cleanup, rawPages, suggestions, uniformTrailingSpaces, hasAuthorNoteOpening);
  }

  // 命名规范化模式：仅检查文件名 / H1 标题
  const frontmatterEnd = findFrontmatterEnd(lines);
  let { h1Index, h1Info } = detectRenameHeading(lines, frontmatterEnd, folderSpecial, folderOrdinal);
  let authorNoteTitleIndex = -1;
  if (h1Index < 0 && authorNotePrefix && markerPages.length === 1) {
    // 标题前为作者的话 + 正文分界线：单章文档按标题行重构为 H1 + 作者话 + 正文，不拆第0章。
    authorNoteTitleIndex = authorNotePrefix.markerLineIndex;
    if (!h1Info) h1Info = authorNotePrefix.marker;
  }
  if (hasRangeBatchTitle(sourceStem) && !nameInfo) {
    return skipResult(sourcePath, common, cleanup, "章节区间批量文件（如 571-575 / 第1-3章），保持原名不动");
  }
  if (!h1Info && !nameInfo && markerPages.length === 0) {
    return skipResult(sourcePath, common, cleanup, "未识别到章节标题（不是按章独立文档），保持原名不动");
  }
  if (markerPages.length === 1 && !h1Info && !nameInfo) {
    h1Info = markerPages[0].marker;
  }
  let marker: Loose = h1Info || nameInfo;
  if (!marker) {
    return skipResult(sourcePath, common, cleanup, "未识别到章节标题，保持原名不动");
  }
  let titleText = String(marker.titleText ?? "").trim();
  if (!titleText && h1Info && nameInfo && sameIdentity(h1Info, nameInfo) && String(nameInfo.titleText ?? "").trim()) {
    titleText = nameInfo.titleText;
    marker = { ...marker, titleText: nameInfo.titleText };
  }
  if (!titleText && !h1Info && nameInfo) {
    // 用文件名补 H1
    titleText = nameInfo.titleText;
  }
  if (!h1Info && !nameInfo) {
    return skipResult(sourcePath, common, cleanup, "无法确定章节标题，保持原名不动");
  }
  const baseTitle = formatTitle(marker, titleText, "");
  const bodyStartLine = frontmatterEnd + 1;
  const dividerCleanupCount = lines.slice(bodyStartLine).filter((l: Loose, offset: number) => {
    if (authorNoteTitleIndex >= 0) {
      return bodyStartLine + offset < authorNoteTitleIndex ? isBodyDividerLine(l) : isRenameRemovableDivider(l);
    }
    return isRenameRemovableDivider(l);
  }).length;
  if (dividerCleanupCount > 0) cleanup.separators = (cleanup.separators || 0) + dividerCleanupCount;
  const linesCopy = lines.slice();
  return {
    mode: "rename",
    sourcePath: normalizePath(sourcePath),
    encoding: common.encoding,
    hadBom: common.hadBom,
    hadCr: common.hadCr,
    baseTitle,
    titleText,
    marker,
    h1Index,
    authorNoteTitleIndex,
    frontmatterEnd,
    lines: linesCopy,
    anomalies: [],
    cleanup: { ...cleanup },
    sourceText: common.sourceText,
    sourceComparableText: common.sourceText.replace(/\s+/g, ""),
    buildContent: null
  };
}

function buildRenameContent(analysis: Loose, finalTitle: Loose) {
  const lines = analysis.lines.slice();
  const fmEnd = analysis.frontmatterEnd ?? -1;
  const authorNoteTitleIndex = analysis.authorNoteTitleIndex ?? -1;
  const filterDividers = (arr: Loose[]) => arr.filter((l: Loose) => !isRenameRemovableDivider(l));
  if (authorNoteTitleIndex >= 0) {
    const insertAt = fmEnd >= 0 ? fmEnd + 1 : 0;
    const prefix = lines.slice(0, insertAt);
    // 作者话与标题之间的分界线按作者话分隔处理（含 *** 等），标题后的正文保留合法 Markdown 分隔线。
    const before = lines.slice(insertAt, authorNoteTitleIndex).filter((l: Loose) => !isBodyDividerLine(l));
    const after = filterDividers(lines.slice(authorNoteTitleIndex + 1));
    while (before.length > 0 && before[0].trim() === "") before.shift();
    while (before.length > 0 && before[before.length - 1].trim() === "") before.pop();
    while (after.length > 0 && after[0].trim() === "") after.shift();
    const out: Loose[] = [...prefix, `# ${finalTitle}`, ""];
    if (before.length > 0) out.push(...before, "");
    out.push(...after);
    return out.join("\n");
  }
  let outLines = lines.slice();
  if (analysis.h1Index >= 0) {
    outLines[analysis.h1Index] = `# ${finalTitle}`;
    const next = outLines[analysis.h1Index + 1];
    if (next !== undefined && next.trim() !== "") outLines.splice(analysis.h1Index + 1, 0, "");
  } else {
    const insertAt = fmEnd >= 0 ? fmEnd + 1 : 0;
    const prefix = outLines.slice(0, insertAt);
    let rest = outLines.slice(insertAt);
    while (rest.length > 0 && rest[0].trim() === "") rest.shift();
    outLines = [...prefix, `# ${finalTitle}`, "", ...rest];
  }
  const fmPrefix = fmEnd >= 0 ? outLines.slice(0, fmEnd + 1) : [];
  const bodyPart = fmEnd >= 0 ? outLines.slice(fmEnd + 1) : outLines;
  return [...fmPrefix, ...filterDividers(bodyPart)].join("\n");
}

function buildSplitContent(finalTitle: Loose, paragraphs: Loose) {
  const body = paragraphs.join("\n\n");
  if (!body) return `# ${finalTitle}\n`;
  return `# ${finalTitle}\n\n${body}\n`;
}

function filenameSafe(title: Loose) {
  return String(title ?? "")
    .replace(/[\\/:*?"<>|]/g, "_")
    .replace(/[\s\u3000]+$/g, "")
    .replace(/[.]+$/g, "");
}

function titlePath(dir: Loose, title: Loose) {
  return joinPath(dir, `${filenameSafe(title)}.md`);
}

function reserveTitle(dir: Loose, baseTitle: Loose, usedPaths: Loose, sourcePath: Loose, allowSelfSource: Loose) {
  const safeBase = filenameSafe(baseTitle);
  let n = 1;
  while (n < 10000) {
    const title = n === 1 ? safeBase : `${safeBase}（${n}）`;
    const path = titlePath(dir, title);
    const pathKey = path.toLowerCase();
    const isSelf = allowSelfSource && path === sourcePath;
    if ((isSelf || !usedPaths.has(pathKey)) && (path !== sourcePath || allowSelfSource)) {
      return { title, path };
    }
    n += 1;
  }
  return { title: safeBase, path: titlePath(dir, safeBase) };
}

function allowedSpecialTitle(s: Loose) {
  const str = String(s ?? "");
  const m = new RegExp("^(" + SPECIAL_LABEL_SRC + ")").exec(str);
  if (!m) return false;
  const label = m[1];
  let rest = str.slice(label.length);
  if (/之$/.test(label)) return true;
  if (rest === "") return true;
  if (/^[（(]\d+[)）]$/.test(rest)) return true; // 同名冲突后缀（2）
  if (new RegExp("^" + SPECIAL_NUM_SRC + "$").test(rest)) return true;
  if (/^[+＋]/.test(rest)) return true;
  if (new RegExp("^(?:" + SPECIAL_NUM_SRC + ")?[（(]").test(rest)) return true;
  if (new RegExp("^(?:" + SPECIAL_NUM_SRC + ")?[\\s]\\S").test(rest)) return true;
  return false;
}

function allowedFileName(stem: Loose) {
  const s = String(stem ?? "");
  if (/[\\/:*?"<>|]/.test(s)) return false;
  return (
    /^(?:第\d+章|第0章 (?:序章|前言)|Chapter \d+)(?:（\d+）)*(?: .+)?$/.test(s) || allowedSpecialTitle(s)
  );
}

function isSubstantiveParagraph(p: Loose) {
  const compact = String(p ?? "").replace(/\s+/g, "");
  const proseCount = (compact.match(/[A-Za-z0-9０-９\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF]/g) || []).length;
  return compact.length >= 12 && proseCount >= 6;
}

function claimPlanPath(rawPath: Loose, path: Loose, seenPaths: Loose, errors: string[]) {
  const key = path.toLowerCase();
  if (seenPaths.has(key)) errors.push(`目标文件名重复：${rawPath}`);
  seenPaths.add(key);
}

function validateSplitOutput(op: Loose, out: Loose, seenPaths: Loose, errors: string[]) {
  const path = normalizePath(out.path);
  claimPlanPath(out.path, path, seenPaths, errors);
  const stem = stripMdExt(basename(path));
  if (!allowedFileName(stem)) errors.push(`命名校验失败：${out.path} 不符合「第N章 标题」/「第0章 序章/前言」/「Chapter N」格式`);
  const content = String(out.content ?? "");
  if (content.charCodeAt(0) === 0xfeff) errors.push(`BOM 校验失败：${out.path}`);
  if (content.includes("\r")) errors.push(`换行校验失败：${out.path} 含 CR/CRLF`);
  const lines = content.split("\n");
  if (lines[0] !== `# ${stem}`) errors.push(`一致性校验失败：${out.path} 的 H1 与文件名不一致`);
  // B-11：正文里以「# 」开头的普通文本行是合法内容，不再按 H1 数量报错；
  // 首行 H1 已由上一行单独校验。
  const body = lines.slice(1).join("\n").trim();
  const paras = body ? body.split(/\n\n+/).map((p: Loose) => p.trim()).filter(Boolean) : [];
  const seenParas = new Set();
  for (const p of paras) {
    if (p === stem) errors.push(`标题重复校验失败：${out.path} 正文出现与标题相同的段落`);
    // 仅对较长的实际正文段落查重：纯标点/省略号、短对话/感叹/拟声词（如「嗯……」「啪啪啪……」「啊！！」）
    // 在小说中常反复出现，不是伪造重复正文；长正文段落完全重复仍拦截。
    const isSubstantive = isSubstantiveParagraph(p);
    if (isSubstantive && seenParas.has(p)) errors.push(`重复段落校验失败：${out.path} 出现重复段落「${p.slice(0, 20)}」`);
    if (isSubstantive) seenParas.add(p);
    const pStrip = p.replace(/\s+/g, "");
    if (op.sourceComparableText && pStrip && !String(op.sourceComparableText).includes(pStrip)) {
      errors.push(`段落级校验失败：${out.path} 的段落「${p.slice(0, 24)}」无法在原文中逐字找到`);
    }
  }
}

function validateSplitOperation(op: Loose, seenPaths: Loose, errors: string[]) {
  for (const out of op.outputs || []) validateSplitOutput(op, out, seenPaths, errors);
  const outChars = (op.outputs || [])
    .map((o: Loose) => String(o.content ?? "").split("\n").slice(1).join("\n").replace(/\s+/g, ""))
    .join("");
  if (op.expectedBodyChars !== undefined && outChars !== op.expectedBodyChars) {
    errors.push(`字符级校验失败：${op.sourcePath} 输出正文与源文（忽略空白）不一致`);
  }
}

function validateRenameOperation(op: Loose, seenPaths: Loose, errors: string[]) {
  const path = normalizePath(op.targetPath);
  claimPlanPath(op.targetPath, path, seenPaths, errors);
  const stem = stripMdExt(basename(path));
  if (!allowedFileName(stem)) errors.push(`命名校验失败：${op.targetPath} 不符合章节命名格式`);
  const content = String(op.content ?? "");
  if (content.charCodeAt(0) === 0xfeff) errors.push(`BOM 校验失败：${op.targetPath}`);
  if (content.includes("\r")) errors.push(`换行校验失败：${op.targetPath} 含 CR/CRLF`);
  // B-12：逐行检查对应 H1 行，兼容「H1 是最后一行且无结尾换行」的内容。
  if (!content.split("\n").some((l: Loose) => l === `# ${stem}`)) {
    errors.push(`一致性校验失败：${op.targetPath} 的 H1 与文件名不一致`);
  }
}

function validatePlanInternal(plan: Loose) {
  const errors: string[] = [];
  const seenPaths = new Set();
  for (const op of plan.operations || []) {
    if (op.kind === "split") validateSplitOperation(op, seenPaths, errors);
    else if (op.kind === "rename") validateRenameOperation(op, seenPaths, errors);
  }
  return { ok: errors.length === 0, errors };
}

export function isFileExplorerMenuSource(source: Loose) {
  return source === "file-explorer" || source === "file-explorer-context-menu";
}

function createPlanContext(input: Loose, aiSuggestions: Loose) {
  const settings = Object.assign(
    { previewBeforeApply: true, recursive: true, backupDir: DEFAULT_ORGANIZER_BACKUP_DIR },
    input.settings || {}
  );
  const suggestions: Loose = {};
  for (const s of aiSuggestions || []) suggestions[s.taskId] = s.title;
  const allCleanup = createEmptyCleanup();
  const files = (input.files || []).map((f: Loose) => ({ ...f, path: normalizePath(f.path) }));
  const existingPaths = new Set((input.existingPaths || []).map((p: Loose) => normalizePath(p)));
  const targetPath = normalizePath(input.targetPath);
  const isFolder = Boolean(input.isFolder);
  const sourcePaths = files.map((f: Loose) => f.path);
  const usedPaths = new Set(sourcePaths.map((p: Loose) => p.toLowerCase()));
  return {
    settings,
    suggestions,
    allCleanup,
    files,
    existingPaths,
    targetPath,
    isFolder,
    usedPaths,
    operations: [] as Loose[],
    skipped: [] as Loose[],
    anomalies: [] as string[],
    aiTasks: [] as Loose[],
    sortedFiles: files.slice().sort((a: Loose, b: Loose) => a.path.localeCompare(b.path))
  };
}

function planSplitOperation(ctx: Loose, file: Loose, analysis: Loose) {
  const sourceDir = dirname(file.path);
  const outputs: Loose[] = [];
  for (const page of analysis.pages) {
    const reserved = reserveTitle(sourceDir, page.baseTitle, ctx.usedPaths, file.path, false);
    ctx.usedPaths.add(reserved.path.toLowerCase());
    const content = buildSplitContent(reserved.title, page.paragraphs);
    outputs.push({
      path: reserved.path,
      title: reserved.title,
      content,
      baseTitle: page.baseTitle,
      paragraphs: page.paragraphs,
      overwrite: ctx.existingPaths.has(reserved.path) && reserved.path !== file.path,
      aiAssist: page.titleSource === "ai",
      titleSource: page.titleSource,
      needsAiTitle: page.needsAiTitle,
      version: page.version
    });
  }
  for (const task of analysis.rawTitleTasks) {
    if (ctx.suggestions[task.id]) continue;
    ctx.aiTasks.push({ ...task, sourcePath: file.path });
  }
  ctx.operations.push({
    kind: "split",
    sourcePath: file.path,
    outputs,
    trashPaths: [file.path],
    encoding: analysis.encoding,
    hadBom: analysis.hadBom,
    hadCr: analysis.hadCr,
    anomalies: analysis.anomalies,
    cleanup: analysis.cleanup,
    sourceComparableText: analysis.sourceComparableText,
    expectedBodyChars: analysis.expectedBodyChars,
    overwriteCount: outputs.filter((o: Loose) => o.overwrite).length,
    aiUsed: outputs.some((o: Loose) => o.aiAssist)
  });
}

function planRenameOperation(ctx: Loose, file: Loose, analysis: Loose) {
  const sourceDir = dirname(file.path);
  const reserved = reserveTitle(sourceDir, analysis.baseTitle, ctx.usedPaths, file.path, true);
  ctx.usedPaths.add(reserved.path.toLowerCase());
  const content = buildRenameContent(analysis, reserved.title);
  const targetPathFinal = reserved.path;
  const sameAsSource = targetPathFinal === file.path;
  // 判断是否需要改动（路径或内容与原文不同）
  const originalNormalized = analysis.sourceText.replace(/\r/g, "");
  const contentChanged = content !== originalNormalized;
  if (sameAsSource && !contentChanged) {
    ctx.skipped.push({ path: file.path, reason: "文件名与 H1 标题已符合规范，无需改动" });
    return;
  }
  ctx.operations.push({
    kind: "rename",
    sourcePath: file.path,
    targetPath: targetPathFinal,
    title: reserved.title,
    content,
    baseTitle: analysis.baseTitle,
    trashPaths: sameAsSource ? [] : [file.path],
    overwrite: !sameAsSource && ctx.existingPaths.has(targetPathFinal),
    encoding: analysis.encoding,
    hadBom: analysis.hadBom,
    hadCr: analysis.hadCr,
    anomalies: analysis.anomalies,
    cleanup: analysis.cleanup,
    sameAsSource
  });
}

function collectPlanOverwrites(operations: Loose[]) {
  return operations.flatMap((op: Loose) =>
    op.kind === "split"
      ? op.outputs.filter((o: Loose) => o.overwrite).map((o: Loose) => o.path)
      : op.overwrite
        ? [op.targetPath]
        : []
  );
}

function buildOrganizerPlan(input: Loose, aiSuggestions: Loose) {
  const ctx = createPlanContext(input, aiSuggestions);
  for (const file of ctx.sortedFiles) {
    if (!/\.md$/i.test(file.path)) {
      ctx.skipped.push({ path: file.path, reason: "不是 Markdown 文件（当前仅处理 .md）" });
      continue;
    }
    if (ctx.isFolder) {
      const rel = ctx.targetPath === ""
        ? file.path
        : file.path.startsWith(ctx.targetPath + "/")
          ? file.path.slice(ctx.targetPath.length + 1)
          : "";
      if (!rel) {
        ctx.skipped.push({ path: file.path, reason: "不在目标文件夹内" });
        continue;
      }
      if (!ctx.settings.recursive && rel.includes("/")) {
        ctx.skipped.push({ path: file.path, reason: "未开启文件夹递归，跳过子目录文件" });
        continue;
      }
    }
    const analysis: Loose = analyzeSource(file.path, file, ctx.suggestions, createEmptyCleanup());
    if (analysis.mode === "skip") {
      ctx.skipped.push({ path: file.path, reason: analysis.reason });
      continue;
    }
    // 合并 cleanup
    for (const k of Object.keys(analysis.cleanup)) (ctx.allCleanup as Loose)[k] += analysis.cleanup[k] || 0;
    ctx.anomalies.push(...(analysis.anomalies || []));
    if (analysis.mode === "split") planSplitOperation(ctx, file, analysis);
    else if (analysis.mode === "rename") planRenameOperation(ctx, file, analysis);
  }
  const plan: Loose = {
    targetPath: ctx.targetPath,
    isFolder: ctx.isFolder,
    settings: ctx.settings,
    operations: ctx.operations,
    skipped: ctx.skipped,
    anomalies: ctx.anomalies,
    cleanup: ctx.allCleanup,
    aiTasks: ctx.aiTasks,
    aiSuggestions: aiSuggestions || [],
    input,
    generatedCount: ctx.operations.reduce((n: number, op: Loose) => n + (op.kind === "split" ? op.outputs.length : op.kind === "rename" ? 1 : 0), 0)
  };
  plan.validation = validatePlanInternal(plan);
  // 补充覆盖清单
  plan.overwrites = collectPlanOverwrites(plan.operations);
  return plan;
}

export function planOrganizer(input: Loose) {
  return buildOrganizerPlan(input, input.aiSuggestions || []);
}

export function validateOrganizerPlan(plan: Loose) {
  return validatePlanInternal(plan);
}

export function applyOrganizerAiSuggestions(plan: Loose, suggestions: Loose) {
  const merged = [...(plan.aiSuggestions || []), ...(suggestions || [])];
  return buildOrganizerPlan(plan.input, merged);
}

export function formatOrganizerReport(report: Loose) {
  const lines: string[] = [];
  lines.push(`目标：${report.targetPath || ""}`);
  lines.push(`结果：${report.ok ? "成功" : "未写入 / 已回滚"}`);
  if (report.summary) lines.push(report.summary);
  lines.push(`生成文档数：${report.generatedCount ?? 0}`);
  if (report.sources && report.sources.length > 0) {
    lines.push("", "【每个文档的文件名与标题】");
    for (const s of report.sources) {
      for (const o of s.outputs || []) lines.push(`- ${o.path}  ←  ${o.title}`);
      if (s.kind === "rename" && !(s.outputs || []).length) lines.push(`- ${s.targetPath}  ←  ${s.title}`);
    }
  }
  if (report.skipped && report.skipped.length > 0) {
    lines.push("", "【跳过】");
    for (const s of report.skipped) lines.push(`- ${s.path}：${s.reason}`);
  }
  if (report.cleanup) {
    const c = report.cleanup;
    lines.push(
      "",
      "【模板残留清理】",
      `- 孤立数字 ${c.isolatedNumbers} 处；样式占位词 ${c.styleWords} 处；模板指令 ${c.templateInstructions} 处`,
      `- 孤立时间戳 ${c.timestamps} 处；下载器页眉 ${c.downloaderHeaders} 处；分割装饰 ${c.separators} 处`,
      `- frontmatter ${c.frontmatterLines} 行；版本标题 ${c.versionHeadings} 行`
    );
  }
  if (report.anomalies && report.anomalies.length > 0) {
    lines.push("", "【异常与说明】");
    for (const a of report.anomalies) lines.push(`- ${a}`);
  }
  if (report.overwrites && report.overwrites.length > 0) {
    lines.push("", "【覆盖已有文件】");
    for (const p of report.overwrites) lines.push(`- ${p}`);
  }
  if (report.aiUsed) lines.push("", "AI 辅助：本次使用了预览中手动勾选的 AI 判断结果。");
  if (report.backupPath) lines.push("", `备份目录：${report.backupPath}`);
  if (report.validationErrors && report.validationErrors.length > 0) {
    lines.push("", "【校验错误】");
    for (const e of report.validationErrors) lines.push(`- ${e}`);
  }
  if (report.errors && report.errors.length > 0) {
    lines.push("", "【错误】");
    for (const e of report.errors) lines.push(`- ${e}`);
  }
  return lines.join("\n");
}

export function planSummaryCounts(plan: Loose) {
  const split = plan.operations.filter((o: Loose) => o.kind === "split");
  const rename = plan.operations.filter((o: Loose) => o.kind === "rename");
  const chapterCount = split.reduce((n: number, o: Loose) => n + o.outputs.length, 0);
  return {
    splitFiles: split.length,
    renameFiles: rename.length,
    chapters: chapterCount,
    generated: plan.generatedCount || 0,
    overwrote: (plan.overwrites || []).length,
    skipped: (plan.skipped || []).length,
    anomalies: (plan.anomalies || []).length,
  };
}
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
