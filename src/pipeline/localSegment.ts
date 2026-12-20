/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
let SEG_PUNCT = /* @__PURE__ */ new Set(["\u3002", "\uFF01", "\uFF1F", "\u2026", "\u201D", "\u300D", "\u300F"]);
let DEFAULT_MIN_PARA_LEN = 300;
let DEFAULT_MIN_HITS = 2;
let SHORT_PARA_MIN_LEN = 80;
function minHitsFor(line: Loose, minParaLen: Loose, minHits: Loose) {
  if (minParaLen <= 1) return line.length >= 1 ? minHits : 0;
  if (line.length >= minParaLen) return minHits;
  if (line.length >= SHORT_PARA_MIN_LEN) return Math.max(2, minHits);
  return 0;
}
let DEFAULT_CHUNK_CHARS = 0;
function isBreakAt(text: Loose, i: Loose) {
  const punctIdx = i - 1;
  if (punctIdx < 0) return 0;
  const punct = text[punctIdx];
  if (!SEG_PUNCT.has(punct)) return 0;
  let j = i;
  while (j < text.length && (text[j] === " " || text[j] === "	" || text[j] === "\u3000")) j++;
  const wsLen = j - i;
  if (wsLen === 0) return 0;
  if (j >= text.length) return 0;
  const next = text[j];
  if (next === "\n" || next === "\r") return 0;
  if (wsLen > 1) return 0;
  if (punct === "\u2026") {
    if (/[，。！？、；：,.;:!?]/.test(next)) return 0;
  }
  if (punct === "\u201D" || punct === "\u300D" || punct === "\u300F") {
    const left = punct === "\u201D" ? "\u201C" : punct === "\u300D" ? "\u300C" : "\u300E";
    if (text.lastIndexOf(left, punctIdx) < 0) return 0;
  }
  const before = text[punctIdx - 1];
  if (before === void 0) return 0;
  if (before === " " || before === "	" || before === "\u3000") return 0;
  return wsLen;
}
function nonWs(s: Loose) {
  return s.replace(/\s/g, "").length;
}
function splitByPunctGap(text: Loose, opts: Loose = {}) {
  const minParaLen = opts.minParaLen ?? DEFAULT_MIN_PARA_LEN;
  const minHits = opts.minHits ?? DEFAULT_MIN_HITS;
  const chunkChars = opts.chunkChars ?? DEFAULT_CHUNK_CHARS;
  const lines = text.split("\n");
  const outLines: Loose[] = [];
  const breakOffsets: Loose[] = [];
  const breaksAt: Loose[] = [];
  let inserted = 0;
  let outOffset = 0;
  let sinceBreak = 0;
  for (const line of lines) {
    const need = minHitsFor(line, minParaLen, minHits);
    if (need === 0) {
      outLines.push(line);
      outOffset += line.length + 1;
      continue;
    }
    const hits: Loose[] = [];
    for (let i = 0; i < line.length; i++) {
      const wsLen = isBreakAt(line, i);
      if (wsLen > 0) hits.push(i);
    }
    if (hits.length < need) {
      outLines.push(line);
      outOffset += line.length + 1;
      continue;
    }
    let cursor = 0;
    let first = true;
    const pushBreak = () => {
      outLines.push("");
      breaksAt.push(outLines.length - 1);
      outOffset += 1;
      breakOffsets.push(outOffset);
      sinceBreak = 0;
    };
    for (const at of hits) {
      const piece = line.slice(cursor, at);
      if (piece.trim() === "") continue;
      sinceBreak += nonWs(piece);
      const asBreak = chunkChars > 0 && sinceBreak >= chunkChars;
      if (!first) {
        if (asBreak) {
          pushBreak();
        } else {
          outLines.push("");
          outOffset += 1;
        }
      } else if (asBreak) {
        sinceBreak = 0;
      }
      outLines.push(piece);
      outOffset += piece.length + 1;
      cursor = at + 1;
      first = false;
      inserted++;
    }
    const tail = line.slice(cursor);
    if (tail !== "") {
      sinceBreak += nonWs(tail);
      const tailBreak = chunkChars > 0 && sinceBreak >= chunkChars;
      if (!first) {
        if (tailBreak) {
          pushBreak();
        } else {
          outLines.push("");
          outOffset += 1;
        }
      } else if (tailBreak) {
        sinceBreak = 0;
      }
      outLines.push(tail);
      outOffset += tail.length + 1;
    }
    sinceBreak += 1;
  }
  const parts: Loose[] = [];
  let start = 0;
  for (const b of breaksAt) {
    parts.push(outLines.slice(start, b).join("\n"));
    start = b + 1;
  }
  parts.push(outLines.slice(start).join("\n"));
  return { text: outLines.join("\n"), parts, inserted, breakOffsets };
}
function reapplyPunctGaps(text: Loose, opts: Loose = {}) {
  const minParaLen = opts.minParaLen ?? DEFAULT_MIN_PARA_LEN;
  const minHits = opts.minHits ?? DEFAULT_MIN_HITS;
  const lines = text.split("\n");
  let changed = false;
  const out: Loose[] = [];
  for (const line of lines) {
    const need = minHitsFor(line, minParaLen, minHits);
    if (need === 0) {
      out.push(line);
      continue;
    }
    const hits: Loose[] = [];
    for (let i = 0; i < line.length; i++) {
      if (isBreakAt(line, i) > 0) hits.push(i);
    }
    if (hits.length < need) {
      out.push(line);
      continue;
    }
    let cursor = 0;
    const pieces: Loose[] = [];
    for (const at of hits) {
      const piece = line.slice(cursor, at);
      if (piece.trim() === "") continue;
      pieces.push(piece);
      cursor = at + 1;
    }
    if (cursor < line.length) pieces.push(line.slice(cursor));
    if (pieces.length > 1) {
      out.push(pieces.join("\n\n"));
      changed = true;
    } else {
      out.push(line);
    }
  }
  return changed ? out.join("\n") : text;
}

export { SEG_PUNCT, DEFAULT_MIN_PARA_LEN, DEFAULT_MIN_HITS, SHORT_PARA_MIN_LEN, minHitsFor, DEFAULT_CHUNK_CHARS, isBreakAt, nonWs, splitByPunctGap, reapplyPunctGaps };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
