/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { cutByBudget } from "./chunker";
let DEFAULT_MAX_TOKENS = 8192;
let MIN_CHUNK_CHARS = 1500;
let MAX_CHUNK_CHARS = 8192;
let MIN_COMPLETION_TOKENS = 512;
function chunkMaxChars(maxTokens: Loose = DEFAULT_MAX_TOKENS) {
  const raw = Math.floor(maxTokens * 0.9);
  const floor = Math.min(MIN_CHUNK_CHARS, raw);
  return Math.max(1, Math.min(MAX_CHUNK_CHARS, Math.max(floor, raw)));
}
function completionBudget(chars: Loose, cap: Loose = DEFAULT_MAX_TOKENS) {
  return Math.min(cap, Math.max(MIN_COMPLETION_TOKENS, Math.ceil(chars / 0.9)));
}
function splitBlock(text: Loose, maxChars: Loose = chunkMaxChars()) {
  return cutByBudget(text, 0, text.length, maxChars);
}

export { DEFAULT_MAX_TOKENS, MIN_CHUNK_CHARS, MAX_CHUNK_CHARS, MIN_COMPLETION_TOKENS, chunkMaxChars, completionBudget, splitBlock };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
