/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { assertTiling } from "./slicer";
function reflow(plan: Loose, replacements: Loose = /* @__PURE__ */ new Map()) {
  assertTiling(plan.source, plan.spans);
  const parts: Loose[] = [];
  const applied: Loose[] = [];
  const blockRanges: Loose[] = [];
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
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call -- 恢复规则检查 */
