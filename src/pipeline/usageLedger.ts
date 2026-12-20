/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { EMPTY_USAGE } from "./segment";
let MAX_LEDGER_DAYS = 180;
let MAX_LEDGER_ENTRIES_PER_DAY = 200;
function localDay(d: Loose = /* @__PURE__ */ new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function localMonth(d: Loose = /* @__PURE__ */ new Date()) {
  return localDay(d).slice(0, 7);
}
function addToLedger(ledger: Loose, usage: Loose, at: Loose = /* @__PURE__ */ new Date()) {
  if (usage.input <= 0 && usage.cachedInput <= 0 && usage.output <= 0) return ledger;
  const key = localDay(at);
  const prev = ledger[key] ?? EMPTY_USAGE;
  const entry = {
    input: usage.input,
    cachedInput: usage.cachedInput,
    output: usage.output,
    at: at.getTime()
  };
  // B-41：账本容量封顶（每天最多 N 条、保留最近 M 天），避免 usage.json 无限膨胀。
  const entries = [...prev.entries ?? [], entry].slice(-MAX_LEDGER_ENTRIES_PER_DAY);
  const next: Loose = {
    ...ledger,
    [key]: {
      input: prev.input + usage.input,
      cachedInput: prev.cachedInput + usage.cachedInput,
      output: prev.output + usage.output,
      entries
    }
  };
  const days = Object.keys(next).sort();
  while (days.length > MAX_LEDGER_DAYS) delete next[days.shift()!];
  return next;
}
function ledgerEntries(ledger: Loose) {
  const out: Loose[] = [];
  for (const [day, u] of Object.entries(ledger as Record<string, Loose>)) {
    if (u.entries && u.entries.length > 0) {
      for (const e of u.entries) out.push({ ...e, day, estimated: false });
      continue;
    }
    const [y, m, d] = day.split("-").map(Number);
    out.push({
      at: new Date(y, m - 1, d, 0, 0, 0).getTime(),
      input: u.input,
      cachedInput: u.cachedInput,
      output: u.output,
      day,
      estimated: true
    });
  }
  return out;
}
function untimedUsage(ledger: Loose) {
  let acc = { ...EMPTY_USAGE };
  for (const u of Object.values(ledger as Record<string, Loose>)) {
    if (hasAnyEntry(u)) continue;
    acc = {
      input: acc.input + u.input,
      cachedInput: acc.cachedInput + u.cachedInput,
      output: acc.output + u.output
    };
  }
  return acc;
}
function hasAnyEntry(u: Loose) {
  return Array.isArray(u.entries) && u.entries.length > 0;
}
function sanitizeLedger(raw: Loose) {
  const out: Loose = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  const validDays = Object.keys(raw as Record<string, Loose>).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && isRealDay(k)).sort().slice(-MAX_LEDGER_DAYS);
  const validSet = new Set(validDays);
  for (const [dayKey, v] of Object.entries(raw as Record<string, Loose>)) {
    if (!validSet.has(dayKey)) continue;
    if (!v || typeof v !== "object") continue;
    const o: Loose = v;
    const day: Loose = {
      input: nonNeg(o.input),
      cachedInput: nonNeg(o.cachedInput),
      output: nonNeg(o.output)
    };
    const entries = sanitizeEntries(o.entries).slice(-MAX_LEDGER_ENTRIES_PER_DAY);
    if (entries.length > 0) day.entries = entries;
    out[dayKey] = day;
  }
  return out;
}
function sanitizeEntries(raw: Loose) {
  if (!Array.isArray(raw)) return [];
  const out: Loose[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o: Loose = item;
    const at = nonNeg(o.at);
    if (at <= 0) continue;
    const entry = {
      at,
      input: nonNeg(o.input),
      cachedInput: nonNeg(o.cachedInput),
      output: nonNeg(o.output)
    };
    if (entry.input + entry.cachedInput + entry.output === 0) continue;
    out.push(entry);
  }
  return out.sort((a: Loose, b: Loose) => a.at - b.at);
}
function isRealDay(day: Loose) {
  const [y, m, d] = day.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}
function nonNeg(v: Loose) {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

export { MAX_LEDGER_DAYS, MAX_LEDGER_ENTRIES_PER_DAY, localDay, localMonth, addToLedger, ledgerEntries, untimedUsage, hasAnyEntry, sanitizeLedger, sanitizeEntries, isRealDay, nonNeg };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
