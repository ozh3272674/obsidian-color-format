/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
let RE_HEADING = /^ {0,3}#{1,6}(?:[ \t]|$)/;
let RE_HR = /^ {0,3}(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/;
let RE_FENCE = /^ {0,3}(`{3,}|~{3,})/;
let RE_FENCE_CLOSE = /^ {0,3}(`{3,}|~{3,})[ \t]*$/;
let RE_MATH_START = /^ {0,3}\$\$/;
let RE_COMMENT_START = /^ {0,3}%%/;
let RE_CALLOUT = /^ {0,3}(?:>[ \t]*)+\[![^\]]+\]/;
let RE_QUOTE_PREFIX = /^ {0,3}(?:>[ \t]?)+/;
let RE_LIST_PREFIX = /^( {0,3})([-*+]|\d{1,9}[.)])([ \t]+)/;
let RE_TASK_PREFIX = /^\[[ xX]\][ \t]+/;
let RE_LINK_REF = /^ {0,3}\[(?!\^)[^\]]+\]:[ \t]*\S+/;
let RE_FOOTNOTE_DEF = /^ {0,3}\[\^[^\]]+\]:/;
let RE_HTML_OPEN = /^ {0,3}<([a-zA-Z][\w:-]*)(?:[ \t>]|\/>)/;
let RE_BLOCK_ID = /^ {0,3}\^[\w-]+[ \t]*$/;
let CHAPTER_NUMERALS = "\u96F6\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u5341\u767E\u5343\u4E07\u4E24\u3007\u58F9\u8D30\u53C1\u8086\u4F0D\u9646\u67D2\u634C\u7396\u62FE\u5EFF\u5345\u534C\u4F70\u7695\u4EDF\u842C0-9\uFF10-\uFF19";
let CHAPTER_UNITS = "\u7AE0\u56DE\u5377\u8282\u96C6\u90E8\u7BC7";
let RE_LEAD_INDENT = /^[\u3000]+/;
let RE_CHAPTER_MAIN = new RegExp(`^\u7B2C[${CHAPTER_NUMERALS}]{1,12}[${CHAPTER_UNITS}](.*)$`);
let RE_CHAPTER_ALT = /^(目录|序章|楔子|引子|尾声|后记|番外|完结感言)(.*)$/;
let RE_SENTENCE_PUNCT = /[。！？；：…，、,.!?;:]/;
let RE_DELIM = /^[ \t\u3000:：、·•—–|（(《「『〔]/;
function isChapterTitle(text: Loose) {
  const s = text.trim();
  if (s.length === 0 || s.length > 50) return false;
  const lead = /^[\u3000]*/.exec(s)?.[0] ?? "";
  const body = s.replace(RE_LEAD_INDENT, "");
  if (body.length === 0) return false;
  const main = RE_CHAPTER_MAIN.exec(body);
  const alt = main ? null : RE_CHAPTER_ALT.exec(body);
  if (!main && !alt) return false;
  if (main && lead.length + s.indexOf("\u7B2C") !== s.length - body.length) return false;
  const m = main ?? alt;
  if (!m) return false;
  const rest = (main ? m[1] : m[2]) ?? "";
  const restTrimmed = rest.replace(RE_DELIM, "").trimStart();
  if (restTrimmed.length > 40) return false;
  if (RE_SENTENCE_PUNCT.test(restTrimmed)) return false;
  return true;
}
let RE_INDENTED = /^(?: {4}|\t)/;
let RE_TABLE_LINE = /(?:^|[^\\])\|/;
let HTML_VOID_TAGS = new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
function splitLines(text: Loose) {
  if (text.length === 0) return [];
  const out: Loose[] = [];
  let start = 0;
  while (start < text.length) {
    const nl = text.indexOf("\n", start);
    if (nl === -1) {
      out.push({ start, end: text.length, endWithNewline: text.length, text: text.slice(start) });
      break;
    }
    out.push({ start, end: nl, endWithNewline: nl + 1, text: text.slice(start, nl) });
    start = nl + 1;
  }
  return out;
}
function classifyLines(text: Loose, opts: Loose = {}) {
  const chapterTitles = opts.chapterTitles ?? true;
  const raws = splitLines(text);
  const lines = raws.map((r: Loose) => ({ ...r, kind: "text", peelEnd: r.start }));
  // B-13：只有在前 200 行内找到闭合 --- / ... 才按 frontmatter 处理；未闭合时首行 --- 当普通 hr。
  let inFront = false;
  if (lines.length > 0 && /^---[ \t]*$/.test(lines[0].text)) {
    const limit = Math.min(lines.length - 1, 200);
    for (let k = 1; k <= limit; k += 1) {
      if (/^(?:---|\.\.\.)[ \t]*$/.test(lines[k].text)) {
        inFront = true;
        break;
      }
    }
  }
  let fence: Loose = null;
  let inComment = false;
  let inMath = false;
  let inHtmlTag: Loose = null;
  let inIndented = false;
  let prevBlank = true;
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    const t = ln.text;
    const trimmed = t.trim();
    const blank = trimmed === "";
    let kind = "text";
    let reason: Loose;
    let peelLen = 0;
    if (inFront) {
      kind = "frontmatter";
      reason = "frontmatter";
      if (i > 0 && /^(?:---|\.\.\.)[ \t]*$/.test(t)) inFront = false;
    } else if (fence) {
      kind = "fence";
      reason = "fence";
      const m = RE_FENCE_CLOSE.exec(t);
      if (m && m[1][0] === fence.ch && m[1].length >= fence.len) fence = null;
    } else if (inComment) {
      kind = "comment";
      reason = "comment";
      if (t.includes("%%")) inComment = false;
    } else if (inMath) {
      kind = "math-block";
      reason = "math-block";
      if (/\$\$[ \t]*$/.test(t)) inMath = false;
    } else if (inHtmlTag) {
      kind = "html-block";
      reason = "html-block";
      if (new RegExp(`</${inHtmlTag}\\s*>`, "i").test(t) || t.includes("/>")) inHtmlTag = null;
    } else if (blank) {
      kind = "blank";
      reason = "blank";
      inIndented = false;
    } else {
      const fenceOpen = RE_FENCE.exec(t);
      const mathStart = RE_MATH_START.test(t);
      const commentStart = RE_COMMENT_START.test(t);
      const indented = RE_INDENTED.test(t);
      if (fenceOpen) {
        fence = { ch: fenceOpen[1][0], len: fenceOpen[1].length };
        kind = "fence";
        reason = "fence";
      } else if (mathStart) {
        kind = "math-block";
        reason = "math-block";
        if (!(trimmed.length > 4 && trimmed.endsWith("$$"))) inMath = true;
      } else if (commentStart) {
        kind = "comment";
        reason = "comment";
        if (t.indexOf("%%", t.search(/%%/) + 2) === -1) inComment = true;
      } else if (indented && (inIndented || prevBlank)) {
        inIndented = true;
        kind = "indented-code";
        reason = "indented-code";
      } else if (RE_HR.test(t)) {
        kind = "hr";
        reason = "hr";
      } else if (RE_HEADING.test(t)) {
        kind = "heading";
        reason = "heading";
      } else if (chapterTitles && isChapterTitle(t)) {
        kind = "chapter-title";
        reason = "chapter-title";
      } else if (RE_CALLOUT.test(t)) {
        kind = "callout-head";
        reason = "callout-head";
      } else if (RE_TABLE_LINE.test(t)) {
        kind = "table";
        reason = "table";
      } else if (RE_LINK_REF.test(t)) {
        kind = "link-ref";
        reason = "link-ref";
      } else if (RE_FOOTNOTE_DEF.test(t)) {
        kind = "footnote-def";
        reason = "footnote-def";
      } else if (RE_BLOCK_ID.test(t)) {
        kind = "block-id";
        reason = "block-id";
      } else {
        const html = RE_HTML_OPEN.exec(t);
        if (html && !/^ {0,3}<https?:/i.test(t)) {
          kind = "html-block";
          reason = "html-block";
          const tag = html[1].toLowerCase();
          if (!HTML_VOID_TAGS.has(tag) && !new RegExp(`</${tag}\\s*>`, "i").test(t) && !t.includes("/>")) inHtmlTag = tag;
        } else if (RE_QUOTE_PREFIX.test(t)) {
          kind = "quote";
          reason = "quote-marker";
          peelLen = RE_QUOTE_PREFIX.exec(t)![0].length;
        } else {
          const list = RE_LIST_PREFIX.exec(t);
          if (list) {
            kind = "list";
            reason = "list-marker";
            peelLen = list[0].length;
            const task = RE_TASK_PREFIX.exec(t.slice(peelLen));
            if (task) peelLen += task[0].length;
          } else {
            kind = "text";
          }
        }
      }
    }
    ln.kind = kind;
    ln.reason = reason;
    ln.peelEnd = ln.start + peelLen;
    prevBlank = kind === "blank";
  }
  return lines;
}

export { RE_HEADING, RE_HR, RE_FENCE, RE_FENCE_CLOSE, RE_MATH_START, RE_COMMENT_START, RE_CALLOUT, RE_QUOTE_PREFIX, RE_LIST_PREFIX, RE_TASK_PREFIX, RE_LINK_REF, RE_FOOTNOTE_DEF, RE_HTML_OPEN, RE_BLOCK_ID, CHAPTER_NUMERALS, CHAPTER_UNITS, RE_LEAD_INDENT, RE_CHAPTER_MAIN, RE_CHAPTER_ALT, RE_SENTENCE_PUNCT, RE_DELIM, isChapterTitle, RE_INDENTED, RE_TABLE_LINE, HTML_VOID_TAGS, splitLines, classifyLines };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
