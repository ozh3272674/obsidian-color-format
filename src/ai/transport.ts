/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
let sleep = (ms: Loose) => new Promise<void>((r: Loose) => window.setTimeout(() => r(void 0), ms));
function endpoint(baseUrl: Loose) {
  const base = baseUrl.replace(/\/+$/, "");
  return /\/chat\/completions$/.test(base) ? base : `${base}/chat/completions`;
}
async function chat(req: Loose, fetcher: Loose, opts: Loose = {}) {
  const retries = opts.retries ?? 1;
  const baseDelay = opts.baseDelayMs ?? 400;
  const url = endpoint(req.baseUrl);
  const body = JSON.stringify({
    model: req.model,
    messages: [
      { role: "system", content: req.system },
      { role: "user", content: req.user }
    ],
    temperature: req.temperature ?? 0,
    max_tokens: req.maxTokens,
    stream: false,
    // 显式关闭「思考过程」。不同厂商字段名不同，这里同时给常见的几种；
    // 兼容 OpenAI 的服务会忽略不认识的字段，不会报错。
    // 不关的后果见 ChatRequest.reasoning 的注释（正文为空或被截断）。
    ...req.reasoning === true ? {} : {
      reasoning_effort: "none",
      enable_thinking: false,
      thinking: { type: "disabled" },
      reasoning: { enabled: false }
    }
  });
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${req.apiKey}`
  };
  let lastError = "";
  let lastStatus: Loose;
  let failureKind: Loose;
  const key = req.apiKey.trim();
  const redact = (s: Loose) => key.length >= 8 ? s.split(key).join("***") : s;
  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    try {
      const res = await fetcher(url, { method: "POST", headers, body });
      lastStatus = res.status;
      if (res.status >= 200 && res.status < 300) {
        let data: Loose;
        let parseError = "";
        const rawText = res.text ?? "";
        try {
          if (rawText.length > 0) {
            data = JSON.parse(rawText);
          } else if (res.json) {
            data = await res.json();
          }
        } catch (e: Loose) {
          parseError = e instanceof Error ? e.message : String(e);
        }
        if (data && !data.choices && res.json) {
          try {
            const alt = await res.json();
            if (alt?.choices) data = alt;
          } catch {
          /* 忽略非关键错误 */
        }
        }
        const choice = data?.choices?.[0];
        const msg = choice?.message;
        const text = msg?.content;
        const finish = choice?.finish_reason;
        if (finish === "length" && typeof text === "string" && text.length > 0) {
          lastError = redact(
            `\u8F93\u51FA\u88AB max_tokens \u622A\u65AD\uFF08finish_reason=length\uFF0C\u4EC5\u8FD4\u56DE ${text.length} \u5B57\uFF09\u3002\u8BF7\u8C03\u9AD8\u300C\u5355\u6BB5\u8F93\u51FA\u4E0A\u9650\u300D\uFF0C\u6216\u5148\u9009\u4E2D\u8F83\u77ED\u7684\u4E00\u6BB5\u518D\u7F8E\u5316\u3002`
          );
          failureKind = "truncated";
          // B-29：截断后重发完全相同请求（max_tokens 不变）必然再次截断，直接返回。
          return { ok: false, error: lastError, attempts: attempt, status: res.status, failureKind };
        }
        const reasoning = msg?.reasoning_content;
        if (typeof text === "string" && text.length > 0) {
          return { ok: true, text, attempts: attempt, status: res.status, usage: usageOf(data) };
        }
        if (typeof reasoning === "string" && reasoning.length > 0) {
          lastError = redact(
            "\u6A21\u578B\u53EA\u8F93\u51FA\u4E86\u601D\u8003\u8FC7\u7A0B\uFF0C\u6B63\u6587\u4E3A\u7A7A\u2014\u2014\u5F53\u524D\u6A21\u578B\u662F\u63A8\u7406\u6A21\u578B\uFF0Ctoken \u88AB\u601D\u8003\u5360\u7528\u3002\u8BF7\u5728\u8BBE\u7F6E\u91CC\u6362\u7528\u975E\u63A8\u7406\u6A21\u578B\uFF08\u5982 deepseek-chat\uFF09\uFF0C\u6216\u8C03\u9AD8\u300C\u5355\u6BB5\u8F93\u51FA\u4E0A\u9650\u300D\u3002"
          );
          failureKind = "bad-response";
          return { ok: false, error: lastError, attempts: attempt, status: res.status, failureKind };
        }
        const snippet = (res.text || "").slice(0, 300);
        lastError = redact(
          parseError ? `\u54CD\u5E94\u4E0D\u662F\u5408\u6CD5 JSON\uFF08${parseError}\uFF09\uFF1BHTTP ${res.status}\uFF0Cbody=${snippet}` : `\u54CD\u5E94\u91CC\u6CA1\u6709 choices[0].message.content\uFF1BHTTP ${res.status}\uFF0Cbody=${snippet}`
        );
        failureKind = "bad-response";
        if (parseError) {
          return { ok: false, error: lastError, attempts: attempt, status: res.status, failureKind };
        }
      } else {
        lastError = redact(`HTTP ${res.status}\uFF1A${(res.text || "").slice(0, 200)}`);
        if (res.status === 401 || res.status === 403) failureKind = "auth";
        else if (res.status === 429) failureKind = "rate-limit";
        else if (res.status >= 500) failureKind = "server";
        else if (res.status >= 400) failureKind = "bad-request";
        if (res.status < 500 && res.status !== 429) {
          return { ok: false, error: lastError, attempts: attempt, status: res.status, failureKind };
        }
      }
    } catch (e: Loose) {
      const msg = e instanceof Error ? e.message : String(e);
      lastError = redact(msg);
      const isTimeout = /超时|timeout/i.test(msg);
      failureKind = isTimeout ? "timeout" : "network";
      if (isTimeout) {
        return { ok: false, error: lastError, attempts: attempt, failureKind };
      }
    }
    if (attempt <= retries) await sleep(baseDelay * attempt);
  }
  return {
    ok: false,
    error: lastError || "\u672A\u77E5\u9519\u8BEF",
    attempts: retries + 1,
    status: lastStatus,
    failureKind: failureKind ?? "network"
  };
}
function usageOf(data: Loose) {
  const raw = data?.usage;
  if (!raw || typeof raw !== "object") return void 0;
  const o = raw;
  const num = (v: Loose) => typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0;
  const prompt = num(o.prompt_tokens) || num(o.input_tokens);
  const completion = num(o.completion_tokens) || num(o.output_tokens);
  const details = o.prompt_tokens_details ?? o.input_tokens_details;
  const cached = num(o.prompt_cache_hit_tokens) || num(o.cache_read_input_tokens) || (details ? num(details.cached_tokens) : 0);
  if (prompt === 0 && completion === 0) return void 0;
  const hit = Math.min(cached, prompt);
  return { input: Math.max(0, prompt - hit), cachedInput: hit, output: completion };
}
function fingerprint(text: Loose) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return `${text.length.toString(16)}-${h.toString(16).padStart(8, "0")}`;
}

export { sleep, endpoint, chat, usageOf, fingerprint };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
