/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
function splitForDiff(text: Loose) {
  const t = text.endsWith("\n") ? text.slice(0, -1) : text;
  return t.split("\n");
}
function diffLines(before: Loose, after: Loose, opts: Loose = {}) {
  const a = splitForDiff(before);
  const b = splitForDiff(after);
  const norm = (s: Loose) => opts.ignoreWhitespace ? s.replace(/\s+/g, "") : s;
  const na = a.map(norm);
  const nb = b.map(norm);
  const n = a.length;
  const m = b.length;
  // B-30：先剔除相同前后缀，只对中间变化区做 LCS；大文档局部修改不再分配整篇 n×m 矩阵。
  let pre = 0;
  while (pre < n && pre < m && na[pre] === nb[pre]) pre++;
  let suf = 0;
  while (suf < n - pre && suf < m - pre && na[n - 1 - suf] === nb[m - 1 - suf]) suf++;
  const midA = a.slice(pre, n - suf);
  const midB = b.slice(pre, m - suf);
  const midNA = na.slice(pre, n - suf);
  const midNB = nb.slice(pre, m - suf);
  const mn = midA.length;
  const mm = midB.length;
  const lcs = Array.from({ length: mn + 1 }, () => new Array(mm + 1).fill(0));
  for (let i2 = mn - 1; i2 >= 0; i2--) {
    for (let j2 = mm - 1; j2 >= 0; j2--) {
      lcs[i2][j2] = midNA[i2] === midNB[j2] ? lcs[i2 + 1][j2 + 1] + 1 : Math.max(lcs[i2 + 1][j2], lcs[i2][j2 + 1]);
    }
  }
  const lines: Loose[] = [];
  for (let k = 0; k < pre; k++) {
    lines.push({ kind: "equal", beforeLine: k + 1, afterLine: k + 1, text: a[k] });
  }
  let i = 0;
  let j = 0;
  while (i < mn && j < mm) {
    if (midNA[i] === midNB[j]) {
      lines.push({ kind: "equal", beforeLine: pre + i + 1, afterLine: pre + j + 1, text: midA[i] });
      i++;
      j++;
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      lines.push({ kind: "del", beforeLine: pre + i + 1, afterLine: null, text: midA[i] });
      i++;
    } else {
      lines.push({ kind: "add", beforeLine: null, afterLine: pre + j + 1, text: midB[j] });
      j++;
    }
  }
  while (i < mn) {
    lines.push({ kind: "del", beforeLine: pre + i + 1, afterLine: null, text: midA[i] });
    i++;
  }
  while (j < mm) {
    lines.push({ kind: "add", beforeLine: null, afterLine: pre + j + 1, text: midB[j] });
    j++;
  }
  for (let k = 0; k < suf; k++) {
    const bi = n - suf + k;
    const ai = m - suf + k;
    lines.push({ kind: "equal", beforeLine: bi + 1, afterLine: ai + 1, text: a[bi] });
  }
  let added = 0;
  let removed = 0;
  for (const l of lines) {
    if (l.kind === "add") added++;
    else if (l.kind === "del") removed++;
  }
  return { lines, hunks: buildHunks(lines), added, removed, identical: added === 0 && removed === 0 };
}
function buildHunks(lines: Loose) {
  const hunks: Loose[] = [];
  const MERGE_GAP = 2;
  let cur: Loose = null;
  let equalRun = 0;
  const flush = () => {
    if (cur) hunks.push(cur);
    cur = null;
  };
  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    if (line.kind === "equal") {
      equalRun++;
      if (cur && equalRun > MERGE_GAP) flush();
      continue;
    }
    equalRun = 0;
    if (!cur) {
      cur = {
        index: hunks.length,
        from: idx,
        to: idx + 1,
        beforeStart: line.beforeLine ?? (lines[idx - 1]?.beforeLine ?? 0) + 1,
        afterStart: line.afterLine ?? (lines[idx - 1]?.afterLine ?? 0) + 1,
        added: 0,
        removed: 0
      };
    } else {
      cur.to = idx + 1;
    }
    if (line.kind === "add") cur.added++;
    else cur.removed++;
  }
  flush();
  return hunks.map((h: Loose, i: Loose) => ({ ...h, index: i }));
}
function describeDiff(result: Loose) {
  if (result.identical) return "\u6392\u7248\u7ED3\u679C\u4E0E\u539F\u6587\u5B8C\u5168\u4E00\u81F4\uFF0C\u6CA1\u6709\u53EF\u5E94\u7528\u7684\u53D8\u5316";
  const hunkText = result.hunks.length === 1 ? "1 \u5904" : `${result.hunks.length} \u5904`;
  return `\u5171 ${hunkText}\u5DEE\u5F02\uFF08+${result.added} / \u2212${result.removed} \u884C\uFF09\uFF0C\u9010\u5904\u786E\u8BA4\u540E\u518D\u5E94\u7528`;
}
function foldUnchanged(result: Loose, context: Loose = 3) {
  const keep = /* @__PURE__ */ new Set();
  for (const h of result.hunks) {
    for (let i = Math.max(0, h.from - context); i < Math.min(result.lines.length, h.to + context); i++) {
      keep.add(i);
    }
  }
  const lines: Loose[] = [];
  const foldedAbove = /* @__PURE__ */ new Map();
  let hidden = 0;
  for (let i = 0; i < result.lines.length; i++) {
    if (keep.has(i)) {
      if (hidden > 0) {
        foldedAbove.set(lines.length, hidden);
        hidden = 0;
      }
      lines.push(result.lines[i]);
    } else {
      hidden++;
    }
  }
  if (hidden > 0) foldedAbove.set(lines.length, hidden);
  return { lines, foldedAbove };
}

export { splitForDiff, diffLines, buildHunks, describeDiff, foldUnchanged };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
