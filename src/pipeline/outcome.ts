/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { buildBlockChanges } from "./writeback";
function chapterNote(prepared: Loose) {
  const n = prepared.stats.chapterTitleLines.length;
  return n > 0 ? `\uFF1B\u53E6\u6709 ${n} \u884C\u88AB\u8BC6\u522B\u4E3A\u7AE0\u8282\u540D\uFF0C\u672A\u53C2\u4E0E\u6392\u7248` : "";
}
function decideOutcome(result: Loose, prepared: Loose): Loose {
  if (result.aborted) {
    if (!result.abortedWithPartial) {
      return {
        kind: "skip",
        reason: "aborted",
        message: "\u5DF2\u4E2D\u6B62\uFF0C\u672C\u6B21\u4E0D\u5199\u5165\u4EFB\u4F55\u4FEE\u6539",
        ui: { kind: "notice" }
      };
    }
  }
  if (!result.structureOk) {
    return {
      kind: "skip",
      reason: "structure",
      message: "\u6587\u6863\u7EA7\u7ED3\u6784\u6821\u9A8C\u672A\u901A\u8FC7\uFF0C\u5DF2\u6574\u4F53\u653E\u5F03",
      ui: { kind: "report", title: "\u5DF2\u653E\u5F03\u5199\u5165", includeSkipped: false }
    };
  }
  if (result.accepted.length === 0) {
    return {
      kind: "skip",
      reason: "no-accepted",
      message: `\u6CA1\u6709\u6B63\u6587\u5757\u901A\u8FC7\u6821\u9A8C${chapterNote(prepared)}`,
      ui: { kind: "report", title: "\u6CA1\u6709\u53EF\u5199\u5165\u7684\u4FEE\u6539", includeSkipped: true }
    };
  }
  const verified = /* @__PURE__ */ new Map();
  for (const index of result.accepted) {
    const text = result.replacements.get(index);
    if (text !== void 0) verified.set(index, text);
  }
  const changes = buildBlockChanges(prepared, verified);
  if (changes.length === 0) {
    return {
      kind: "skip",
      reason: "no-change",
      message: `\u6A21\u578B\u8FD4\u56DE\u4E0E\u539F\u6587\u4E00\u81F4\uFF1A${result.accepted.length} \u4E2A\u5757\u901A\u8FC7\u6821\u9A8C\uFF0C\u4F46\u6CA1\u6709\u6587\u5B57\u53D8\u5316${chapterNote(prepared)}`,
      ui: { kind: "notice" }
    };
  }
  return {
    kind: "write",
    changes,
    message: `${result.aborted ? "\u5DF2\u4E2D\u6B62\uFF0C\u4EC5\u5199\u5165\u5DF2\u5B8C\u6210\u90E8\u5206\uFF1A" : "\u5DF2\u5B8C\u6210 "}${result.requests} \u6B21\u8BF7\u6C42\uFF0C${changes.length} \u5904\u5F85\u5199\u5165${chapterNote(prepared)}`
  };
}

export { chapterNote, decideOutcome };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call -- 恢复规则检查 */
