function splitForDiff(text: any) {
  const t = text.endsWith("\n") ? text.slice(0, -1) : text;
  return t.split("\n");
}
function diffLines(before: any, after: any, opts: any = {}) {
  const a = splitForDiff(before);
  const b = splitForDiff(after);
  const norm = (s: any) => opts.ignoreWhitespace ? s.replace(/\s+/g, "") : s;
  const n = a.length;
  const m = b.length;
  const lcs = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i2 = n - 1; i2 >= 0; i2--) {
    for (let j2 = m - 1; j2 >= 0; j2--) {
      lcs[i2][j2] = norm(a[i2]) === norm(b[j2]) ? lcs[i2 + 1][j2 + 1] + 1 : Math.max(lcs[i2 + 1][j2], lcs[i2][j2 + 1]);
    }
  }
  const lines: any[] = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (norm(a[i]) === norm(b[j])) {
      lines.push({ kind: "equal", beforeLine: i + 1, afterLine: j + 1, text: a[i] });
      i++;
      j++;
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      lines.push({ kind: "del", beforeLine: i + 1, afterLine: null, text: a[i] });
      i++;
    } else {
      lines.push({ kind: "add", beforeLine: null, afterLine: j + 1, text: b[j] });
      j++;
    }
  }
  while (i < n) {
    lines.push({ kind: "del", beforeLine: i + 1, afterLine: null, text: a[i] });
    i++;
  }
  while (j < m) {
    lines.push({ kind: "add", beforeLine: null, afterLine: j + 1, text: b[j] });
    j++;
  }
  let added = 0;
  let removed = 0;
  for (const l of lines) {
    if (l.kind === "add") added++;
    else if (l.kind === "del") removed++;
  }
  return { lines, hunks: buildHunks(lines), added, removed, identical: added === 0 && removed === 0 };
}
function buildHunks(lines: any) {
  const hunks: any[] = [];
  const MERGE_GAP = 2;
  let cur: any = null;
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
  return hunks.map((h: any, i: any) => ({ ...h, index: i }));
}
function describeDiff(result: any) {
  if (result.identical) return "\u6392\u7248\u7ED3\u679C\u4E0E\u539F\u6587\u5B8C\u5168\u4E00\u81F4\uFF0C\u6CA1\u6709\u53EF\u5E94\u7528\u7684\u53D8\u5316";
  const hunkText = result.hunks.length === 1 ? "1 \u5904" : `${result.hunks.length} \u5904`;
  return `\u5171 ${hunkText}\u5DEE\u5F02\uFF08+${result.added} / \u2212${result.removed} \u884C\uFF09\uFF0C\u9010\u5904\u786E\u8BA4\u540E\u518D\u5E94\u7528`;
}
function foldUnchanged(result: any, context: any = 3) {
  const keep = /* @__PURE__ */ new Set();
  for (const h of result.hunks) {
    for (let i = Math.max(0, h.from - context); i < Math.min(result.lines.length, h.to + context); i++) {
      keep.add(i);
    }
  }
  const lines: any[] = [];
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
