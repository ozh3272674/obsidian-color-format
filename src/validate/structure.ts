/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { splitLines } from "../struct/protect";
function stripFencedBlocks(text: Loose) {
  const lines = splitLines(text);
  let fence: Loose = null;
  let out = "";
  for (const ln of lines) {
    const t = ln.text;
    if (fence) {
      const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(t);
      if (close && close[1][0] === fence.ch && close[1].length >= fence.len) fence = null;
      out += "\n";
      continue;
    }
    const open = /^ {0,3}(`{3,}|~{3,})/.exec(t);
    if (open) {
      fence = { ch: open[1][0], len: open[1].length };
      out += "\n";
      continue;
    }
    out += t + "\n";
  }
  return out;
}
let COUNT_RULES = [
  { key: "hr", re: /^ {0,3}(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/gm },
  // ─────────────── 已移除：hardBreak ───────────────
  //
  // 原本这里数「行尾两个及以上空格」（Markdown 硬换行，等价 <br>）。
  // 2026-12-02 按 ColorTxt 的做法移除，理由：
  //
  //   ColorTxt 的保真校验（shared/formatOutputValidation.ts）**只比核心字序**，
  //   全文没有任何结构 token 概念，更不数行尾空格。它已经服务两千万级用户量，
  //   说明「只保字序」在实际使用中是够安全的。
  //
  //   而多这一道带来的误拒是**系统性**的：
  //   「合并硬换行」这个功能的本质就是删掉行尾的强行换行，
  //   所以每用一次，hardBreak 必然大幅下降 —— 闸门必然拦下它。
  //   实测连续四版判别式（换行比较 / +1 / 仅全并 / 行数比较）都无法覆盖
  //   「合并后顺手多插一个空行」这种真实输出，因为模型本来就可能带一点噪音。
  //
  //   误拒的代价：用户看到「美化失败」，功能完全不可用。
  //   漏放的代价：行尾两个空格被抹掉，渲染上少一个 <br> —— 属排版噪音级别。
  //   两害相权，移除。
  /**
   * Setext 标题底线（`标题\n=====` / `标题\n-----`）。
   * 不数它的话，模型删掉底线时标题会静默降级成正文，而字序没变、其它 token 也没少。
   * 注意 `---` 同时是 hr 与 frontmatter 分隔符，会被一并计入；
   * 两侧计数因此同增同减，不影响判定。表格分隔行 `| --- |` 不匹配（要求整行）。
   */
  { key: "setext", re: /^ {0,3}(?:={2,}|-{2,})[ \t]*$/gm },
  { key: "listItem", re: /^ {0,3}(?:[-*+]|\d{1,9}[.)])[ \t]+\S/gm },
  { key: "quoteLine", re: /^ {0,3}>/gm },
  { key: "callout", re: /^ {0,3}(?:>[ \t]*)+\[![^\]]+\]/gm },
  { key: "tableRow", re: /^.*\|.*$/gm },
  { key: "wikilink", re: /\[\[[^[\]\n]+\]\]/g },
  { key: "embed", re: /!\[\[[^[\]\n]+\]\]/g },
  { key: "image", re: /!\[[^\]\n]*\]\([^)\n]*\)/g },
  { key: "mdlink", re: /(?<!!)\[[^\]\n]*\]\([^)\n]*\)/g },
  { key: "emphasis", re: /\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|==[^=\n]+==/g },
  { key: "inlineCode", re: /(`+)[^\n]*?\1/g },
  { key: "mathInline", re: /\$[^$\n]+\$/g },
  { key: "mathBlock", re: /^ {0,3}\$\$/gm },
  { key: "tag", re: /(?<![\p{L}\p{N}_#])#[\p{L}\p{N}_/-]+/gu },
  { key: "footnoteDef", re: /^ {0,3}\[\^[^\]]+\]:/gm },
  { key: "footnoteRef", re: /\[\^[^\]]+\]/g },
  { key: "blockId", re: /(?:^|\s)\^[\w-]+[ \t]*$/gm },
  { key: "htmlTag", re: /<\/?[a-zA-Z][^>\n]*>/g },
  { key: "commentMarker", re: /%%/g },
  { key: "frontmatter", re: /^---[ \t]*$/gm },
  { key: "linkRef", re: /^ {0,3}\[[^\]]+\]:[ \t]*\S+/gm }
];
let count = (text: Loose, re: Loose) => {
  re.lastIndex = 0;
  let n = 0;
  while (re.exec(text) !== null) {
    n++;
    if (re.lastIndex === 0) break;
  }
  return n;
};
function countParagraphBreaks(text: Loose) {
  const lines = text.split("\n");
  let count = 0;
  let inBlank = false;
  for (const line of lines) {
    const blank = line.trim() === "";
    if (blank) {
      if (!inBlank) count += 1;
      inBlank = true;
    } else {
      inBlank = false;
    }
  }
  return count;
}
function countStructure(text: Loose) {
  const counts: Loose = {};
  const src = stripFencedBlocks(text);
  counts.fence = count(text, /^ {0,3}(?:`{3,}|~{3,})/gm);
  counts.paragraphBreak = countParagraphBreaks(src);
  for (const m of src.matchAll(/^ {0,3}(#{1,6})(?=[ \t]|$)/gm)) {
    const key = `heading${m[1].length}`;
    counts[key] = (counts[key] ?? 0) + 1;
  }
  for (const rule of COUNT_RULES) {
    counts[rule.key] = count(src, rule.re);
  }
  return counts;
}
function diffStructure(before: Loose, after: Loose, ignoreKeys: Loose = [], beforeCounts: Loose = null) {
  const skip = new Set(ignoreKeys);
  const a = beforeCounts ?? countStructure(before);
  const b = countStructure(after);
  const keys = /* @__PURE__ */ new Set([...Object.keys(a), ...Object.keys(b)]);
  const diffs: Loose[] = [];
  for (const key of keys) {
    if (skip.has(key)) continue;
    const av = a[key] ?? 0;
    const bv = b[key] ?? 0;
    if (av === bv) continue;
    // 段落分隔只做单向校验：只拦“段落被合并”（输出比原文少）。
    // 模型多拆出空行属排版噪音（H09 后置处理会压回），不构成内容破坏，
    // 双向计数会把正常输出整块误拒，导致整轮 skip（2026-12-15 实测 4 块被拒）。
    if (key === "paragraphBreak" && bv > av) continue;
    diffs.push({ key, before: av, after: bv, delta: bv - av });
  }
  return diffs;
}
function validateStructure(before: Loose, after: Loose, ignoreKeys: Loose = [], beforeCounts: Loose = null) {
  const diffs = diffStructure(before, after, ignoreKeys, beforeCounts);
  return { ok: diffs.length === 0, diffs };
}
function describeDiffs(diffs: Loose) {
  return diffs.map((d: Loose) => `${d.key} ${d.before}\u2192${d.after}`).join("\uFF0C");
}

export { stripFencedBlocks, COUNT_RULES, count, countParagraphBreaks, countStructure, diffStructure, validateStructure, describeDiffs };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
