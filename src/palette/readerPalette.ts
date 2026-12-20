/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { colorizeLine, newColorState } from "./tokenColor";
let OPTIONAL_KEYS = [
  "chapterTitle",
  "txtrQuoteInner",
  "txtrBracketInner",
  "txtrNumber",
  "txtrEnglish"
];
let PALETTE_META = [
  { key: "chapterTitle", name: "\u7AE0\u8282\u6807\u9898\u8272", desc: "\u5404\u7EA7\u6807\u9898\u6574\u884C\u9AD8\u4EAE" },
  { key: "txtrQuoteInner", name: "\u5F15\u53F7\u5185\u6587\u5B57", desc: "\u6210\u5BF9\u5F15\u53F7\u5305\u88F9\u7684\u6587\u5B57" },
  { key: "txtrBracketInner", name: "\u62EC\u53F7\u5185\u6587\u5B57", desc: "\u62EC\u53F7\u3001\u4E66\u540D\u53F7\u5185\u4FA7\u7684\u6587\u5B57" },
  { key: "txtrNumber", name: "\u6570\u5B57", desc: "\u6570\u5B57\u3001\u5708\u53F7\u3001\u7F57\u9A6C\u6570\u5B57\u3001\u5206\u6570" },
  { key: "txtrEnglish", name: "\u5B57\u6BCD", desc: "\u62C9\u4E01\u8BCD\u4E0E\u53D8\u97F3\u8BCD" }
];
let DEFAULT_PALETTE: Record<"light" | "dark", Record<string, string>> = {
  light: {
    chapterTitle: "#e67e22",
    txtrQuoteInner: "#e74c3c",
    txtrBracketInner: "#2980b9",
    txtrNumber: "#946800",
    txtrEnglish: "#8e44ad"
  },
  dark: {
    chapterTitle: "#e67e22",
    txtrQuoteInner: "#e74c3c",
    txtrBracketInner: "#2980b9",
    txtrNumber: "#946800",
    txtrEnglish: "#8e44ad"
  }
};
let RED = "#e74c3c";
let ORANGE = "#e67e22";
let GREEN = "#27ae60";
let BLUE = "#2980b9";
let PURPLE = "#8e44ad";
let YELLOW = "#946800";
let COLORTXT_LIGHT_PRESETS = [
  { id: "paperTexture", name: "\u7D20\u7EB8", palette: { chapterTitle: ORANGE, txtrQuoteInner: RED, txtrBracketInner: BLUE, txtrNumber: YELLOW, txtrEnglish: PURPLE } },
  { id: "parchmentTexture", name: "\u7F8A\u76AE\u7EB8", palette: { chapterTitle: BLUE, txtrQuoteInner: RED, txtrBracketInner: GREEN, txtrNumber: ORANGE, txtrEnglish: PURPLE } },
  { id: "eye-green", name: "\u62A4\u773C", palette: { chapterTitle: GREEN, txtrQuoteInner: ORANGE, txtrBracketInner: BLUE, txtrNumber: YELLOW, txtrEnglish: PURPLE } },
  { id: "plush-rug", name: "\u6BDB\u7ED2\u5730\u6BEF", palette: { chapterTitle: ORANGE, txtrQuoteInner: PURPLE, txtrBracketInner: BLUE, txtrNumber: YELLOW, txtrEnglish: RED } },
  { id: "bamboo", name: "\u58A8\u7AF9", palette: { chapterTitle: GREEN, txtrQuoteInner: PURPLE, txtrBracketInner: BLUE, txtrNumber: YELLOW, txtrEnglish: RED } },
  { id: "plum-blossom", name: "\u96EA\u6885", palette: { chapterTitle: BLUE, txtrQuoteInner: RED, txtrBracketInner: GREEN, txtrNumber: YELLOW, txtrEnglish: PURPLE } }
];
let COLORTXT_DARK_PRESETS = [
  { id: "paperTexture-dark", name: "\u7D20\u7EB8", palette: { chapterTitle: ORANGE, txtrQuoteInner: RED, txtrBracketInner: BLUE, txtrNumber: GREEN, txtrEnglish: PURPLE } },
  { id: "parchmentTexture-dark", name: "\u7F8A\u76AE\u7EB8", palette: { chapterTitle: BLUE, txtrQuoteInner: RED, txtrBracketInner: GREEN, txtrNumber: ORANGE, txtrEnglish: PURPLE } },
  { id: "eye-green-dark", name: "\u62A4\u773C", palette: { chapterTitle: GREEN, txtrQuoteInner: ORANGE, txtrBracketInner: BLUE, txtrNumber: YELLOW, txtrEnglish: PURPLE } },
  { id: "plush-rug-dark", name: "\u6BDB\u7ED2\u5730\u6BEF", palette: { chapterTitle: ORANGE, txtrQuoteInner: PURPLE, txtrBracketInner: BLUE, txtrNumber: YELLOW, txtrEnglish: RED } },
  { id: "bamboo-dark", name: "\u58A8\u7AF9", palette: { chapterTitle: GREEN, txtrQuoteInner: PURPLE, txtrBracketInner: BLUE, txtrNumber: ORANGE, txtrEnglish: RED } },
  { id: "plum-blossom-dark", name: "\u96EA\u6885", palette: { chapterTitle: BLUE, txtrQuoteInner: RED, txtrBracketInner: GREEN, txtrNumber: ORANGE, txtrEnglish: PURPLE } },
  { id: "sky-dark", name: "\u661F\u7A7A", palette: { chapterTitle: ORANGE, txtrQuoteInner: PURPLE, txtrBracketInner: BLUE, txtrNumber: YELLOW, txtrEnglish: RED } }
];
function colorTxtPresetsOf(theme: Loose) {
  return theme === "dark" ? COLORTXT_DARK_PRESETS : COLORTXT_LIGHT_PRESETS;
}
let MD_HIGHLIGHT_COLORS = [
  { id: "red", name: "\u7EA2", emoji: "\u{1F534}", cssVar: "--color-red", fallback: "#e74c3c" },
  { id: "orange", name: "\u6A59", emoji: "\u{1F7E0}", cssVar: "--color-orange", fallback: "#e67e22" },
  { id: "yellow", name: "\u9EC4", emoji: "\u{1F7E1}", cssVar: "--color-yellow", fallback: "#946800" },
  { id: "green", name: "\u7EFF", emoji: "\u{1F7E2}", cssVar: "--color-green", fallback: "#27ae60" },
  { id: "blue", name: "\u84DD", emoji: "\u{1F535}", cssVar: "--color-blue", fallback: "#2980b9" },
  { id: "purple", name: "\u7D2B", emoji: "\u{1F7E3}", cssVar: "--color-purple", fallback: "#8e44ad" }
];
function highlightColorOf(color: Loose) {
  const c = color.trim().toLowerCase();
  return MD_HIGHLIGHT_COLORS.find((h: Loose) => h.fallback.toLowerCase() === c);
}
function highlightColorByEmoji(emoji: Loose) {
  return MD_HIGHLIGHT_COLORS.find((h: Loose) => h.emoji === emoji);
}
function builtinId(theme: Loose) {
  return theme === "dark" ? "builtin-dark" : "builtin-light";
}
let HEX_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
function isHexColor(v: Loose) {
  return typeof v === "string" && HEX_RE.test(v);
}
let NO_COLOR = "";
function resolveEffectivePalette(palette: Loose, switches: Loose) {
  const out = { ...palette };
  for (const k of OPTIONAL_KEYS) {
    if (switches?.[k] === false) out[k] = NO_COLOR;
  }
  return out;
}
function pickPalette(raw: Loose, theme: Loose) {
  const src = raw ?? {};
  const base = DEFAULT_PALETTE[theme as "light" | "dark"];
  const out: Loose = {};
  for (const key of Object.keys(base)) {
    const v = src[key];
    out[key] = isHexColor(v) ? snapToHighlightColor(v) : base[key];
  }
  return out;
}
function snapToHighlightColor(color: Loose) {
  const hit = highlightColorOf(color);
  if (hit) return hit.fallback;
  const rgb = hexToRgb(color);
  if (!rgb) return MD_HIGHLIGHT_COLORS[0].fallback;
  let best = MD_HIGHLIGHT_COLORS[0];
  let bestD = Number.POSITIVE_INFINITY;
  for (const h of MD_HIGHLIGHT_COLORS) {
    const c = hexToRgb(h.fallback);
    if (!c) continue;
    const d = (rgb[0] - c[0]) ** 2 + (rgb[1] - c[1]) ** 2 + (rgb[2] - c[2]) ** 2;
    if (d < bestD) {
      bestD = d;
      best = h;
    }
  }
  return best.fallback;
}
function hexToRgb(color: Loose) {
  const m = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(color.trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split("").map((c: Loose) => c + c).join("");
  return [
    Number.parseInt(h.slice(0, 2), 16),
    Number.parseInt(h.slice(2, 4), 16),
    Number.parseInt(h.slice(4, 6), 16)
  ];
}
function pickSwitches(raw: Loose) {
  const out: Loose = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const k of OPTIONAL_KEYS) {
    const v = raw[k];
    if (typeof v === "boolean") out[k] = v;
  }
  return out;
}
let DEFAULT_PRESET_NAME = "\u81EA\u5B9A\u4E49";
function sanitizePresetName(name: Loose) {
  const s = typeof name === "string" ? name.replace(/[\r\n\t]+/g, " ").trim() : "";
  if (!s) return DEFAULT_PRESET_NAME;
  return s.slice(0, 40);
}
function pickPresets(raw: Loose) {
  if (!Array.isArray(raw)) return [];
  const out: Loose[] = [];
  const seen = /* @__PURE__ */ new Set();
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item;
    const id = typeof o.id === "string" ? o.id.trim() : "";
    if (!id || id.length > 64 || seen.has(id)) continue;
    const theme = o.theme === "dark" ? "dark" : "light";
    seen.add(id);
    out.push({ id, name: sanitizePresetName(o.name), theme, palette: pickPalette(o.palette, theme) });
    if (out.length >= 32) break;
  }
  return out;
}
let OWN_OPEN_RE = /^<span data-cf="[a-zA-Z]*"[^>]*>/;
let CLOSE_SPAN_RE = /^<\/span>/;
let LINE_MARK = "<!--cf-->";
let HL_OPEN = "==";
let HL_CLOSE = "==";
let FRONTMATTER_RE = /^---\s*$/;
let HEADING_RE = /^\s{0,3}(#{1,6})(?:\s+(.*?))?(?:\s+#+)?\s*$/;
function headingTextOf(m: Loose) {
  return (m[2] ?? "").trim();
}
function splitLines2(markdown: Loose) {
  const eol = markdown.includes("\r\n") ? "\r\n" : "\n";
  return { lines: markdown.split(/\r?\n/), eol };
}
let HAN_DIGITS = ["\u96F6", "\u4E00", "\u4E8C", "\u4E09", "\u56DB", "\u4E94", "\u516D", "\u4E03", "\u516B", "\u4E5D"];
function toChineseNumber(n: Loose) {
  if (!Number.isInteger(n) || n <= 0) return String(n);
  if (n < 10) return HAN_DIGITS[n];
  if (n === 10) return "\u5341";
  if (n < 20) return `\u5341${HAN_DIGITS[n - 10]}`;
  if (n < 100) {
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    return `${HAN_DIGITS[tens]}\u5341${ones ? HAN_DIGITS[ones] : ""}`;
  }
  return String(n);
}
let CN_NUM = "\u96F6\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u5341\u767E\u5343\u4E07\u4E24\u3007\u58F9\u8D30\u53C1\u8086\u4F0D\u9646\u67D2\u634C\u7396\u62FE\u5EFF\u5345\u534C\u4F70\u7695\u4EDF\u842C0-9\uFF10-\uFF19";
let CN_HAN = "\u96F6\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u5341\u767E\u5343\u4E07\u4E24\u3007\u58F9\u8D30\u53C1\u8086\u4F0D\u9646\u67D2\u634C\u7396\u62FE\u5EFF\u5345\u534C\u4F70\u7695\u4EDF\u842C";
let RE_EXISTING_NUM = new RegExp(
  String.raw`^\s*(?:` + // 字符集与 `CN_NUM` 同一套：廿/卅/贰/全角数字都要认，否则「第廿三章」剥不掉，
  // 每保存一次就叠一层「第一章 第廿三章」
  `\u7B2C[${CN_NUM}]{1,12}[\u7AE0\u8282\u56DE\u5377\u96C6\u90E8\u7BC7]` + String.raw`|[0-9０-９]+(?:\.[0-9０-９]+)*` + `|[${CN_HAN}]+[\u3001.]` + String.raw`)\s*`
);
function stripHeadingNumber(text: Loose) {
  const bare = stripHighlights(text);
  const stripped = bare.replace(RE_EXISTING_NUM, "").trim();
  return stripped === "" ? bare.trim() : stripped;
}
function newHeadingCounter() {
  return { h2: 0, h3: 0 };
}
function headingPrefix(state: Loose, level: Loose, style: Loose) {
  if (!style) return "";
  if (level === 2) {
    state.h2 += 1;
    state.h3 = 0;
  } else if (level === 3) {
    state.h3 += 1;
  } else {
    return "";
  }
  const n2 = state.h2;
  const n3 = state.h3;
  switch (style) {
    case "chinese":
      return level === 2 ? `\u7B2C${toChineseNumber(n2)}\u7AE0 ` : `\u7B2C${toChineseNumber(n3)}\u8282 `;
    case "digit":
      return level === 2 ? `\u7B2C${n2}\u7AE0 ` : `\u7B2C${n3}\u8282 `;
    case "plain":
      return level === 2 ? `${n2} ` : `${n2}.${n3} `;
    // 2026-12-09：删除 `serial`（1.1 / 1.1.1）——与「纯数字」重复。
    // 旧数据里若还留着 'serial'，pickHeadingStyle 会把它回落成 'digit'。
    default:
      return "";
  }
}
let HTML_LINE_RE = /^\s*<\/?[a-zA-Z][^>]*>\s*$/;
let HTML_COMMENT_RE = /^\s*<!--(?!cf-->)[\s\S]*?-->\s*$/;
let PREFIX_RE = /^(\s*(?:[-*+]\s+|\d+[.)]\s+|>\s*)*)([\s\S]*)$/;
let TABLE_LINE_RE = /^\s*\|/;
function stripOwnSpans(line: Loose) {
  if (!line.includes("data-cf=") && !line.includes("</span>")) return line;
  const out: Loose[] = [];
  let depth = 0;
  let i = 0;
  while (i < line.length) {
    const lt = line.indexOf("<", i);
    if (lt < 0) {
      out.push(line.slice(i));
      break;
    }
    out.push(line.slice(i, lt));
    const rest = line.slice(lt);
    const open = OWN_OPEN_RE.exec(rest);
    if (open && open.index === 0) {
      depth += 1;
      i = lt + open[0].length;
      continue;
    }
    const close = CLOSE_SPAN_RE.exec(rest);
    if (close && close.index === 0) {
      if (depth > 0) depth -= 1;
      else out.push(close[0]);
      i = lt + close[0].length;
      continue;
    }
    out.push("<");
    i = lt + 1;
  }
  return out.join("");
}
function stripHighlights(line: Loose) {
  if (!line.includes(HL_OPEN)) return line;
  const chars = Array.from(line);
  const out: Loose[] = [];
  let inHighlight = false;
  let i = 0;
  while (i < chars.length) {
    const ch = chars[i] ?? "";
    if (ch === "=" && chars[i + 1] === "=") {
      if (!inHighlight) {
        if (highlightColorByEmoji(chars[i + 2] ?? "")) {
          inHighlight = true;
          i += 3;
          continue;
        }
        out.push("==");
        i += 2;
        continue;
      }
      inHighlight = false;
      i += 2;
      continue;
    }
    out.push(ch);
    i += 1;
  }
  if (inHighlight) return line;
  return out.join("");
}
function stripWrapping(markdown: Loose) {
  const out: Loose[] = [];
  let bgOpen = false;
  let afterBgOpen = false;
  for (const raw of markdown.split("\n")) {
    let line = raw;
    const t = line.trim();
    const isBgDiv = t.startsWith('<div data-cf="bg"') && t.endsWith(">");
    if (isBgDiv) {
      bgOpen = true;
      afterBgOpen = true;
      continue;
    }
    if (afterBgOpen && t === "") {
      afterBgOpen = false;
      continue;
    }
    afterBgOpen = false;
    if (t === "</div>" && bgOpen) {
      // B-15：只剥除 bg 包装自己的收尾闭标签，消费一次后立即复位，不能删用户后续的 </div>。
      bgOpen = false;
      continue;
    }
    const markIdx = line.lastIndexOf(LINE_MARK);
    if (markIdx >= 0 && line.slice(markIdx + LINE_MARK.length).trim() === "") {
      line = line.slice(0, markIdx);
    }
    line = stripOwnSpans(line);
    line = stripHighlights(line);
    line = line.replace(/(?:==){4,}/g, "==");
    out.push(unescapeHtml(line));
  }
  return out.join("\n");
}
let FENCE_OPEN_RE = /^\s{0,3}(`{3,}|~{3,})(.*)$/;
function feedFence(state: Loose, line: Loose) {
  const m = FENCE_OPEN_RE.exec(line);
  if (!m) return state;
  const marker = m[1] ?? "";
  const rest = m[2] ?? "";
  const ch = marker[0] ?? "`";
  if (ch === "`" && rest.includes("`")) return state;
  if (state === null) return { marker: ch, length: marker.length };
  if (ch === state.marker && marker.length >= state.length && rest.trim() === "") return null;
  return state;
}
function scanProtectedLines(lines: Loose) {
  const protect = new Array(lines.length).fill(false);
  let frontmatterEnd = -1;
  if (lines.length > 0 && FRONTMATTER_RE.test(lines[0] ?? "")) {
    for (let i = 1; i < lines.length; i += 1) {
      if (FRONTMATTER_RE.test(lines[i] ?? "")) {
        frontmatterEnd = i;
        break;
      }
    }
  }
  let fence: Loose = null;
  let inMathBlock = false;
  let inCommentBlock = false;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    if (i <= frontmatterEnd) {
      protect[i] = true;
      continue;
    }
    const nextFence = feedFence(fence, line);
    if (nextFence !== fence) {
      fence = nextFence;
      protect[i] = true;
      continue;
    }
    if (fence !== null) {
      protect[i] = true;
      continue;
    }
    if (line.trim() === "$$") {
      protect[i] = true;
      inMathBlock = !inMathBlock;
      continue;
    }
    if (inMathBlock) {
      protect[i] = true;
      continue;
    }
    if (line.trim() === "%%") {
      protect[i] = true;
      inCommentBlock = !inCommentBlock;
      continue;
    }
    if (inCommentBlock) {
      protect[i] = true;
      continue;
    }
    if (line.trim() === "" || HTML_LINE_RE.test(line) || HTML_COMMENT_RE.test(line) || TABLE_LINE_RE.test(line)) {
      protect[i] = true;
    }
  }
  return protect;
}
function headingLevelRange(markdown: Loose) {
  const { lines } = splitLines2(markdown);
  const protect = scanProtectedLines(lines);
  let min: Loose = null;
  let max: Loose = null;
  for (let i = 0; i < lines.length; i += 1) {
    if (protect[i]) continue;
    const m = HEADING_RE.exec(lines[i] ?? "");
    if (!m) continue;
    const level = (m[1] ?? "#").length;
    if (min === null || level < min) min = level;
    if (max === null || level > max) max = level;
  }
  return min === null ? null : { min, max: max ?? min };
}
function shiftHeadingLevels(markdown: Loose, delta: Loose) {
  const { lines, eol } = splitLines2(markdown);
  const protect = scanProtectedLines(lines);
  const out = lines.slice();
  let count2 = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (protect[i]) continue;
    const m = HEADING_RE.exec(lines[i] ?? "");
    if (!m) continue;
    const level = (m[1] ?? "#").length + delta;
    if (level < 1 || level > 6) return { markdown, changed: false, blocked: true, count: 0 };
    const text = headingTextOf(m);
    out[i] = text ? `${"#".repeat(level)} ${text}` : "#".repeat(level);
    count2 += 1;
  }
  if (count2 === 0) return { markdown, changed: false, blocked: false, count: 0 };
  return { markdown: out.join(eol), changed: true, blocked: false, count: count2 };
}
function resetHeadingLevels(markdown: Loose) {
  const range2 = headingLevelRange(markdown);
  if (range2 === null) return { markdown, changed: false, blocked: false, count: 0, from: null };
  const delta = 1 - range2.min;
  if (range2.max + delta > 6) return { markdown, changed: false, blocked: true, count: 0, from: range2.min };
  const { lines, eol } = splitLines2(markdown);
  const protect = scanProtectedLines(lines);
  const out = lines.slice();
  const stack: Loose[] = [];
  let count2 = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (protect[i]) continue;
    const m = HEADING_RE.exec(lines[i] ?? "");
    if (!m) continue;
    const origLevel = (m[1] ?? "#").length;
    let level = origLevel + delta;
    // D-03：按标题树消除既有标题之间的跳级——若当前标题比最近的父标题深
    // 超过 1 级，就压到「父标题新级别 + 1」；同级兄弟共享同一个父标题，
    // 所以会落到同一级别。只改 #，不改标题文字。
    while (stack.length > 0 && stack[stack.length - 1].origLevel >= origLevel) stack.pop();
    if (stack.length > 0) {
      const parentLevel = stack[stack.length - 1].level;
      if (level > parentLevel + 1) level = parentLevel + 1;
    }
    stack.push({ origLevel, level });
    if (level === origLevel && delta === 0) continue;
    count2 += 1;
    const text = headingTextOf(m);
    out[i] = text ? `${"#".repeat(level)} ${text}` : "#".repeat(level);
  }
  if (count2 === 0) return { markdown, changed: false, blocked: false, count: 0, from: range2.min };
  return { markdown: out.join(eol), changed: true, blocked: false, count: count2, from: range2.min };
}
let RE_CHAPTER = new RegExp(`^\u7B2C[${CN_NUM}]{1,12}[\u5377\u7BC7\u90E8\u7AE0]`);
let RE_CHAPTER_WORD = /^(?:序章|楔子|引言|前言|附录|后记|尾声|番外)(?:$|[\s：:、.．\-—])/;
let RE_SECTION = new RegExp(`^\u7B2C[${CN_NUM}]{1,12}[\u8282\u56DE\u96C6]`);
let RE_CN_ORDINAL = new RegExp(`^[${CN_HAN}]+\u3001`);
let RE_CN_PAREN = new RegExp(`^[\uFF08(][${CN_HAN}]+[\uFF09)]`);
function hasChapterFamily(lines: Loose) {
  for (const line of lines) {
    const t = line.trim();
    if (RE_CHAPTER.test(t)) return true;
    if (RE_CN_ORDINAL.test(t)) return true;
  }
  return false;
}
let HEADING_RANK_RULES = [
  { rank: 1, re: RE_CHAPTER },
  { rank: 1, re: RE_CHAPTER_WORD },
  { rank: 1, re: RE_CN_ORDINAL },
  { rank: 2, re: RE_SECTION },
  { rank: 2, re: RE_CN_PAREN },
  { rank: 3, re: /^\d+\.\d+/ },
  { rank: 3, re: /^[（(]\d+[）)]/ },
  { rank: 3, re: /^[①②③④⑤⑥⑦⑧⑨⑩]/ }
];
function looksLikeHeading(text: Loose) {
  const t = text.trim();
  if (!t) return false;
  // 按 Unicode 码点计数，不按 UTF-16 代码单元：emoji 在 JS 里占 2 个 length，
  // 20 个 emoji 的短标题 length=44 但码点仅 24，不应被 40 字上限误拒。
  if ([...t].length > 40) return false;
  if (/[。！？；!?;]$/.test(t)) return false;
  if (/^([-*+>|`]|#{1,6}\s)/.test(t)) return false;
  if (/^!?\[/.test(t)) return false;
  return true;
}
function splitChapterTitleDialogue(text: Loose) {
  const t = text.trim();
  if (!RE_CHAPTER.test(t)) return null;
  const at = t.search(/[“"]/);
  if (at <= 0) return null;
  const title = t.slice(0, at).trimEnd();
  const rest = t.slice(at).trimStart();
  if (!title || !rest) return null;
  if ([...title].length > 40) return null;
  return { title, rest };
}
function splitChapterTitleAtEnd(text: Loose) {
  const t = text.trim();
  const m = /(第[一二三四五六七八九十百千0-9]{1,12}章[ \t]+[^。！？；!?;]{1,40})$/.exec(t);
  if (!m) return null;
  const title = m[1].trim();
  const lead = text.match(/^[\s\u3000]*/)?.[0] ?? "";
  const before = `${lead}${t.slice(0, m.index).trimEnd()}`;
  if (!before.trim()) return null;
  if ([...title].length > 40) return null;
  return { before, title };
}
function headingEditsToChanges(markdown: Loose, edits: Loose) {
  const crlf = markdown.includes("\r\n");
  const lines = markdown.split(/\r?\n/);
  const sep = crlf ? 2 : 1;
  const starts: Loose[] = [];
  let at = 0;
  for (const line of lines) {
    starts.push(at);
    at += line.length + sep;
  }
  const out: Loose[] = [];
  for (const e of edits) {
    const line = lines[e.line];
    if (line === void 0 || line === e.text) continue;
    out.push({ from: starts[e.line], to: starts[e.line] + line.length, text: e.text });
  }
  return out;
}
function annotateHeadingLines(markdown: Loose) {
  const { lines } = splitLines2(markdown);
  const protect = scanProtectedLines(lines);
  const headingLevels = /* @__PURE__ */ new Set<number>();
  const found: Loose[] = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (protect[i]) continue;
    const line = lines[i] ?? "";
    const head = HEADING_RE.exec(line);
    if (head) {
      headingLevels.add((head[1] ?? "#").length);
      continue;
    }
    const splitStart = splitChapterTitleDialogue(line);
    if (splitStart) {
      found.push({ line: i, rank: 1, splitStart });
      continue;
    }
    const splitEnd = splitChapterTitleAtEnd(line);
    if (splitEnd) {
      found.push({ line: i, rank: 1, splitEnd });
      continue;
    }
    if (!looksLikeHeading(line)) continue;
    const bareNumbered = /^\d+[.、](?!\d)/.test(line.trim());
    if (bareNumbered) {
      if (hasChapterFamily(lines)) found.push({ line: i, rank: 2 });
      continue;
    }
    for (const rule of HEADING_RANK_RULES) {
      if (rule.re.test(line.trim())) {
        found.push({ line: i, rank: rule.rank });
        break;
      }
    }
  }
  if (found.length === 0) return { edits: [], promoted: 0, candidates: 0, skipped: 0 };
  const base = headingLevels.size > 0 ? Math.min(...headingLevels) : 1;
  const ranks = [...new Set(found.map((f: Loose) => f.rank))].sort((a: Loose, b: Loose) => a - b);
  const rankToLevel = /* @__PURE__ */ new Map();
  ranks.forEach((r: Loose, idx: Loose) => rankToLevel.set(r, base + idx));
  const edits: Loose[] = [];
  let skipped = 0;
  for (const f of found) {
    const level = rankToLevel.get(f.rank) ?? 0;
    if (level < 1) continue;
    // P2-11：候选秩映射后超过 h6 的静默跳过会让用户只看到补了 N 条，
    // 这里把跳过数量返回给调用方，由界面追加提示「另有 N 行超出 h6，未标记」。
    if (level > 6) {
      skipped += 1;
      continue;
    }
    const text = f.splitStart
      ? `${"#".repeat(level)} ${f.splitStart.title}\n${f.splitStart.rest}`
      : f.splitEnd
        ? `${f.splitEnd.before}\n${"#".repeat(level)} ${f.splitEnd.title}`
        : `${"#".repeat(level)} ${(lines[f.line] ?? "").trim()}`;
    if (text === lines[f.line]) continue;
    edits.push({ line: f.line, text });
  }
  return { edits, promoted: edits.length, candidates: found.length, skipped };
}
function stripAndLevelForPalette(source: Loose, level: Loose) {
  const crlf = source.includes("\r\n");
  const src = crlf ? source.replace(/\r\n/g, "\n") : source;
  const keepEol = (md: Loose) => crlf ? md.replace(/\n/g, "\r\n") : md;
  const clean = stripWrapping(src);
  let leveled = clean;
  if (level) {
    if (level.kind === "shift") {
      const shifted = shiftHeadingLevels(clean, level.delta);
      if (shifted.blocked) return { blocked: true };
      leveled = shifted.markdown;
    } else if (level.kind === "reset") {
      const reset = resetHeadingLevels(clean);
      if (reset.blocked) return { blocked: true };
      leveled = reset.markdown;
    }
  }
  return { blocked: false, src, clean, leveled, keepEol };
}

function protectAndColorizeLines(leveled: Loose, palette: Loose, crossLine: Loose, headingStyle: Loose) {
  const state = newColorState();
  const headingCounter = newHeadingCounter();
  const lines = trimBlankEdges(leveled.split("\n"));
  const out: Loose[] = [];
  // C9 / P2-6：受保护行统一由 scanProtectedLines() 判定，与标题等级/自动标注共用同一套规则。
  const protect = scanProtectedLines(lines);
  let wrapped = 0;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    if (protect[i]) {
      out.push(line);
      continue;
    }
    const head = HEADING_RE.exec(line);
    if (head) {
      const hashes = head[1] ?? "#";
      const rawRest = headingTextOf(head);
      if (!rawRest) {
        out.push(line.trim());
        continue;
      }
      const bare = stripHeadingNumber(rawRest);
      const prefix2 = headingPrefix(headingCounter, hashes.length, headingStyle);
      out.push(`${hashes} ${mergeAdjacentHighlights(wrapColoredTitle(prefix2 + bare, palette))}${LINE_MARK}`);
      wrapped += 1;
      continue;
    }
    const prefixMatch = PREFIX_RE.exec(line);
    const prefix = prefixMatch?.[1] ?? "";
    const text = prefixMatch?.[2] ?? line;
    if (!text.trim()) {
      out.push(line);
      continue;
    }
    out.push(`${prefix}${mergeAdjacentHighlights(wrapColored(text, palette, crossLine ? state : newColorState()))}${LINE_MARK}`);
    wrapped += 1;
  }
  return { body: out.join("\n"), wrapped };
}

function applyPaletteToMarkdown(source: Loose, palette: Loose, opts: Loose = {}) {
  const crossLine = opts.crossLine !== false;
  const stripped: Loose = stripAndLevelForPalette(source, opts.level);
  if (stripped.blocked) return { markdown: source, changed: false, blocked: true };
  const promoted = 0;
  const { body, wrapped } = protectAndColorizeLines(stripped.leveled, palette, crossLine, opts.headingStyle ?? null);
  if (wrapped === 0) {
    if (stripped.leveled !== stripped.clean) return { markdown: stripped.keepEol(stripped.leveled), changed: true, promoted };
    return { markdown: source, changed: false };
  }
  const trailing = /\n$/.test(stripped.src) ? "\n" : "";
  return { markdown: stripped.keepEol(body + trailing), changed: true, promoted };
}
function trimBlankEdges(lines: Loose) {
  let start = 0;
  let end = lines.length;
  while (start < end && (lines[start] ?? "").trim() === "") start += 1;
  while (end > start && (lines[end - 1] ?? "").trim() === "") end -= 1;
  return lines.slice(start, end);
}
function wrapHighlight(text: Loose, color: Loose) {
  if (!color || !text) return text;
  const hit = highlightColorOf(color) ?? MD_HIGHLIGHT_COLORS[0];
  return `${HL_OPEN}${hit.emoji}${text}${HL_CLOSE}`;
}
function mergeAdjacentHighlights(html: Loose) {
  const raw = html.split("==");
  const keys: Loose[] = [];
  const texts: Loose[] = [];
  for (let i = 0; i < raw.length; i += 1) {
    const piece = raw[i] ?? "";
    if (i % 2 === 0) {
      keys.push("");
      texts.push(piece);
      continue;
    }
    const key = [...piece][0] ?? "";
    keys.push(key);
    texts.push(piece.slice(key.length));
  }
  const merged: Loose[] = [];
  let afterHighlight = false;
  for (let i = 0; i < raw.length; i += 1) {
    if (i % 2 === 0) {
      const gap = texts[i] ?? "";
      if (gap !== "") {
        merged.push(gap);
        afterHighlight = false;
      } else if (!afterHighlight && i > 0 && i < raw.length - 1) {
        merged.push("==");
      }
      continue;
    }
    let j = i;
    while (j + 2 < raw.length && (texts[j + 1] ?? "") === "" && keys[j + 2] === keys[i]) j += 2;
    let text = "";
    for (let k = i; k <= j; k += 2) text += texts[k] ?? "";
    merged.push(`==${keys[i]}${text}==`);
    afterHighlight = true;
    i = j;
  }
  return merged.join("");
}
let RESTORE_ENTITY = /&(amp|lt|gt|quot|apos|#\d{1,7}|#x[0-9a-fA-F]{1,6});/g;
function unescapeHtml(text: Loose) {
  if (!text.includes("&")) return text;
  return text.replace(RESTORE_ENTITY, (whole: Loose, body: Loose) => {
    switch (body) {
      case "amp":
        return "&";
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "quot":
        return '"';
      case "apos":
        return "'";
      default: {
        const isHex = body[1] === "x" || body[1] === "X";
        const code = Number.parseInt(isHex ? body.slice(2) : body.slice(1), isHex ? 16 : 10);
        if (!Number.isFinite(code) || code <= 0 || code > 1114111) return whole;
        if (code >= 55296 && code <= 57343) return whole;
        try {
          return String.fromCodePoint(code);
        } catch {
          return whole;
        }
      }
    }
  });
}
function escapeHtml(text: Loose) {
  return text.replace(
    /&(?:[a-zA-Z][a-zA-Z0-9]{1,7}|#\d{1,7}|#x[0-9a-fA-F]{1,6});|&/g,
    (m: Loose) => m.length > 1 ? m : "&amp;"
  ).replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
let INLINE_SYNTAX = [
  // 行内公式必须**排在最前**（2026-12-10 修）：排在后面的 `_斜体_` 规则会把
  // `$E = mc^2$` 与 `$a_i$` 里的下划线、星号当成强调标记，整段公式被拆进
  // `==高亮==`，Obsidian 于是渲染不出公式，预览里看到的是一串问号。
  // 这里只认「不跨行的 `$…$`」，且不能是 `$$`（那是块级，由整行保护处理）。
  /(?<!\$)\$(?!\$)(?=[^$\n]*[^$\s])(?:[^$\n\\]|\\.)+?\$(?!\$)/g,
  // 行内公式
  /`+[^`\n]*?`+/g,
  // 行内代码
  /!?\[[^\]\n]*\]\([^)\n]*\)/g,
  // 链接与图片
  // 三星号加粗斜体必须**排在粗体前面**：粗体规则 `\*\*[^*]+\*\*` 会先吃掉
  // `***加粗斜体***` 中间的 `**加粗斜体**`，剩下的首尾单星号既够不上斜体
  // （斜体规则排除「前面是星号」），又没被任何规则认领，最后落到逐字分词里
  // 被当成「特殊标记」各自包一个 span——斜体语义就丢了（2026-12-10 修）
  /\*\*\*(?!\*)[^*\n]+?(?<!\*)\*\*\*/g,
  // 粗斜体
  /\*\*[^*\n]+\*\*/g,
  // 粗体
  /__[^_\n]+__/g,
  // 粗体（下划线式）
  /~~[^~\n]+~~/g,
  // 删除线
  /==[^=\n]+==/g,
  // 高亮
  // 斜体必须排除「双星号/双下划线」：`\*\*加粗\*\* 与 \*斜体\*` 混排时，
  // 单星号规则若允许吃进 `*`，会把 `**加粗**` 的开头误当成斜体起点，
  // 结果整段斜体漏判、星号被逐字着色（2026-12-09 修）
  /\*(?![*\s])[^*\n]*?(?<![*\s])\*/g,
  // 斜体
  /_(?!_)\S(?:[^_\n]*?)\S_(?!_)/g
  // 斜体（下划线式）
];
function inlineSyntaxRanges(line: Loose) {
  const spans: Loose[] = [];
  for (const re of INLINE_SYNTAX) {
    re.lastIndex = 0;
    let m: Loose;
    while ((m = re.exec(line)) !== null) {
      const from = m.index;
      const to = from + m[0].length;
      if (spans.some((s2: Loose) => from < s2.to && s2.from < to)) continue;
      spans.push({ from, to });
    }
  }
  spans.sort((a: Loose, b: Loose) => a.from - b.from);
  return spans;
}
function colorizeToHtml(text: Loose, palette: Loose, state: Loose, base: Loose) {
  const parts: Loose[] = [];
  for (const seg of colorizeLine(text, state)) {
    if (seg.key === "bodyText") {
      if (base === "bodyText") parts.push(escapeHtml(seg.text));
      else parts.push(wrapHighlight(escapeHtml(seg.text), palette[base]));
    } else parts.push(wrapHighlight(escapeHtml(seg.text), palette[seg.key]));
  }
  return parts;
}
function wrapColoredTitle(text: Loose, palette: Loose) {
  const all = colorizeLine(text, newColorState());
  if (!all.some((seg: Loose) => seg.key !== "bodyText")) {
    return wrapHighlight(escapeHtml(text), palette.chapterTitle);
  }
  return colorizeWithSyntax(text, palette, newColorState(), "chapterTitle");
}
function wrapColored(text: Loose, palette: Loose, state: Loose) {
  return colorizeWithSyntax(text, palette, state, "bodyText");
}
let INLINE_HTML_TAG_RE = /<\/?[A-Za-z][^>\n]*>/g;
function inlineHtmlRanges(text: Loose) {
  const out: Loose[] = [];
  const re = new RegExp(INLINE_HTML_TAG_RE.source, "g");
  let m: Loose;
  while ((m = re.exec(text)) !== null) {
    out.push({ from: m.index, to: m.index + m[0].length });
  }
  return out;
}
function colorizeWithSyntax(text: Loose, palette: Loose, state: Loose, base: Loose) {
  // B-16：行内 HTML 标签原样透传，不转义也不参与上色；普通行内语法仍走原有转义逻辑。
  const htmlRanges = inlineHtmlRanges(text);
  const syntaxRanges = inlineSyntaxRanges(text);
  const ranges: Loose[] = [];
  for (const h of htmlRanges) ranges.push({ ...h, raw: true });
  for (const s of syntaxRanges) {
    if (!htmlRanges.some((h: Loose) => s.from < h.to && h.from < s.to)) ranges.push({ ...s, raw: false });
  }
  ranges.sort((a: Loose, b: Loose) => a.from - b.from);
  const parts: Loose[] = [];
  let cursor = 0;
  for (const r of ranges) {
    if (r.from < cursor) continue;
    parts.push(...colorizeToHtml(text.slice(cursor, r.from), palette, state, base));
    parts.push(r.raw ? text.slice(r.from, r.to) : escapeHtml(text.slice(r.from, r.to)));
    cursor = r.to;
  }
  parts.push(...colorizeToHtml(text.slice(cursor), palette, state, base));
  return parts.join("");
}

export { OPTIONAL_KEYS, PALETTE_META, DEFAULT_PALETTE, RED, ORANGE, GREEN, BLUE, PURPLE, YELLOW, COLORTXT_LIGHT_PRESETS, COLORTXT_DARK_PRESETS, colorTxtPresetsOf, MD_HIGHLIGHT_COLORS, highlightColorOf, highlightColorByEmoji, builtinId, HEX_RE, isHexColor, NO_COLOR, resolveEffectivePalette, pickPalette, snapToHighlightColor, hexToRgb, pickSwitches, DEFAULT_PRESET_NAME, sanitizePresetName, pickPresets, OWN_OPEN_RE, CLOSE_SPAN_RE, LINE_MARK, HL_OPEN, HL_CLOSE, FRONTMATTER_RE, HEADING_RE, headingTextOf, splitLines2, HAN_DIGITS, toChineseNumber, CN_NUM, CN_HAN, RE_EXISTING_NUM, stripHeadingNumber, newHeadingCounter, headingPrefix, HTML_LINE_RE, HTML_COMMENT_RE, PREFIX_RE, TABLE_LINE_RE, stripOwnSpans, stripHighlights, stripWrapping, FENCE_OPEN_RE, feedFence, scanProtectedLines, headingLevelRange, shiftHeadingLevels, resetHeadingLevels, RE_CHAPTER, RE_CHAPTER_WORD, RE_SECTION, RE_CN_ORDINAL, RE_CN_PAREN, hasChapterFamily, HEADING_RANK_RULES, looksLikeHeading, splitChapterTitleDialogue, splitChapterTitleAtEnd, headingEditsToChanges, annotateHeadingLines, applyPaletteToMarkdown, trimBlankEdges, wrapHighlight, mergeAdjacentHighlights, RESTORE_ENTITY, unescapeHtml, escapeHtml, INLINE_SYNTAX, INLINE_HTML_TAG_RE, inlineHtmlRanges, inlineSyntaxRanges, colorizeToHtml, wrapColoredTitle, wrapColored, colorizeWithSyntax };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
