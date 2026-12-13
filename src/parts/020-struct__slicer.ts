// src/struct/slicer.ts
var MAX_BLOCK_CHARS = 8e3;
function slice(text, opts = {}) {
  const lines = classifyLines(text, opts);
  const spans = [];
  const blocks = [];
  const pushProtected = (from, to, reason) => {
    if (to <= from) return;
    const last = spans[spans.length - 1];
    if (last && last.kind === "protected" && last.to === from && last.reason === reason) {
      last.to = to;
      return;
    }
    spans.push({ kind: "protected", from, to, reason });
  };
  const pushBody = (from, to, lineStart, lineEnd) => {
    if (to <= from) return;
    const index = blocks.length;
    blocks.push({ index, spanIndex: spans.length, from, to, lineStart, lineEnd });
    spans.push({ kind: "body", from, to, blockIndex: index });
  };
  let i = 0;
  while (i < lines.length) {
    const ln = lines[i];
    if (ln.kind === "text") {
      let j = i;
      let acc = lines[i].end - ln.start;
      while (j + 1 < lines.length && lines[j + 1].kind === "text") {
        const nextLen = lines[j + 1].end - lines[j + 1].start + 1;
        if (acc + nextLen > MAX_BLOCK_CHARS) break;
        acc += nextLen;
        j++;
      }
      pushBody(ln.start, lines[j].end, i, j);
      pushProtected(lines[j].end, lines[j].endWithNewline, "gap");
      i = j + 1;
      continue;
    }
    if (ln.kind === "quote" || ln.kind === "list") {
      pushProtected(ln.start, ln.peelEnd, ln.reason);
      pushBody(ln.peelEnd, ln.end, i, i);
      pushProtected(ln.end, ln.endWithNewline, "gap");
      i++;
      continue;
    }
    pushProtected(ln.start, ln.endWithNewline, ln.reason);
    i++;
  }
  assertTiling(text, spans);
  return { source: text, spans, blocks };
}
function assertTiling(source, spans) {
  let cursor = 0;
  for (let i = 0; i < spans.length; i++) {
    const s = spans[i];
    if (s.from !== cursor) {
      throw new Error(`\u5207\u7247\u4E0D\u8FDE\u7EED\uFF1Aspan#${i} from=${s.from}\uFF0C\u671F\u671B ${cursor}`);
    }
    if (s.to < s.from) {
      throw new Error(`\u5207\u7247\u533A\u95F4\u975E\u6CD5\uFF1Aspan#${i} [${s.from}, ${s.to})`);
    }
    cursor = s.to;
  }
  if (cursor !== source.length) {
    throw new Error(`\u5207\u7247\u672A\u8986\u76D6\u5168\u6587\uFF1Acursor=${cursor}\uFF0Clength=${source.length}`);
  }
}
function sliceStats(plan) {
  const reasons = {};
  const chapterTitleLines = [];
  let bodyChars = 0;
  for (const s of plan.spans) {
    if (s.kind === "body") {
      bodyChars += s.to - s.from;
      continue;
    }
    const key = s.reason ?? "unknown";
    reasons[key] = (reasons[key] ?? 0) + (s.to - s.from);
    if (s.reason === "chapter-title") {
      for (const raw of plan.source.slice(s.from, s.to).split("\n")) {
        const t = raw.trim();
        if (t !== "") chapterTitleLines.push(t);
      }
    }
  }
  return {
    spanCount: plan.spans.length,
    blockCount: plan.blocks.length,
    bodyChars,
    totalChars: plan.source.length,
    protectedReasons: reasons,
    chapterTitleLines
  };
}
