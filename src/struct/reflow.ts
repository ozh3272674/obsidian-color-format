import { assertTiling } from "./slicer";
function reflow(plan: any, replacements: any = /* @__PURE__ */ new Map()) {
  assertTiling(plan.source, plan.spans);
  const parts: any[] = [];
  const applied: any[] = [];
  const blockRanges: any[] = [];
  let cursor = 0;
  for (const span of plan.spans) {
    const isReplacement = span.kind === "body" && replacements.has(span.blockIndex);
    const piece = isReplacement ? replacements.get(span.blockIndex) : plan.source.slice(span.from, span.to);
    const from = cursor;
    parts.push(piece);
    cursor += piece.length;
    if (span.kind === "body") {
      const index = span.blockIndex;
      if (replacements.has(index)) applied.push(index);
      blockRanges.push({ index, from, to: cursor });
    }
  }
  return { text: parts.join(""), applied, blockRanges };
}

export { reflow };
