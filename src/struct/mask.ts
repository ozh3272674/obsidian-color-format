/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
let PUA_START = 57344;
let PUA_END = 63743;
let MAX_TOKENS_PER_BLOCK = PUA_END - PUA_START + 1;
let RULES = [
  // 行内注释
  { kind: "comment", re: /%%[^\n]*?%%/g },
  // 代码（不跨行）
  { kind: "code", re: /(`+)([^\n]*?[^`])\1(?!`)/g },
  // 行内公式
  { kind: "math", re: /\$(?!\$)([^$\n]+?)\$(?!\$)/g },
  // 图片 / 嵌入 / 链接 / 双链
  { kind: "image", re: /!\[[^\]\n]*\]\([^)\n]*\)/g },
  { kind: "embed", re: /!\[\[[^\]\n]+\]\]/g },
  { kind: "link", re: /\[[^\]\n]*\]\([^)\n]*\)/g },
  { kind: "wikilink", re: /\[\[[^\]\n]+\]\]/g },
  { kind: "footnote-ref", re: /\[\^[^\]\n]+\]/g },
  // 自动链接 / HTML 标签 / 裸 URL
  { kind: "autolink", re: /<https?:\/\/[^>\s]+>/g },
  { kind: "html", re: /<\/?[a-zA-Z][^>\n]*>/g },
  { kind: "url", re: /https?:\/\/[^\s<>"'）】」》，。；：！？、]+/g },
  // 强调类：优先成对的强语法，再单星/单下划线
  { kind: "emphasis", re: /\*\*(?!\s)(?:[^*\n]|\*(?!\*))+?(?<!\s)\*\*/g },
  { kind: "emphasis", re: /__(?!\s)(?:[^_\n]|_(?!_))+?(?<!\s)__/g },
  { kind: "emphasis", re: /~~(?!\s)[^~\n]+?(?<!\s)~~/g },
  { kind: "emphasis", re: /==(?!\s)[^=\n]+?(?<!\s)==/g },
  { kind: "emphasis", re: /\*(?!\s)[^*\n]+?(?<!\s)\*/g },
  { kind: "emphasis", re: /(?<![\p{L}\p{N}])_(?!\s)[^_\n]+?(?<!\s)_/gu },
  // 标签
  { kind: "tag", re: /(?<![\p{L}\p{N}_#])#[\p{L}\p{N}_/-]+/gu }
];
function maskInline(text: Loose, protectedRanges: Loose[] = []) {
  const taken = new Uint8Array(text.length);
  const found: Loose[] = [];
  const claim = (from: Loose, to: Loose, kind: Loose) => {
    if (to <= from) return;
    for (let i = from; i < to; i++) if (taken[i]) return;
    taken.fill(1, from, to);
    found.push({ from, to, kind });
  };
  // B-21：合并后的 list/quote 块先把行前缀占位，AI 输出必须按序原样带回。
  for (const range of protectedRanges) {
    const from = Math.max(0, Number(range?.from) || 0);
    const to = Math.min(text.length, Number(range?.to) || 0);
    claim(from, to, range?.kind ?? "prefix");
  }
  for (const m of text.matchAll(/(?:^|\s)(\^[\w-]+)[ \t]*$/gm)) {
    const raw = m[1];
    claim((m.index ?? 0) + m[0].lastIndexOf(raw), (m.index ?? 0) + m[0].lastIndexOf(raw) + raw.length, "block-id");
  }
  for (const rule of RULES) {
    rule.re.lastIndex = 0;
    let m: Loose;
    while ((m = rule.re.exec(text)) !== null) {
      if (m[0].length === 0) {
        rule.re.lastIndex++;
        continue;
      }
      claim(m.index, m.index + m[0].length, rule.kind);
    }
  }
  if (found.length > MAX_TOKENS_PER_BLOCK) {
    return {
      ok: false,
      masked: text,
      tokens: [],
      reason: `\u884C\u5185 token \u6570 ${found.length} \u8D85\u8FC7\u5360\u4F4D\u7B26\u4E0A\u9650 ${MAX_TOKENS_PER_BLOCK}\uFF0C\u8BE5\u5757\u4E0D\u53D1\u9001`
    };
  }
  found.sort((a: Loose, b: Loose) => a.from - b.from);
  const tokens: Loose[] = [];
  let masked = "";
  let cursor = 0;
  for (let i = 0; i < found.length; i++) {
    const f = found[i];
    masked += text.slice(cursor, f.from);
    tokens.push({ index: i, kind: f.kind, raw: text.slice(f.from, f.to), from: f.from, to: f.to });
    masked += String.fromCharCode(PUA_START + i);
    cursor = f.to;
  }
  masked += text.slice(cursor);
  return { ok: true, masked, tokens };
}
function unmask(masked: Loose, tokens: Loose) {
  let out = "";
  for (const ch of masked) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= PUA_START && code <= PUA_END) {
      const token = tokens[code - PUA_START];
      out += token ? token.raw : ch;
    } else {
      out += ch;
    }
  }
  return out;
}
function checkPlaceholders(maskedOutput: Loose, tokens: Loose, inputMasked: Loose = "") {
  const codes: Loose[] = [];
  const limit = PUA_START + tokens.length;
  let extrasInOutput = 0;
  for (const ch of maskedOutput) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= PUA_START && code < limit) codes.push(code - PUA_START);
    else if (code > PUA_END) continue;
    else if (code >= limit && code <= PUA_END) extrasInOutput++;
  }
  let extrasInInput = 0;
  for (const ch of inputMasked) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= limit && code <= PUA_END) extrasInInput++;
  }
  if (extrasInOutput > extrasInInput) {
    return { ok: false, reason: `\u8F93\u51FA\u91CC\u51FA\u73B0\u4E86 ${extrasInOutput - extrasInInput} \u4E2A\u8F93\u5165\u4E2D\u6CA1\u6709\u7684\u79C1\u7528\u533A\u5B57\u7B26` };
  }
  if (codes.length !== tokens.length) {
    return { ok: false, reason: `\u5360\u4F4D\u7B26\u6570\u91CF\u4E0D\u7B26\uFF1A\u671F\u671B ${tokens.length}\uFF0C\u5B9E\u5F97 ${codes.length}` };
  }
  for (let i = 0; i < codes.length; i++) {
    if (codes[i] !== i) {
      return { ok: false, reason: `\u5360\u4F4D\u7B26\u5E8F\u53F7\u9519\u4E71\uFF1A\u7B2C ${i} \u4E2A\u5E94\u4E3A #${i}\uFF0C\u5B9E\u4E3A #${codes[i]}` };
    }
  }
  return { ok: true };
}

export { PUA_START, PUA_END, MAX_TOKENS_PER_BLOCK, RULES, maskInline, unmask, checkPlaceholders };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument -- 恢复规则检查 */
