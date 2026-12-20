/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
// 文档整理小助手 · 手动触发的 AI 辅助（仅补全本地无法确定的缺失标题）
import { applyOrganizerAiSuggestions } from "./core";
import { chat } from "../ai/transport";
import { obsidianFetcher } from "../ai/obsidianFetcher";

export function cleanAiTitle(raw: Loose, marker: string) {
  let s = String(raw ?? "").trim()
    .replace(/^```[a-zA-Z]*\s*/, "")
    .replace(/\s*```$/, "")
    .trim();
  s = (s.split(/\r?\n/)[0] ?? "").trim();
  s = s.replace(/^["'“”‘’`]+|["'“”‘’`]+$/g, "");
  s = s.trim();
  if (marker) s = s.replace(new RegExp(`^${marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*[:：]?\\s*`), "").trim();
  s = s.replace(/^(?:标题|章节标题|title)\s*[:：]\s*/i, "").trim();
  if (/[。！？]$/.test(s)) s = s.replace(/[。！？]+$/, "").trim();
  return s.slice(0, 60);
}

export async function runOrganizerAiAssist(plan: Loose, options: Loose) {
  const tasks = Array.isArray(plan.aiTasks) ? plan.aiTasks : [];
  if (tasks.length === 0) {
    return { plan, used: false, requests: 0, errors: [], suggestions: [] };
  }
  if (!options || !options.consentAccepted) {
    throw new Error("尚未在设置页确认「已阅览发送范围说明」，不能发送片段给模型");
  }
  if (!options.apiKey) {
    throw new Error("没有可用的 API Key，无法调用 AI 辅助");
  }
  const fetcher = options.fetcher || obsidianFetcher;
  const maxTasks = Math.max(1, Math.min(20, options.maxTasks ?? 10));
  const suggestions: Loose[] = [];
  const errors: string[] = [];
  let requests = 0;
  for (const task of tasks.slice(0, maxTasks)) {
    const system = "你是小说文档整理助手。根据给出的章节标记和正文片段，提取或推断一个简短的章节标题。只输出标题文字本身，不要包含章节号、引号、书名号、标点或任何解释；如果无法确定，输出空字符串。";
    const user = `章节标记：${task.marker}\n正文片段（仅供理解上下文）：\n${task.snippet || ""}\n\n只输出标题文字。`;
    requests += 1;
    try {
      const res = await chat(
        {
          baseUrl: options.baseUrl,
          apiKey: options.apiKey,
          model: options.model,
          system,
          user,
          temperature: 0,
          maxTokens: 64,
        },
        fetcher,
        { retries: options.retries ?? 0, baseDelayMs: 200 }
      );
      if (!res || !res.ok) {
        errors.push(`${task.sourcePath}：${res?.error || "AI 请求失败"}`);
        continue;
      }
      const title = cleanAiTitle(res.text, task.marker);
      if (title) suggestions.push({ taskId: task.id, title });
    } catch (err: Loose) {
      errors.push(`${task.sourcePath}：${err?.message || String(err)}`);
    }
  }
  if (tasks.length > maxTasks) {
    errors.push(`本次仅对前 ${maxTasks} 个不确定项调用 AI，其余保持本地结果并列为待人工确认`);
  }
  const nextPlan = suggestions.length > 0 ? applyOrganizerAiSuggestions(plan, suggestions) : plan;
  return { plan: nextPlan, used: suggestions.length > 0, requests, errors, suggestions };
}
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument -- 恢复规则检查 */
