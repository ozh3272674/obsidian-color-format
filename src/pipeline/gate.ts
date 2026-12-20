/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
function resolveCommitRange(input: Loose) {
  if (input.fingerprint(input.docNow) !== input.fingerprint(input.docBefore)) {
    return { ok: false, reason: "\u5904\u7406\u671F\u95F4\u6587\u6863\u5DF2\u88AB\u4FEE\u6539\uFF0C\u672C\u6B21\u5199\u56DE\u5DF2\u53D6\u6D88" };
  }
  return { ok: true };
}
function checkSelectionSpan(selection: Loose, selFrom: Loose, selTo: Loose) {
  if (selTo - selFrom !== selection.length) {
    return {
      ok: false,
      reason: `\u9009\u533A\u504F\u79FB\u5F02\u5E38\uFF08\u6587\u672C ${selection.length} \u5B57\u7B26\uFF0C\u8DE8\u5EA6 ${selTo - selFrom}\uFF09\uFF0C\u672C\u6B21\u4E0D\u5904\u7406`
    };
  }
  return { ok: true };
}

export { resolveCommitRange, checkSelectionSpan };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call -- 恢复规则检查 */
