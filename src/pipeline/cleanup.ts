/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
let NAMED_ENTITIES: Record<string, string> = {
  nbsp: "\xA0",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  ldquo: "\u201C",
  rdquo: "\u201D",
  lsquo: "\u2018",
  rsquo: "\u2019",
  hellip: "\u2026",
  mdash: "\u2014",
  ndash: "\u2013",
  middot: "\xB7",
  emsp: "\u2003",
  ensp: "\u2002",
  thinsp: "\u2009"
};
function decodeHtmlEntities(text: Loose) {
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, (whole: Loose, body: Loose) => {
    if (body.startsWith("#")) {
      const isHex = body[1] === "x" || body[1] === "X";
      const digits = isHex ? body.slice(2) : body.slice(1);
      const code = Number.parseInt(digits, isHex ? 16 : 10);
      if (!Number.isFinite(code) || code <= 0 || code > 1114111) return whole;
      if (code >= 55296 && code <= 57343) return whole;
      try {
        return String.fromCodePoint(code);
      } catch {
        return whole;
      }
    }
    const hit = NAMED_ENTITIES[body] ?? NAMED_ENTITIES[body.toLowerCase()];
    return hit ?? whole;
  });
}
let PAIRED_TAGS = "a|b|i|u|s|em|strong|span|font|small|big|p|div|h[1-6]|li|ul|ol|td|th|tr|table|blockquote|sup|sub|del|ins|code|pre";
let RE_PAIRED = new RegExp(`<\\/?(?:${PAIRED_TAGS})(?:\\s[^<>]*)?\\/?>`, "gi");
let RE_BR = /<br\s*\/?>/gi;
let RE_HTML_COMMENT = /<!--[\s\S]*?-->/g;
let RE_DROP_BLOCK = /<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
function cleanHtmlResidue(text: Loose) {
  let out = text;
  out = out.replace(RE_DROP_BLOCK, "");
  out = out.replace(RE_HTML_COMMENT, "");
  out = out.replace(RE_BR, "\n");
  out = out.replace(RE_PAIRED, "");
  out = decodeHtmlEntities(out);
  return out;
}
let POEM_LINE_MAX = 20;
function looksLikeVerse(lines: Loose) {
  const body = lines.map((l: Loose) => l.trim()).filter((l: Loose) => l !== "");
  if (body.length < 3) return false;
  if (body.some((l: Loose) => l.length > POEM_LINE_MAX)) return false;
  if (body.some((l: Loose) => looksLikeStructuralLine(l))) return false;
  const CLAUSE_END = /[。！？…：；、，,.;:!?」』”’）】》]$/;
  return !body.some((l: Loose) => CLAUSE_END.test(l));
}
function looksLikeStructuralLine(line: Loose) {
  const t = line.trim();
  if (t === "") return true;
  if (/^#{1,6}\s/.test(t)) return true;
  if (/^([-*+]|\d{1,9}[.)])\s/.test(t)) return true;
  if (/^>/.test(t)) return true;
  if (/^\[!/.test(t)) return true;
  return false;
}
function mergeHardBreaks(text: Loose) {
  const lines = text.split("\n");
  if (lines.length <= 1) return text;
  if (looksLikeVerse(lines)) return text;
  const out: Loose[] = [];
  const SENTENCE_END = /[。！？…：；」』”’）】》]$/;
  for (const line of lines) {
    if (out.length === 0) {
      out.push(line);
      continue;
    }
    const prev = out[out.length - 1];
    const prevT = prev.trimEnd();
    const curT = line.trim();
    const canMerge = prevT !== "" && curT !== "" && !looksLikeStructuralLine(line) && !looksLikeStructuralLine(prev) && !SENTENCE_END.test(prevT) && prevT.length <= 120 && curT.length <= 120 && // 上一行是完整对白（以闭引号收尾）时不合并
    !/[」』”’]$/.test(prevT);
    if (canMerge) {
      out[out.length - 1] = prevT + curT;
    } else {
      out.push(line);
    }
  }
  return out.join("\n");
}
function compressBlankLines(text: Loose) {
  const lines = text.split("\n");
  const out: Loose[] = [];
  let blankRun = 0;
  for (const line of lines) {
    if (line.trim() === "") {
      blankRun++;
      continue;
    }
    if (out.length > 0 && blankRun > 0) out.push("");
    blankRun = 0;
    out.push(line);
  }
  return out.join("\n");
}
let FULL_WIDTH_SPACE = "\u3000";
function normalizeHardBreakParagraphs(text: Loose) {
  // 行尾空白（Markdown 硬换行）+ 下一行是空行 = 渲染上仍折进同一段，
  // 语义却是“分段”。这种组合统一改写成纯空行分段：去掉行尾空白，保留空行。
  // 只处理“后跟空行”的行尾空白；“后跟正文行”的硬换行是合法 <br>，不动。
  // 注意 \s 包含全角空格 \u3000，所以“非空行”的判定要用 [ \t\u3000]*\S。
  let out = text.replace(/[ \t]+\r?\n[ \t\u3000]*(?=\r?\n[ \t\u3000]*\S)/g, "\n");
  // 标题行后直接跟正文行：Markdown 惯性续行会把正文折进标题段（标题渲染成
  // 一大段）。标题与后续正文之间必须空一行——这是标题的分段语义，不是 <br>。
  out = out.replace(/(^|\n)((?:\r?\n)?[ \t\u3000]*#{1,6}[^\n]*[^\n])[ \t]*(\r?\n)(?=[ \t\u3000]*[^\n#\r\n])/g, "$1$2$3\n");
  return out;
}
function indentFirstLine(text: Loose) {
  const lines = text.split("\n");
  const out = lines.map((line: Loose) => {
    if (line.trim() === "") return line;
    if (looksLikeStructuralLine(line)) return line;
    if (line.startsWith(FULL_WIDTH_SPACE + FULL_WIDTH_SPACE)) return line;
    return FULL_WIDTH_SPACE + FULL_WIDTH_SPACE + line;
  });
  return out.join("\n");
}
function postProcess(text: Loose, flags: Loose) {
  let out = text;
  if (flags.compressBlank) out = compressBlankLines(out);
  out = normalizeHardBreakParagraphs(out);
  if (flags.indent) out = indentFirstLine(out);
  return out;
}
function preProcess(text: Loose, flags: Loose) {
  if (!flags.cleanHtml) return text;
  return cleanHtmlResidue(text);
}

export { NAMED_ENTITIES, decodeHtmlEntities, PAIRED_TAGS, RE_PAIRED, RE_BR, RE_HTML_COMMENT, RE_DROP_BLOCK, cleanHtmlResidue, POEM_LINE_MAX, looksLikeVerse, looksLikeStructuralLine, mergeHardBreaks, compressBlankLines, FULL_WIDTH_SPACE, normalizeHardBreakParagraphs, indentFirstLine, postProcess, preProcess };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
