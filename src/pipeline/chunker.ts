/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
let CUT_TOLERANCE = 0.05;
let PUNCT_TIERS = [
  { name: "\u53F9\u53F7", chars: "\uFF01!" },
  { name: "\u95EE\u53F7", chars: "\uFF1F?" },
  { name: "\u53E5\u53F7", chars: "\u3002" },
  { name: "\u7701\u7565\u53F7", chars: "\u2026" },
  { name: "\u53F3\u5F15\u53F7", chars: '\u201D\u300D\u300F"' },
  { name: "\u7A7A\u683C", chars: " 	\u3000" },
  { name: "\u6362\u884C", chars: "\n" },
  // 兜底档：英文句点，只在前七档全都没命中时启用
  { name: "\u82F1\u6587\u53E5\u70B9", chars: "." }
];
function findCutPoint(text: Loose, from: Loose, to: Loose, target: Loose) {
  const span = to - from;
  if (span <= 0) return null;
  const tol = Math.max(1, Math.round(span * CUT_TOLERANCE));
  const lo = Math.max(from + 1, target - tol);
  const hi = Math.min(to, target + tol);
  if (hi <= lo) return null;
  for (const tier of PUNCT_TIERS) {
    let best: Loose = null;
    let bestDist = Infinity;
    for (let i = lo; i <= hi; i++) {
      const ch = text[i - 1];
      if (ch === void 0 || !tier.chars.includes(ch)) continue;
      const dist = Math.abs(i - target);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    if (best !== null) {
      return {
        at: best,
        tier: tier.name,
        offset: best - target,
        fallback: tier.name === "\u82F1\u6587\u53E5\u70B9"
      };
    }
  }
  return null;
}
function cutByBudget(text: Loose, from: Loose, to: Loose, maxChars: Loose) {
  const out: Loose[] = [];
  if (to <= from) return out;
  if (maxChars <= 0) return [{ from, to, hardBreak: false }];
  let cursor = from;
  while (cursor < to) {
    const remain = to - cursor;
    if (remain <= maxChars) {
      out.push({ from: cursor, to, hardBreak: false });
      break;
    }
    const target = cursor + maxChars;
    const cut = findCutPoint(text, cursor, to, target);
    if (cut) {
      out.push({ from: cursor, to: cut.at, hardBreak: false });
      cursor = cut.at;
    } else {
      let end = safeCut(text, Math.max(target, cursor + 1), to);
      if (end <= cursor) end = safeCut(text, cursor + 2, to);
      if (end <= cursor) end = cursor + 1;
      out.push({ from: cursor, to: end, hardBreak: true });
      cursor = end;
    }
  }
  return out;
}
function safeCut(text: Loose, end: Loose, limit: Loose = text.length) {
  if (end <= 0 || end >= limit) return end;
  const prev = text.charCodeAt(end - 1);
  const cur = text.charCodeAt(end);
  const highPrev = prev >= 55296 && prev <= 56319;
  const lowCur = cur >= 56320 && cur <= 57343;
  return highPrev && lowCur ? end - 1 : end;
}

export { CUT_TOLERANCE, PUNCT_TIERS, findCutPoint, cutByBudget, safeCut };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
