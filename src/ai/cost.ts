/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { BUILTIN_PRICE_TABLE, findModelPrice } from "./pricingTable";
import { EMPTY_USAGE, bandAt, estimateTimedCost } from "../pipeline/segment";
import { isHoliday } from "./holidays";
import { ledgerEntries, localDay, localMonth, untimedUsage } from "../pipeline/usageLedger";
function isManualPriceSet(p: Loose) {
  return p.output > 0 && (p.inputMiss > 0 || p.inputHit > 0);
}
function toTokenPrice(m: Loose) {
  return {
    peak: { ...m.peak },
    offPeak: { ...m.offPeak }
  };
}
function resolvePrice(opts: Loose) {
  const manual = opts.manual;
  if (manual && isManualPriceSet(manual)) {
    return { source: "manual", peak: { ...manual }, offPeak: { ...manual } };
  }
  const table = opts.table ?? BUILTIN_PRICE_TABLE;
  const hit = findModelPrice(opts.model, table);
  if (hit) {
    const { peak, offPeak } = toTokenPrice(hit.price);
    return { source: "auto", modelId: hit.modelId, peak, offPeak, checkedAt: table.checkedAt };
  }
  return {
    source: "none",
    peak: { inputMiss: 0, inputHit: 0, output: 0 },
    offPeak: { inputMiss: 0, inputHit: 0, output: 0 }
  };
}
function priceInBand(price: Loose, band: Loose) {
  if (price.source === "none") return null;
  return band === "peak" ? price.peak : price.offPeak;
}
function bandOf(at: Loose) {
  return bandAt(at, isHoliday);
}
function summarizeCost(ledger: Loose, price: Loose, opts: Loose = {}) {
  const at = opts.at ?? /* @__PURE__ */ new Date();
  const todayKey = localDay(at);
  const monthKey = localMonth(at);
  let today = 0;
  let month = 0;
  let total = 0;
  let tokens = { ...EMPTY_USAGE };
  let entries = 0;
  let priced = 0;
  let unpriced = 0;
  for (const e of ledgerEntries(ledger)) {
    const usage = { input: e.input, cachedInput: e.cachedInput, output: e.output };
    const cost = estimateTimedCost(usage, (ms: Loose) => priceInBand(price, bandOf(new Date(ms))), e.at);
    if (cost === null) {
      unpriced += 1;
    } else {
      priced += 1;
      total += cost;
      if (e.day === todayKey) today += cost;
      if (e.day.startsWith(monthKey)) month += cost;
    }
    tokens = {
      input: tokens.input + usage.input,
      cachedInput: tokens.cachedInput + usage.cachedInput,
      output: tokens.output + usage.output
    };
    if (!e.estimated) entries += 1;
  }
  const round = (v: Loose) => priced > 0 ? v : null;
  return {
    today: round(today),
    month: round(month),
    total: round(total),
    tokens,
    entries,
    unpriced,
    untimed: untimedUsage(ledger)
  };
}
function currentBand(price: Loose, at: Loose = /* @__PURE__ */ new Date()) {
  const band = bandOf(at);
  return {
    band,
    label: band === "peak" ? "\u9AD8\u5CF0" : "\u7A7A\u95F2",
    price: priceInBand(price, band)
  };
}
function describePricing(price: Loose, at: Loose = /* @__PURE__ */ new Date()) {
  const b = currentBand(price, at);
  if (price.source === "none") return "\u672A\u5339\u914D\u5230\u4EF7\u683C\u8868\u91CC\u7684\u6A21\u578B\uFF0C\u4E5F\u672A\u624B\u586B\u5355\u4EF7 \u2014\u2014 \u7B97\u4E0D\u51FA\u91D1\u989D";
  const bandText = `${b.label}\u65F6\u6BB5`;
  if (price.source === "manual") {
    return `\u6309\u624B\u586B\u5355\u4EF7\u8BA1\u65F6\uFF08${bandText}\u4E5F\u7528\u624B\u586B\u4EF7\uFF0C\u4E0D\u533A\u5206\u5CF0\u8C37\uFF09`;
  }
  const p = b.price ?? { inputMiss: 0, inputHit: 0, output: 0 };
  return `\u6309\u5B98\u65B9\u4EF7\u683C\u8868\u81EA\u52A8\u8BA1\u4EF7 \xB7 ${bandText}\uFF1A\u672A\u547D\u4E2D \xA5${p.inputMiss} / \u547D\u4E2D \xA5${p.inputHit} / \u8F93\u51FA \xA5${p.output}\uFF08\u6BCF\u767E\u4E07 Token\uFF09`;
}

export { isManualPriceSet, toTokenPrice, resolvePrice, priceInBand, bandOf, summarizeCost, currentBand, describePricing };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
