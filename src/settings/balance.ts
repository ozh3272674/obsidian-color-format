import { redactKey } from "./keyActions";
function balanceUrl(baseUrl: any) {
  let base = baseUrl.trim().replace(/\/+$/, "");
  if (/\/user\/balance$/.test(base)) return base;
  base = base.replace(/\/chat\/completions$/, "");
  base = base.replace(/\/models$/, "");
  base = base.replace(/\/v\d+$/, "");
  return `${base}/user/balance`;
}
async function fetchBalance(opts: any) {
  const key = opts.apiKey.trim();
  if (!key) return { ok: false, message: "\u8BF7\u5148\u586B\u5165 API Key" };
  if (!opts.baseUrl.trim()) return { ok: false, message: "\u8BF7\u5148\u586B\u63A5\u53E3\u5730\u5740" };
  let res: any;
  try {
    res = await opts.fetcher(balanceUrl(opts.baseUrl), {
      method: "GET",
      headers: { Authorization: `Bearer ${key}` },
      body: ""
    });
  } catch (e: any) {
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
  let payload: any;
  try {
    payload = res.json ? await res.json() : JSON.parse(res.text);
  } catch {
    return { ok: false, message: "\u4F59\u989D\u63A5\u53E3\u8FD4\u56DE\u7684\u4E0D\u662F\u5408\u6CD5 JSON" };
  }
  const parsed = parseBalance(payload, (opts.now ?? /* @__PURE__ */ new Date()).toISOString());
  if (!parsed) return { ok: false, message: "\u4F59\u989D\u63A5\u53E3\u8FD4\u56DE\u91CC\u6CA1\u6709 balance_infos" };
  return { ok: true, snapshot: parsed };
}
function parseBalance(payload: any, updatedAt: any) {
  if (!payload || typeof payload !== "object") return null;
  const o = payload;
  const rows = Array.isArray(o.balance_infos) ? o.balance_infos : null;
  if (!rows || rows.length === 0) return null;
  const infos: any[] = [];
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
function numOr02(v: any) {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  if (typeof v === "string") {
    const n = Number(v.trim());
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}
function currencySymbol(currency: any) {
  if (currency === "CNY") return "\xA5";
  if (currency === "USD") return "$";
  return `${currency} `;
}
function formatBalance(v: any, currency: any) {
  if (!Number.isFinite(v)) return "\u2014";
  return `${currencySymbol(currency)}${v.toFixed(2)}`;
}
function formatUpdatedAt(iso: any) {
  if (!iso) return "\u672A\u5237\u65B0";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "\u672A\u5237\u65B0";
  const p = (n: any) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

export { balanceUrl, fetchBalance, parseBalance, numOr02, currencySymbol, formatBalance, formatUpdatedAt };
