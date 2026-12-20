/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
function redactKey(text: Loose, key: Loose) {
  const k = key.trim();
  return k.length >= 8 ? text.split(k).join("***") : text;
}
async function checkApiKey(opts: Loose) {
  const key = opts.apiKey.trim();
  if (!key) return { ok: false, message: "\u8BF7\u5148\u586B\u5165 API Key" };
  if (!opts.baseUrl.trim()) return { ok: false, message: "\u8BF7\u5148\u586B\u63A5\u53E3\u5730\u5740" };
  let res: Loose;
  try {
    res = await opts.fetcher(modelsUrl(opts.baseUrl), {
      method: "GET",
      headers: { Authorization: `Bearer ${key}` },
      body: ""
    });
  } catch (e: Loose) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, message: `\u8FDE\u63A5\u5931\u8D25\uFF1A${redactKey(msg, key)}` };
  }
  if (res.status >= 200 && res.status < 300) {
    return { ok: true, message: "\u5BC6\u94A5\u53EF\u7528" };
  }
  if (res.status === 401 || res.status === 403) {
    return { ok: false, message: `\u5BC6\u94A5\u65E0\u6548\uFF08HTTP ${res.status}\uFF09` };
  }
  if (res.status === 404) {
    return { ok: false, message: "\u8BE5\u5730\u5740\u6CA1\u6709 /models \u63A5\u53E3\uFF0C\u8BF7\u68C0\u67E5\u63A5\u53E3\u5730\u5740\uFF08HTTP 404\uFF09" };
  }
  const detail = redactKey((res.text || "").slice(0, 160), key);
  return { ok: false, message: `\u68C0\u6D4B\u5931\u8D25\uFF08HTTP ${res.status}\uFF09${detail ? `\uFF1A${detail}` : ""}` };
}
async function fetchModels(opts: Loose) {
  const key = opts.apiKey.trim();
  if (!key) return { ok: false, models: [], message: "\u8BF7\u5148\u586B\u5165 API Key \u5E76\u901A\u8FC7\u68C0\u6D4B" };
  let res: Loose;
  try {
    res = await opts.fetcher(modelsUrl(opts.baseUrl), {
      method: "GET",
      headers: { Authorization: `Bearer ${key}` },
      body: ""
    });
  } catch (e: Loose) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, models: [], message: `\u8FDE\u63A5\u5931\u8D25\uFF1A${redactKey(msg, key)}` };
  }
  if (res.status < 200 || res.status >= 300) {
    const detail = redactKey((res.text || "").slice(0, 160), key);
    return {
      ok: false,
      models: [],
      message: `\u62C9\u53D6\u5931\u8D25\uFF08HTTP ${res.status}\uFF09${detail ? `\uFF1A${detail}` : ""}`
    };
  }
  let payload: Loose;
  try {
    payload = res.json ? await res.json() : JSON.parse(res.text);
  } catch {
    return { ok: false, models: [], message: "\u8FD4\u56DE\u5185\u5BB9\u4E0D\u662F\u5408\u6CD5 JSON" };
  }
  const models = parseModels(payload);
  if (models.length === 0) {
    return { ok: false, models: [], message: "\u63A5\u53E3\u6CA1\u6709\u8FD4\u56DE\u4EFB\u4F55\u6A21\u578B\u540D" };
  }
  return { ok: true, models, message: `\u53D6\u5230 ${models.length} \u4E2A\u6A21\u578B` };
}
function parseModels(payload: Loose) {
  const rows = extractRows(payload);
  const ids = rows.map((row: Loose) => {
    if (typeof row === "string") return row;
    if (row && typeof row === "object") {
      const o = row;
      for (const field of ["id", "name", "model"]) {
        if (typeof o[field] === "string") return o[field];
      }
    }
    return "";
  }).map((s: Loose) => s.trim()).filter((s: Loose) => s.length > 0);
  return [...new Set(ids)].sort((a: Loose, b: Loose) => a.localeCompare(b));
}
function extractRows(payload: Loose) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  const o = payload;
  for (const field of ["data", "models", "result"]) {
    if (Array.isArray(o[field])) return o[field];
  }
  return [];
}
function modelsUrl(baseUrl: Loose) {
  const base = baseUrl.trim().replace(/\/+$/, "");
  if (/\/models$/.test(base)) return base;
  return `${base}/models`;
}

export { redactKey, checkApiKey, fetchModels, parseModels, extractRows, modelsUrl };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
