/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { cutByBudget } from "./chunker";
import { isHoliday } from "../ai/holidays";
let CHAPTER_SPLIT_THRESHOLD = 8e3;
let SELECTION_SPLIT_THRESHOLD = 6e3;
let SEGMENT_TARGET_CHARS = 8e3;
function segmentText(input: Loose) {
  const { text } = input;
  if (text.length === 0) return [];
  const builtin = input.scope === "selection" ? SELECTION_SPLIT_THRESHOLD : SEGMENT_TARGET_CHARS;
  const threshold = Math.max(1, Math.min(CHAPTER_SPLIT_THRESHOLD * 10, input.targetChars ?? builtin));
  const chapters = (input.chapters ?? []).filter((c: Loose) => c.from >= 0 && c.to <= text.length && c.to > c.from);
  if (chapters.length === 0) {
    return text.length <= threshold ? [{ index: 0, from: 0, to: text.length }] : splitByLength(text, 0, text.length, 0, threshold);
  }
  const ranges: Loose[] = [];
  if (chapters[0].from > 0) {
    ranges.push({ from: 0, to: chapters[0].from, title: "" });
  }
  for (let i = 0; i < chapters.length; i++) {
    const start = chapters[i].from;
    const end = i + 1 < chapters.length ? chapters[i + 1].from : text.length;
    ranges.push({ from: start, to: end, title: chapters[i].title });
  }
  const out: Loose[] = [];
  for (const r of ranges) {
    const len = r.to - r.from;
    if (len <= threshold) {
      out.push({ index: out.length, from: r.from, to: r.to, chapterTitle: r.title || void 0 });
    } else {
      for (const seg of splitByLength(text, r.from, r.to, out.length, threshold)) {
        out.push({ ...seg, chapterTitle: r.title || void 0 });
      }
    }
  }
  return out.map((s: Loose, i: Loose) => ({ ...s, index: i }));
}
function splitByLength(text: Loose, from: Loose, to: Loose, startIndex: Loose, target: Loose = SEGMENT_TARGET_CHARS) {
  return cutByBudget(text, from, to, target).map((c: Loose, i: Loose) => ({
    index: startIndex + i,
    from: c.from,
    to: c.to
  }));
}
function chapterSpansOf(text: Loose, titles: Loose) {
  if (titles.length === 0) return void 0;
  const out: Loose[] = [];
  let cursor = 0;
  for (const title of titles) {
    const at = text.indexOf(title, cursor);
    if (at < 0) continue;
    out.push({ from: at, to: at + title.length, title });
    cursor = at + title.length;
  }
  return out.length > 0 ? out : void 0;
}
let EMPTY_USAGE = { input: 0, cachedInput: 0, output: 0 };
let NO_PRICE = { inputMiss: 0, inputHit: 0, output: 0 };
let PEAK_WINDOWS = [
  [9, 12],
  [14, 18]
];
let BEIJING_OFFSET_MIN = 8 * 60;
function beijingParts(at: Loose) {
  const shifted = new Date(at.getTime() + BEIJING_OFFSET_MIN * 6e4);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return {
    year: y,
    day: `${y}-${m}-${d}`,
    weekday: shifted.getUTCDay(),
    minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes()
  };
}
function bandAt(at: Loose = /* @__PURE__ */ new Date(), holiday: Loose = isHoliday) {
  const p = beijingParts(at);
  if (p.weekday === 0 || p.weekday === 6) return "offPeak";
  if (holiday(p.day)) return "offPeak";
  for (const [from, to] of PEAK_WINDOWS) {
    if (p.minutes >= from * 60 && p.minutes < to * 60) return "peak";
  }
  return "offPeak";
}
function estimateCost(usage: Loose, price: Loose) {
  const hasOutput = price.output > 0;
  const hasInput = price.inputMiss > 0 || price.inputHit > 0;
  if (!hasOutput || !hasInput) return null;
  const missRate = price.inputMiss > 0 ? price.inputMiss : price.inputHit;
  const hitRate = price.inputHit > 0 ? price.inputHit : price.inputMiss;
  return (usage.input * missRate + usage.cachedInput * hitRate + usage.output * price.output) / 1e6;
}
function estimateTimedCost(usage: Loose, priceAt: Loose, atMs: Loose) {
  const price = priceAt(atMs);
  if (!price) return null;
  return estimateCost(usage, price);
}
function costSymbol(currency: Loose) {
  if (currency === "CNY") return "\xA5";
  if (currency === "USD") return "$";
  return `${currency} `;
}
function formatCost(cost: Loose, currency: Loose = "CNY") {
  if (!Number.isFinite(cost)) return "\u2014";
  const sym = costSymbol(currency);
  if (cost === 0) return `${sym}0`;
  const fixed = cost >= 0.01 ? cost.toFixed(2) : cost.toFixed(4);
  return `${sym}${fixed.replace(/\.?0+$/, "")}`;
}
function describeUsage(usage: Loose, price: Loose = NO_PRICE) {
  const parts = [`\u8F93\u5165 ${usage.input + usage.cachedInput}`];
  if (usage.cachedInput > 0) parts[0] += `\uFF08\u7F13\u5B58\u547D\u4E2D ${usage.cachedInput}\uFF09`;
  parts.push(`\u8F93\u51FA ${usage.output}`);
  const cost = estimateCost(usage, price);
  if (cost !== null) parts.push(`\u603B\u82B1\u8D39\u7EA6\uFF1A${formatCost(cost)}`);
  return parts.join(" \xB7 ");
}

export { CHAPTER_SPLIT_THRESHOLD, SELECTION_SPLIT_THRESHOLD, SEGMENT_TARGET_CHARS, segmentText, splitByLength, chapterSpansOf, EMPTY_USAGE, NO_PRICE, PEAK_WINDOWS, BEIJING_OFFSET_MIN, beijingParts, bandAt, estimateCost, estimateTimedCost, costSymbol, formatCost, describeUsage };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
