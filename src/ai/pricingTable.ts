/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { costSymbol } from "../pipeline/segment";
let BUILTIN_PRICE_TABLE = {
  checkedAt: "2026-12-02",
  sourceUrl: "https://api-docs.deepseek.com/zh-cn/quick_start/pricing",
  models: {
    "deepseek-flash": {
      peak: { inputMiss: 2, inputHit: 0.04, output: 8 },
      offPeak: { inputMiss: 1, inputHit: 0.02, output: 4 }
    },
    "deepseek-v4-pro": {
      peak: { inputMiss: 9, inputHit: 0.3, output: 27 },
      offPeak: { inputMiss: 4.5, inputHit: 0.15, output: 13.5 }
    }
  }
};
let LEGACY_ALIASES: Record<string, string> = {
  "deepseek-v4-flash": "deepseek-flash",
  "deepseek-v4-flash-vision-exp": "deepseek-flash"
};
function normalizeModelId(model: Loose) {
  const s = model.trim().toLowerCase();
  if (!s) return "";
  const slash = s.lastIndexOf("/");
  return slash >= 0 ? s.slice(slash + 1) : s;
}
function findModelPrice(model: Loose, table: Loose = BUILTIN_PRICE_TABLE) {
  const id = normalizeModelId(model);
  if (!id) return null;
  const resolved = LEGACY_ALIASES[id] ?? id;
  const price = table.models[resolved];
  if (!price) return null;
  return { modelId: resolved, price };
}
function describeTier(tier: Loose, currency: Loose = "CNY") {
  const sym = costSymbol(currency);
  return `\u672A\u547D\u4E2D ${sym}${tier.inputMiss} \xB7 \u547D\u4E2D ${sym}${tier.inputHit} \xB7 \u8F93\u51FA ${sym}${tier.output}\uFF08\u5143/\u767E\u4E07 tokens\uFF09`;
}

export { BUILTIN_PRICE_TABLE, LEGACY_ALIASES, normalizeModelId, findModelPrice, describeTier };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
