// src/pipeline/budget.ts
var DEFAULT_MAX_TOKENS = 8192;
var MIN_CHUNK_CHARS = 1500;
var MAX_CHUNK_CHARS = 8192;
var MIN_COMPLETION_TOKENS = 512;
function chunkMaxChars(maxTokens = DEFAULT_MAX_TOKENS) {
  const raw = Math.floor(maxTokens * 0.9);
  const floor = Math.min(MIN_CHUNK_CHARS, raw);
  return Math.max(1, Math.min(MAX_CHUNK_CHARS, Math.max(floor, raw)));
}
function completionBudget(chars, cap = DEFAULT_MAX_TOKENS) {
  return Math.min(cap, Math.max(MIN_COMPLETION_TOKENS, Math.ceil(chars / 0.9)));
}
function splitBlock(text, maxChars = chunkMaxChars()) {
  return cutByBudget(text, 0, text.length, maxChars);
}
