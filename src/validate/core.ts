/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
function extractCoreChars(text: Loose) {
  return text.replace(/[\p{P}\p{S}\p{Z}\s]/gu, "");
}
function isSubsequence(b: Loose, a: Loose) {
  let j = 0;
  for (let i = 0; i < a.length && j < b.length; i++) {
    if (a[i] === b[j]) j++;
  }
  return j === b.length;
}
function similarity(a: Loose, b: Loose) {
  if (a === b) return 1;
  if (a.length === 0 || b.length === 0) return 0;
  const m = a.length;
  const n = b.length;
  let prev = new Array(n + 1);
  let curr = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  const dist = prev[n];
  return 1 - dist / Math.max(m, n);
}
function validatePreserved(orig: Loose, next: Loose, opts: Loose = {}) {
  const maxGrow = opts.maxGrow ?? 0.15;
  const maxShrink = opts.maxShrink ?? 0.15;
  const minSimilarity = opts.minSimilarity ?? 1;
  const a = extractCoreChars(orig);
  const b = extractCoreChars(next);
  const growRatio = a.length === 0 ? b.length === 0 ? 0 : 1 : (b.length - a.length) / a.length;
  const coreEqual = a === b;
  const base = { ok: false, coreEqual, similarity: coreEqual ? 1 : -1, growRatio };
  if (a.length >= 20 && growRatio > maxGrow) {
    return { ...base, ok: false, reason: `\u957F\u5EA6\u589E\u5E45 ${(growRatio * 100).toFixed(1)}% \u8D85\u8FC7\u4E0A\u9650 ${(maxGrow * 100).toFixed(0)}%` };
  }
  if (-growRatio > maxShrink) {
    return { ...base, ok: false, reason: `\u957F\u5EA6\u51CF\u5E45 ${(-growRatio * 100).toFixed(1)}% \u8D85\u8FC7\u4E0A\u9650 ${(maxShrink * 100).toFixed(0)}%` };
  }
  if (a === b) return { ...base, ok: true, similarity: 1 };
  if (opts.allowSubsequence && isSubsequence(b, a)) {
    return { ...base, ok: true, similarity: 1 - Math.abs(a.length - b.length) / Math.max(a.length, b.length) };
  }
  if (minSimilarity >= 1) {
    return { ...base, ok: false, reason: "\u6838\u5FC3\u5B57\u5E8F\u88AB\u6539\u52A8" };
  }
  const maxLen = Math.max(a.length, b.length);
  const skew = maxLen === 0 ? 0 : Math.abs(a.length - b.length) / maxLen;
  if (skew > 1 - minSimilarity) {
    return {
      ...base,
      ok: false,
      similarity: 1 - skew,
      reason: `\u6838\u5FC3\u5B57\u5E8F\u76F8\u4F3C\u5EA6\uFF08\u957F\u5EA6\u5DEE\u5F02 ${(skew * 100).toFixed(1)}%\uFF09\u4F4E\u4E8E\u9608\u503C ${minSimilarity}`
    };
  }
  const sim = similarity(a, b);
  if (sim < minSimilarity) {
    return { ...base, ok: false, similarity: sim, reason: `\u6838\u5FC3\u5B57\u5E8F\u76F8\u4F3C\u5EA6 ${sim.toFixed(3)} \u4F4E\u4E8E\u9608\u503C ${minSimilarity}` };
  }
  return { ...base, ok: true, similarity: sim };
}

export { extractCoreChars, isSubsequence, similarity, validatePreserved };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
