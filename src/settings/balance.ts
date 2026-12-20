/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { redactKey } from "./keyActions";
import { localDay } from "../pipeline/usageLedger";
/**
 * 余额记录与「余额推算用量」（2026-12-20 新增）。
 *
 * 用途：把每次成功查到余额的数字按时间记下来（打开时 / 关闭时 / 手动刷新），
 * 相邻两条相比，余额减少的差额计为用量（增加视为充值或调整，记 0）。
 * 这只是估算：充值、赠送额度、多设备共用、计费延迟等都会让结果偏离真实用量。
 */
let MAX_BALANCE_HISTORY = 300;
let BALANCE_SOURCE_LABELS: Record<string, string> = {
  start: "打开时",
  quit: "关闭时",
  manual: "手动刷新",
  auto: "自动刷新",
};
function balanceSourceLabel(source: Loose) {
  return BALANCE_SOURCE_LABELS[String(source)] ?? "查询";
}
function roundMoney(v: Loose) {
  return Math.round(Number(v) * 100) / 100;
}
/** 清洗余额历史：去掉非法项、按时间升序、最多保留最近 max 条 */
function sanitizeBalanceHistory(raw: Loose, max: Loose = MAX_BALANCE_HISTORY) {
  if (!Array.isArray(raw)) return [];
  const out: Loose[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o: Loose = item;
    const atMs = Date.parse(String(o.at ?? ""));
    if (!Number.isFinite(atMs)) continue;
    const source = typeof o.source === "string" && o.source ? o.source : "auto";
    const totalsRaw = o.totals && typeof o.totals === "object" ? o.totals : {};
    const totals: Loose = {};
    for (const [cur, v] of Object.entries(totalsRaw as Record<string, Loose>)) {
      const curKey = String(cur).trim().toUpperCase();
      if (!curKey) continue;
      const n = typeof v === "number" ? v : Number(v);
      if (!Number.isFinite(n)) continue;
      totals[curKey] = roundMoney(n);
    }
    if (Object.keys(totals).length === 0) continue;
    out.push({ at: new Date(atMs).toISOString(), source, totals });
  }
  out.sort((a: Loose, b: Loose) => Date.parse(a.at) - Date.parse(b.at));
  return out.slice(-max);
}
function balanceRecordOf(snapshot: Loose, source: Loose, atOverride?: Loose) {
  const at = String(atOverride || snapshot?.updatedAt || (/* @__PURE__ */ new Date()).toISOString());
  const totals: Loose = {};
  for (const info of snapshot?.infos ?? []) {
    if (!info || typeof info.currency !== "string" || !info.currency) continue;
    const n = Number(info.total);
    if (!Number.isFinite(n)) continue;
    totals[info.currency.toUpperCase()] = roundMoney(n);
  }
  return { at, source: typeof source === "string" && source ? source : "auto", totals };
}
function appendBalanceRecord(history: Loose, snapshot: Loose, source: Loose, max: Loose = MAX_BALANCE_HISTORY) {
  const clean = sanitizeBalanceHistory(history, max);
  const rec = balanceRecordOf(snapshot, source);
  if (Object.keys(rec.totals).length === 0) return clean;
  return [...clean, rec].slice(-max);
}
/**
 * 余额推算用量：相邻两条记录的差额（仅当后一条更少时计为用量）。
 * 差额归属到后一次记录所在的本地日期与月份。
 */
