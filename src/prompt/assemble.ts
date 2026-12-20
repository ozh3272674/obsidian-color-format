/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { TASK_ORDER, resolveTaskSection } from "./tasks";
import { SKILL_SMART_FORMAT } from "./skills";
let MAX_SKILL_CHARS = 32e3;
function enabledTasks(features: Loose) {
  return TASK_ORDER.filter((k: Loose) => features[k]);
}
function hasContext(ctx: Loose) {
  return Boolean((ctx.contextBefore ?? "").trim() || (ctx.contextAfter ?? "").trim());
}
function buildUserMessage(ctx: Loose) {
  const parts: Loose[] = [];
  const before = (ctx.contextBefore ?? "").trim();
  const after = (ctx.contextAfter ?? "").trim();
  if (before) parts.push("\u3010\u4E0A\u6587\u53C2\u8003\uFF0C\u52FF\u4FEE\u6539\u3011", before, "");
  parts.push("\u3010\u5F85\u6821\u5BF9\u6B63\u6587\u3011", ctx.text);
  parts.push(
    "",
    "\uFF08\u53EA\u8F93\u51FA\u4E0A\u65B9\u3010\u5F85\u6821\u5BF9\u6B63\u6587\u3011\u7684\u4FEE\u6B63\u7ED3\u679C\uFF1B\u4E0A\u6587/\u4E0B\u6587\u53C2\u8003\u4EC5\u4F9B\u7406\u89E3\uFF0C\u52FF\u5199\u5165\u8F93\u51FA\u3002\uFF09"
  );
  if (after) parts.push("", "\u3010\u4E0B\u6587\u53C2\u8003\uFF0C\u52FF\u4FEE\u6539\u3011", after);
  return parts.join("\n");
}
function assembleSystemPrompt(ctx: Loose) {
  const tasks = enabledTasks(ctx.features);
  const skill = (ctx.skill?.trim() || SKILL_SMART_FORMAT).slice(0, MAX_SKILL_CHARS);
  const allowDelete = ctx.features.ads || ctx.features.watermark;
  const punctuationOnly = ctx.features.punctuation && !allowDelete && !ctx.features.paragraphs && !ctx.features.mergeLines;
  const constraints: Loose[] = [];
  if (punctuationOnly) {
    constraints.push("\u6C49\u5B57\u5B57\u5E8F\u5FC5\u987B\u4E0E\u8F93\u5165\u5B8C\u5168\u4E00\u81F4\uFF0C\u4E0D\u5F97\u589E\u5220\u4EFB\u4F55\u6C49\u5B57\u3002");
  } else if (allowDelete) {
    constraints.push("\u9664\u5E7F\u544A\u4E0E\u6C34\u5370\u5916\uFF0C\u4E0D\u5F97\u589E\u5220\u4EFB\u4F55\u6B63\u6587\u5185\u5BB9\uFF1B\u8FD9\u4E9B\u5220\u9664\u5FC5\u987B\u6574\u884C\u6216\u6574\u6BB5\u6210\u5757\uFF0C\u4E0D\u8981\u9010\u5B57\u5220\u9664\u3002");
  } else {
    constraints.push("\u4E0D\u5F97\u589E\u5220\u4EFB\u4F55\u6B63\u6587\u5185\u5BB9\uFF0C\u4E0D\u5F97\u6539\u53D8\u6C49\u5B57\u5B57\u5E8F\u3002");
  }
  constraints.push("\u4E0D\u5F97\u66FF\u6362\u540C\u4E49\u8BCD\u3001\u4E0D\u5F97\u6DA6\u8272\u3001\u4E0D\u5F97\u8C03\u6574\u8BED\u5E8F\u3001\u4E0D\u5F97\u5408\u5E76\u6216\u62C6\u5206\u53E5\u5B50\u3002");
  constraints.push("\u4E0D\u5F97\u628A \u7684 / \u5730 / \u5F97 \u4E92\u76F8\u66FF\u6362\u3002");
  constraints.push("\u4E0D\u5F97\u6DFB\u52A0\u6807\u9898\u3001\u7F16\u53F7\u3001\u9879\u76EE\u7B26\u53F7\u7B49\u4F60\u8BA4\u4E3A\u66F4\u597D\u7684\u7ED3\u6784\u3002");
  constraints.push("\u65E0\u6CD5\u5224\u65AD\u65F6\u4FDD\u6301\u539F\u6837\uFF1B\u4E0D\u786E\u5B9A\u65F6\u4FDD\u7559\uFF0C\u4E0D\u8981\u7F16\u9020\u3002");
  if (ctx.keepHtml) constraints.push("\u4FDD\u7559\u8F93\u5165\u4E2D\u7684 HTML \u6807\u7B7E\u4E0E\u5B9E\u4F53\uFF0C\u4E0D\u8981\u5220\u9664\u6216\u6539\u5199\u3002");
  constraints.push("\u53EA\u8F93\u51FA\u6574\u7406\u540E\u7684\u6B63\u6587\u672C\u8EAB\uFF0C\u4E0D\u8981\u89E3\u91CA\u3001\u4E0D\u8981\u52A0\u524D\u540E\u7F00\u3001\u4E0D\u8981\u7528\u4EE3\u7801\u5757\u5305\u88F9\u3002");
  const scope = tasks.length > 0 ? `\u672C\u6B21\u53EA\u505A\u8FD9\u4E9B\u4E8B\uFF1A${tasks.map((t: Loose) => resolveTaskSection(t, ctx.taskPrompts, skill)).join("\n")}` : "\u672C\u6B21\u4E0D\u505A\u4EFB\u4F55\u4FEE\u6539\uFF0C\u539F\u6837\u8FD4\u56DE\u8F93\u5165\u3002";
  return [
    skill,
    "",
    `\u3010\u8F93\u5165\u8BF4\u660E\u3011\u4F60\u6536\u5230\u7684\u662F\u4E00\u4E2A\u6B63\u6587\u7247\u6BB5\uFF0C\u4E0D\u542B\u4EFB\u4F55 Markdown \u6807\u8BB0\uFF0C\u4E0D\u5FC5\u8003\u8651\u6807\u9898\u5C42\u7EA7\u3001\u94FE\u63A5\u3001\u4EE3\u7801\u5757\u2014\u2014\u5B83\u4EEC\u4E0D\u4F1A\u51FA\u73B0\u5728\u4F60\u7684\u8F93\u5165\u91CC\u3002\u6267\u884C\u8303\u56F4\uFF1A${rangeLabel(ctx.range)}\u3002`,
    ...hasContext(ctx) ? [
      "\u82E5\u6D88\u606F\u4E2D\u5E26\u6709\u3010\u4E0A\u6587\u53C2\u8003\u3011\u6216\u3010\u4E0B\u6587\u53C2\u8003\u3011\uFF0C\u5B83\u4EEC**\u4EC5\u4F9B\u7406\u89E3\u4E0A\u4E0B\u6587**\uFF0C\u4E0D\u5F97\u51FA\u73B0\u5728\u4F60\u7684\u8F93\u51FA\u91CC\uFF0C\u4E5F\u4E0D\u5F97\u88AB\u4FEE\u6539\u6216\u7EED\u5199\u3002"
    ] : [],
    "",
    `\u3010\u672C\u6B21\u6267\u884C\u8303\u56F4\u3011
${scope}`,
    "",
    "\u3010\u786C\u6027\u7EA6\u675F\uFF08\u672C\u6B21\uFF09\u3011",
    constraints.map((c: Loose, i: Loose) => `${i + 1}. ${c}`).join("\n")
  ].join("\n");
}
function rangeLabel(range2: Loose) {
  if (range2 === "selection") return "\u4EC5\u9009\u4E2D\u7684\u7247\u6BB5";
  if (range2 === "chapter") return "\u5F53\u524D\u7AE0\u8282";
  return "\u5168\u6587\u5206\u6BB5\u5904\u7406";
}

export { MAX_SKILL_CHARS, enabledTasks, hasContext, buildUserMessage, assembleSystemPrompt, rangeLabel };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
