/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { classifyLines } from "./protect";
let MAX_BLOCK_CHARS = 8e3;
function slice(text: Loose, opts: Loose = {}) {
  const lines = classifyLines(text, opts);
  const spans: Loose[] = [];
  const blocks: Loose[] = [];
  const pushProtected = (from: Loose, to: Loose, reason: Loose) => {
    if (to <= from) return;
    const last = spans[spans.length - 1];
    if (last && last.kind === "protected" && last.to === from && last.reason === reason) {
      last.to = to;
      return;
    }
    spans.push({ kind: "protected", from, to, reason });
  };
  const pushBody = (from: Loose, to: Loose, lineStart: Loose, lineEnd: Loose) => {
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
      while (j + 1 < lines.length) {
        const next = lines[j + 1];
        if (next.kind === "text") {
          const nextLen = next.end - next.start + 1;
          if (acc + nextLen > MAX_BLOCK_CHARS) break;
          acc += nextLen;
          j += 1;
          continue;
        }
        if (next.kind === "blank") {
          // D-10：空行本身是段落分隔，但“短段落 + 空行 + 短段落”不应各成一块。
          // 只有当空行后面仍然接正文时，才把这段空行并入同一个正文块；
          // 后面如果是标题、列表、代码等保护区，则在此断开，空行仍由保护区处理。
          let k = j + 1;
          let gapLen = 0;
          while (k < lines.length && lines[k].kind === "blank") {
            gapLen += lines[k].end - lines[k].start + 1;
            k += 1;
          }
          if (k >= lines.length || lines[k].kind !== "text") break;
          const textLen = lines[k].end - lines[k].start + 1;
          if (acc + gapLen + textLen > MAX_BLOCK_CHARS) break;
          acc += gapLen + textLen;
          j = k;
          continue;
        }
        break;
      }
      pushBody(ln.start, lines[j].end, i, j);
      pushProtected(lines[j].end, lines[j].endWithNewline, "gap");
      i = j + 1;
      continue;
    }
    if (ln.kind === "quote" || ln.kind === "list") {
      // B-21：连续 list/quote 行合并为同一正文块（减少 N 次请求），
      // 每行前缀作为 protectedRanges 交给 maskInline 占位保护，输出必须原样保留。
      let j = i;
      const protectedRanges: Loose[] = [{ from: ln.start, to: ln.peelEnd, reason: ln.reason }];
      while (j + 1 < lines.length) {
        const next = lines[j + 1];
        if (next.kind !== "quote" && next.kind !== "list") break;
        if (next.end - ln.start > MAX_BLOCK_CHARS) break;
        j += 1;
        protectedRanges.push({ from: next.start, to: next.peelEnd, reason: next.reason });
      }
      if (j > i) {
        const last = lines[j];
        const index = blocks.length;
        blocks.push({ index, spanIndex: spans.length, from: ln.start, to: last.end, lineStart: i, lineEnd: j, protectedRanges });
        spans.push({ kind: "body", from: ln.start, to: last.end, blockIndex: index });
        pushProtected(last.end, last.endWithNewline, "gap");
        i = j + 1;
        continue;
      }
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
function assertTiling(source: Loose, spans: Loose) {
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
function sliceStats(plan: Loose) {
  const reasons: Loose = {};
  const chapterTitleLines: Loose[] = [];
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

export { MAX_BLOCK_CHARS, slice, assertTiling, sliceStats };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call -- 恢复规则检查 */
