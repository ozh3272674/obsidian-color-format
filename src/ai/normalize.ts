/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { acceptModelOutput } from "../pipeline/controller";
function outputCandidates(raw: Loose) {
  const out = [raw];
  const trimmed = raw.trim();
  if (trimmed !== raw) out.push(trimmed);
  const whole = trimmed.match(/^```[^\n]*\n([\s\S]*?)\n?```$/);
  if (whole?.[1]) out.push(whole[1]);
  for (const m of trimmed.matchAll(/```[^\n]*\n([\s\S]*?)\n?```/g)) {
    if (m[1]) out.push(m[1]);
  }
  const lines = trimmed.split("\n");
  const first = lines[0]?.trim() ?? "";
  if (lines.length > 1 && first.length <= 40 && /[：:]$/.test(first)) {
    const rest = lines.slice(1).join("\n");
    out.push(rest);
    const inner = rest.trim().match(/^```[^\n]*\n([\s\S]*?)\n?```$/);
    if (inner?.[1]) out.push(inner[1]);
  }
  const seen = /* @__PURE__ */ new Set();
  const unique: Loose[] = [];
  for (const c of out) {
    if (c.length === 0 || seen.has(c)) continue;
    seen.add(c);
    unique.push(c);
  }
  return unique;
}
function pickValidOutput(job: Loose, raw: Loose, opts: Loose = {}) {
  for (const candidate of outputCandidates(raw)) {
    if (acceptModelOutput(job, candidate, opts).ok) return candidate;
  }
  return null;
}

export { outputCandidates, pickValidOutput };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
