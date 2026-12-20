/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { enabledTasks } from "../prompt/assemble";
function only(base: Loose, keys: Loose) {
  const out = { ...base };
  for (const k of Object.keys(out)) out[k] = false;
  for (const k of keys) out[k] = true;
  return out;
}
function resolveOneClick(features: Loose, picked: Loose) {
  const out = { ...features };
  const useAll = picked.length === 0;
  for (const k of Object.keys(out)) {
    out[k] = features[k] === true && (useAll || picked.includes(k));
  }
  return out;
}
function resolveFeatures(preset: Loose, base: Loose, picked: Loose) {
  if (preset === "selection" || preset === "document") {
    return resolveOneClick(base, picked ?? []);
  }
  return singleFeature(preset, base);
}
function singleFeature(preset: Loose, base: Loose) {
  switch (preset) {
    case "punctuation":
      return only(base, ["punctuation"]);
    case "symbols":
      return only(base, ["symbols"]);
    // H02：合并硬换行。允许改写行结构，但不得删字、不得补标点。
    case "lines":
      return only(base, ["mergeLines"]);
    // H09 + H10：纯后置处理，不发请求也能生效（见 cleanup.postProcess）。
    case "blankLines":
      return only(base, ["blankLines"]);
    case "indent":
      return only(base, ["indent"]);
    // H04：统一对话符号
    case "dialogue":
      return only(base, ["dialogue"]);
    // H05 + H06：改字类，必须收紧保真校验（见 runner.acceptOptionsFor）
    case "garble":
      return only(base, ["garble"]);
    case "masked":
      return only(base, ["maskedChars"]);
    // H07 + H08：删水印与站宣，二者常同时出现，合成一条命令
    case "ads":
      return only(base, ["ads", "watermark"]);
    // H01：HTML 清理（本地可完成，不需要模型判断）
    case "html":
      return only(base, ["htmlClean"]);
    case "document":
    default:
      return { ...base };
  }
}
function hasWork(features: Loose) {
  return enabledTasks(features).length > 0;
}

export { only, resolveOneClick, resolveFeatures, singleFeature, hasWork };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
