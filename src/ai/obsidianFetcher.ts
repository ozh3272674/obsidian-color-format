/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import * as obsidian from "obsidian";

let REQUEST_TIMEOUT_MS = 45e3;
let obsidianFetcher = async (url: Loose, init: Loose) => {
  let timer: Loose;
  const timeout = new Promise<never>((_: Loose, reject: Loose) => {
    timer = window.setTimeout(
      () => reject(new Error(`\u8BF7\u6C42\u8D85\u65F6\uFF08>${REQUEST_TIMEOUT_MS / 1e3}s \u65E0\u54CD\u5E94\uFF09`)),
      REQUEST_TIMEOUT_MS
    );
  });
  try {
    const res = await Promise.race([
      (0, obsidian.requestUrl)({
        url,
        method: init.method,
        headers: init.headers,
        body: init.body,
        // 自己判断状态码，不走异常路径——否则 HTTP 500 会被包成异常，
        // 重试逻辑拿不到 status，也就无法区分「值得重试」和「不该重试」。
        throw: false
      }),
      timeout
    ]);
    const text = res.text ?? "";
    return {
      status: res.status,
      text,
      /**
       * 解析响应体。
       *
       * **必须优先用 text 自己解析，不能优先用 `res.json`**（2026-12-01 实修）。
       *
       * 踩过的坑：曾写成「res.json 有值就用它」，结果 `requestUrl` 在
       * HTTP 200 的情况下返回的 `res.json` 是一个**空对象 `{}`**（truthy），
       * 于是上层拿到 `{}`、取不到 `choices[0].message.content`，
       * 判定为 `bad-response` —— 而 `res.text` 里明明是完整的
       * `{"id":...,"object":"chat.completion","choices":[...]}`。
       *
       * 日志证据（用户实机）：
       *   HTTP 200，body={"id":"ed2655ac-...","object":"chat.completion",...}
       * 这正是「服务端回得好好的、插件却说没内容」的原因。
       *
       * 现在的顺序：text 非空就解析 text；只有 text 为空时才退回落日式 res.json。
       * 解析失败抛出，由 transport 记为 bad-response 并带上原文片段。
       */
      json: async () => {
        if (text.length > 0) return JSON.parse(text);
        if (res.json !== void 0 && res.json !== null) return res.json;
        return JSON.parse(text);
      }
    };
  } finally {
    if (timer !== void 0) window.clearTimeout(timer);
  }
};

export { REQUEST_TIMEOUT_MS, obsidianFetcher };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
