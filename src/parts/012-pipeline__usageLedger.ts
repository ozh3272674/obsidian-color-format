// src/pipeline/usageLedger.ts
function localDay(d = /* @__PURE__ */ new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function localMonth(d = /* @__PURE__ */ new Date()) {
  return localDay(d).slice(0, 7);
}
function addToLedger(ledger, usage, at = /* @__PURE__ */ new Date()) {
  if (usage.input <= 0 && usage.cachedInput <= 0 && usage.output <= 0) return ledger;
  const key = localDay(at);
  const prev = ledger[key] ?? EMPTY_USAGE;
  const entry = {
    input: usage.input,
    cachedInput: usage.cachedInput,
    output: usage.output,
    at: at.getTime()
  };
  const entries = [...prev.entries ?? [], entry];
  return {
    ...ledger,
    [key]: {
      input: prev.input + usage.input,
      cachedInput: prev.cachedInput + usage.cachedInput,
      output: prev.output + usage.output,
      entries
    }
  };
}
function ledgerEntries(ledger) {
  const out = [];
  for (const [day, u] of Object.entries(ledger)) {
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
function untimedUsage(ledger) {
  let acc = { ...EMPTY_USAGE };
  for (const u of Object.values(ledger)) {
    if (hasAnyEntry(u)) continue;
    acc = {
      input: acc.input + u.input,
      cachedInput: acc.cachedInput + u.cachedInput,
      output: acc.output + u.output
    };
  }
  return acc;
}
function hasAnyEntry(u) {
  return Array.isArray(u.entries) && u.entries.length > 0;
}
function sanitizeLedger(raw) {
  const out = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const [dayKey, v] of Object.entries(raw)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dayKey)) continue;
    if (!isRealDay(dayKey)) continue;
    if (!v || typeof v !== "object") continue;
    const o = v;
    const day = {
      input: nonNeg(o.input),
      cachedInput: nonNeg(o.cachedInput),
      output: nonNeg(o.output)
    };
    const entries = sanitizeEntries(o.entries);
    if (entries.length > 0) day.entries = entries;
    out[dayKey] = day;
  }
  return out;
}
function sanitizeEntries(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item;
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
  return out.sort((a, b) => a.at - b.at);
}
function isRealDay(day) {
  const [y, m, d] = day.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}
function nonNeg(v) {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}