function computeBalanceUsage(history: Loose, now: Loose = /* @__PURE__ */ new Date()) {
  const list = sanitizeBalanceHistory(history);
  const today = localDay(now);
  const month = today.slice(0, 7);
  const seen = new Set<string>();
  for (const r of list) for (const c of Object.keys(r.totals)) seen.add(c);
  const agg = new Map<string, Loose>();
  for (const c of seen) agg.set(c, { currency: c, today: 0, month: 0, total: 0 });
  const intervals: Loose[] = [];
  for (let i = 1; i < list.length; i++) {
    const prev = list[i - 1];
    const cur = list[i];
    for (const c of Object.keys(cur.totals)) {
      if (!(c in prev.totals)) continue;
      const a = prev.totals[c];
      const b = cur.totals[c];
      if (!(a > b)) continue;
      const amount = roundMoney(a - b);
      if (!(amount > 0)) continue;
      const day = localDay(new Date(cur.at));
      const x = agg.get(c);
      x.total = roundMoney(x.total + amount);
      if (day === today) x.today = roundMoney(x.today + amount);
      if (day.slice(0, 7) === month) x.month = roundMoney(x.month + amount);
      intervals.push({ currency: c, at: cur.at, day, from: a, to: b, amount });
    }
  }
  return {
    currencies: [...agg.values()],
    intervals,
    records: list.length,
    lastAt: list.length ? list[list.length - 1].at : "",
  };
}
function balanceUrl(baseUrl: Loose) {
  let base = baseUrl.trim().replace(/\/+$/, "");
  if (/\/user\/balance$/.test(base)) return base;
  base = base.replace(/\/chat\/completions$/, "");
  base = base.replace(/\/models$/, "");
  base = base.replace(/\/v\d+$/, "");
  return `${base}/user/balance`;
}
async function fetchBalance(opts: Loose) {
  const key = opts.apiKey.trim();
  if (!key) return { ok: false, message: "\u8BF7\u5148\u586B\u5165 API Key" };
  if (!opts.baseUrl.trim()) return { ok: false, message: "\u8BF7\u5148\u586B\u63A5\u53E3\u5730\u5740" };
  let res: Loose;
  try {
    res = await opts.fetcher(balanceUrl(opts.baseUrl), {
      method: "GET",
      headers: { Authorization: `Bearer ${key}` },
      body: ""
    });
  } catch (e: Loose) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, message: `\u4F59\u989D\u67E5\u8BE2\u5931\u8D25\uFF1A${redactKey(msg, key)}` };
  }
  if (res.status === 401 || res.status === 403) {
    return { ok: false, message: `\u5BC6\u94A5\u65E0\u6548\uFF0C\u67E5\u4E0D\u5230\u4F59\u989D\uFF08HTTP ${res.status}\uFF09` };
  }
  if (res.status === 404) {
    return { ok: false, message: "\u8BE5\u5730\u5740\u6CA1\u6709 /user/balance \u63A5\u53E3\uFF0C\u53EA\u6709 DeepSeek \u5B98\u65B9\u63A5\u53E3\u652F\u6301\u4F59\u989D\u67E5\u8BE2" };
  }
  if (res.status < 200 || res.status >= 300) {
    const detail = redactKey((res.text || "").slice(0, 160), key);
    return { ok: false, message: `\u4F59\u989D\u67E5\u8BE2\u5931\u8D25\uFF08HTTP ${res.status}\uFF09${detail ? `\uFF1A${detail}` : ""}` };
  }
  let payload: Loose;
  try {
    payload = res.json ? await res.json() : JSON.parse(res.text);
  } catch {
    return { ok: false, message: "\u4F59\u989D\u63A5\u53E3\u8FD4\u56DE\u7684\u4E0D\u662F\u5408\u6CD5 JSON" };
  }
  const parsed = parseBalance(payload, (opts.now ?? /* @__PURE__ */ new Date()).toISOString());
  if (!parsed) return { ok: false, message: "\u4F59\u989D\u63A5\u53E3\u8FD4\u56DE\u91CC\u6CA1\u6709 balance_infos" };
  return { ok: true, snapshot: parsed };
}
function parseBalance(payload: Loose, updatedAt: Loose) {
  if (!payload || typeof payload !== "object") return null;
  const o = payload;
  const rows = Array.isArray(o.balance_infos) ? o.balance_infos : null;
  if (!rows || rows.length === 0) return null;
  const infos: Loose[] = [];
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const r = row;
    const currency = typeof r.currency === "string" && r.currency ? r.currency.toUpperCase() : "CNY";
    infos.push({
      currency,
      total: numOr02(r.total_balance),
      granted: numOr02(r.granted_balance),
      toppedUp: numOr02(r.topped_up_balance)
    });
  }
  return {
    available: o.is_available !== false,
    infos,
    updatedAt
  };
}
function numOr02(v: Loose) {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  if (typeof v === "string") {
    const n = Number(v.trim());
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}
function currencySymbol(currency: Loose) {
  if (currency === "CNY") return "\xA5";
  if (currency === "USD") return "$";
  return `${currency} `;
}
function formatBalance(v: Loose, currency: Loose) {
  if (!Number.isFinite(v)) return "\u2014";
  return `${currencySymbol(currency)}${v.toFixed(2)}`;
}
function formatUpdatedAt(iso: Loose) {
  if (!iso) return "\u672A\u5237\u65B0";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "\u672A\u5237\u65B0";
  const p = (n: Loose) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export {
  balanceUrl,
  fetchBalance,
  parseBalance,
  numOr02,
  currencySymbol,
  formatBalance,
  formatUpdatedAt,
  MAX_BALANCE_HISTORY,
  balanceSourceLabel,
  sanitizeBalanceHistory,
  balanceRecordOf,
  appendBalanceRecord,
  computeBalanceUsage,
};
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
