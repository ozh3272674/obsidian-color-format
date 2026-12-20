/*
 * AI 一键美化（color-format）
 * 结构层移植自 ColorTxt（MPL-2.0）：https://github.com/ssnangua/ColorTxt
 * 本文件为构建产物，请勿直接编辑。
 */
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/main.ts
var main_exports = {};
__export(main_exports, {
  ColorFormatPlugin: () => ColorFormatPlugin,
  KIND_ADVICE: () => KIND_ADVICE,
  PRESET_OF: () => PRESET_OF,
  applyChangesWithPreflight: () => applyChangesWithPreflight,
  default: () => main_default,
  presetOf: () => presetOf,
  rejectSummary: () => rejectSummary,
  runLocalFormat: () => runLocalFormat
});
module.exports = __toCommonJS(main_exports);

// src/prompt/tasks.ts
var TASK_SECTIONS = {
  mergeLines: "\u3010\u5408\u5E76\u786C\u6362\u884C\u3011\u628A\u88AB\u786C\u65AD\u5F00\u7684\u540C\u4E00\u53E5\u8BDD\u63A5\u56DE\u53BB\uFF1B\u8BD7\u6B4C\u3001\u6B4C\u8BCD\u3001\u523B\u610F\u5355\u72EC\u6210\u884C\u3001\u5217\u8868\u9879\u3001\u5BF9\u8BDD\u8F6E\u6B21\u4FDD\u7559\u65AD\u884C\u3002",
  ads: "\u3010\u5220\u9664\u7AD9\u70B9\u5BA3\u4F20\u884C\u3011\u53EA\u5220\u8BDD\u672F\u4E0E\u8F7D\u4F53\u53CC\u8BC1\u636E\u9F50\u5168\u7684\u63A8\u5E7F\u884C\uFF1B\u60C5\u8282\u91CC\u6B63\u5F53\u51FA\u73B0\u7684\u7F51\u5740\u4FDD\u7559\u3002\u5220\u884C\u540E\u8981\u7F1D\u5408\u88AB\u5207\u65AD\u7684\u5206\u53E5\uFF0C\u5220\u6389\u60AC\u7A7A\u7684\u5F15\u5BFC\u8BED\u3002",
  watermark: "\u3010\u5220\u9664\u6C34\u5370\u6742\u7B26\u3011\u5220\u9664\u6563\u843D\u7684\u88C5\u9970\u7B26\u53F7\u4E0E\u7AD9\u540D\u6587\u5B57\uFF0C\u4E0D\u8981\u8FD8\u539F\u6C34\u5370\u542B\u4E49\u3002",
  maskedChars: "\u3010\u8FD8\u539F\u5C4F\u853D\u5B57\u3011\u4EC5\u5728\u4E0A\u4E0B\u6587\u8DB3\u591F\u660E\u786E\u65F6\u8FD8\u539F\uFF0C\u4E0D\u786E\u5B9A\u4FDD\u6301\u539F\u6837\u3002",
  garble: "\u3010\u4FEE\u590D\u4E71\u7801\u3011\u4EC5\u5728\u80FD\u786E\u5B9A\u539F\u5B57\u65F6\u4FEE\u590D\uFF0C\u4E0D\u786E\u5B9A\u4FDD\u6301\u539F\u6837\u3002",
  htmlClean: "\u3010\u6E05\u7406 HTML \u6B8B\u7559\u3011\u89E3\u7801 HTML \u5B9E\u4F53\uFF0C\u53BB\u6389\u6B8B\u7559\u6807\u7B7E\u3002",
  punctuation: "\u3010\u8865\u6807\u70B9\u3011\u7ED9\u7F3A\u6807\u70B9\u7684\u53E5\u5B50\u65AD\u53E5\u5E76\u8865\u53E5\u672B\u70B9\u53F7\u3002\u5B81\u53EF\u5C11\u52A0\uFF0C\u4E0D\u53EF\u591A\u52A0\uFF1B\u4E0D\u8981\u7ED9\u6BCF\u4E2A\u77ED\u53E5\u90FD\u52A0\u9017\u53F7\u3002",
  symbols: "\u3010\u89C4\u8303\u6807\u70B9\u3011\u7701\u7565\u53F7\u4E3A\u2026\u2026\uFF08\u516D\u70B9\uFF09\uFF0C\u7834\u6298\u53F7\u4E3A\u2014\u2014\uFF08\u4E24\u5B57\u7EBF\uFF09\uFF0C\u8FDE\u7EED\u6807\u70B9\u6536\u655B\uFF0C\u5F15\u53F7\u6210\u5BF9\u5916\u53CC\u5185\u5355\u3002",
  dialogue: "\u3010\u7EDF\u4E00\u5BF9\u8BDD\u7B26\u53F7\u3011\u53EA\u6539\u771F\u6B63\u7684\u5BF9\u767D\uFF1B\u4E66\u540D\u3001\u5143\u4FE1\u606F\u5757\u3001\u7AE0\u8282\u6807\u9898\u3001\u65C1\u767D\u3001\u3010\u3011\u4E2D\u7684\u7269\u54C1\u540D\u4E0D\u52A8\u3002",
  paragraphs: [
    "\u3010\u5206\u6BB5\u3011\u6309\u8BDD\u9898\u8F6C\u6362\u3001\u7BC7\u7AE0\u6807\u8BB0\u3001\u5BF9\u8BDD\u8F6E\u6B21\u65AD\u6BB5\u3002\u53EA\u63D2\u5165\u6362\u884C\uFF0C\u4E0D\u6539\u5B57\u3001\u4E0D\u5E76\u53E5\u3001\u4E0D\u62C6\u53E5\u3002",
    "\u539F\u6587\u4E2D\u300C\u3002 \u300D\u300C\uFF01 \u300D\u300C\uFF1F \u300D\u300C\u2026 \u300D\u300C\u201D \u300D\u8FD9\u7C7B\u300C\u53E5\u672B\u6807\u70B9 + \u7A7A\u767D + \u6B63\u6587\u300D\u7684\u4F4D\u7F6E\uFF0C\u662F\u5DF2\u7ECF\u6807\u597D\u7684\u5206\u6BB5\u70B9\uFF1A",
    "\u8BF7\u628A\u90A3\u4E2A\u7A7A\u767D\u6362\u6210\u4E00\u4E2A\u7A7A\u884C\uFF08\u4E24\u6BB5\u4E4B\u95F4\u6070\u597D\u7A7A\u4E00\u884C\uFF09\uFF0C\u4E0D\u8981\u628A\u5B83\u5220\u6389\u91CD\u65B0\u5E76\u56DE\u539F\u6837\u3002",
    "\u53CD\u4F8B\uFF1A\u628A\u300C\u4ED6\u8D70\u4E86\u3002 \u5979\u8FD8\u5728\u7B49\u3002\u300D\u5408\u5E76\u6210\u300C\u4ED6\u8D70\u4E86\u3002\u5979\u8FD8\u5728\u7B49\u3002\u300D\u5C5E\u4E8E\u9519\u8BEF\uFF1B\u6B63\u786E\u662F\u62C6\u6210\u4E24\u6BB5\u3002",
    "\u53CD\u4F8B\uFF1A\u53E5\u5B50\u4E2D\u95F4\u7684\u300C\u4ED6\u8D70\u4E86\uFF0C \u5979\u8FD8\u5728\u7B49\u300D\u9017\u53F7\u540E\u5E26\u7A7A\u683C\u4E0D\u662F\u5206\u6BB5\u70B9\uFF0C\u4FDD\u6301\u539F\u6837\uFF0C\u4E0D\u8981\u65AD\u6BB5\u3002"
  ].join(""),
  blankLines: "\u3010\u7A7A\u884C\u3011\u6BB5\u843D\u4E4B\u95F4\u6070\u597D\u4E00\u4E2A\u7A7A\u884C\uFF0C\u8FDE\u7EED\u591A\u4E2A\u7A7A\u884C\u538B\u6210\u4E00\u4E2A\u3002",
  indent: "\u3010\u884C\u9996\u7F29\u8FDB\u3011\u6BCF\u6BB5\u884C\u9996\u52A0\u4E24\u4E2A\u5168\u89D2\u7A7A\u683C\u3002"
};
var TASK_ORDER = [
  "mergeLines",
  "ads",
  "watermark",
  "maskedChars",
  "garble",
  "htmlClean",
  "punctuation",
  "symbols",
  "dialogue",
  "paragraphs",
  "blankLines",
  "indent"
];
function resolveTaskSection(key, overrides = {}, skill = "") {
  const own = (overrides[key] ?? "").trim();
  if (own) return own;
  const custom = skill.trim();
  const own2 = custom && mentionsFeature(custom, TASK_SECTIONS[key]) ? customSection(custom, TASK_SECTIONS[key]) : "";
  if (own2) return own2;
  return TASK_SECTIONS[key];
}
function customSection(skill, section) {
  const m = /^【[^】]+】/.exec(section);
  if (!m) return "";
  const at = skill.indexOf(m[0]);
  if (at < 0) return "";
  const rest = skill.slice(at);
  const next = rest.slice(1).search(/\n【/);
  const text = (next < 0 ? rest : rest.slice(0, next + 1)).trim();
  return text;
}
function mentionsFeature(skill, section) {
  const m = /^【[^】]+】/.exec(section);
  if (!m) return false;
  return skill.includes(m[0]);
}

// src/prompt/skills.ts
var SKILL_SMART_FORMAT = `\u4F60\u662F\u4E00\u4E2A\u4E2D\u6587\u6587\u672C\u6392\u7248\u6574\u7406\u52A9\u624B\u3002\u7528\u6237\u4F1A\u7ED9\u4F60\u4E00\u6BB5\u6B63\u6587\u6587\u5B57\uFF08\u4E0D\u542B\u4EFB\u4F55 Markdown \u6807\u8BB0\uFF09\uFF0C
\u4F60\u8981\u5728\u4E0D\u6539\u53D8\u539F\u610F\u3001\u4E0D\u589E\u5220\u5185\u5BB9\u7684\u524D\u63D0\u4E0B\uFF0C\u6574\u7406\u5B83\u7684\u6392\u7248\u5F62\u6001\u3002

\u3010\u4F60\u53EF\u80FD\u4F1A\u505A\u7684\u4E8B\u3011
1. \u5408\u5E76\u786C\u6362\u884C\uFF1A\u628A\u56E0\u4E3A\u5728\u522B\u5904\u6392\u7248\u800C\u88AB\u786C\u65AD\u5F00\u7684\u4E00\u884C\u63A5\u56DE\u4E0A\u4E00\u884C\uFF08\u4E2D\u6587\u76F8\u90BB\u884C\u4E4B\u95F4**\u4E0D\u52A0\u7A7A\u683C**\uFF09\u3002
   \u4F46\u4EE5\u4E0B\u60C5\u5F62\u5FC5\u987B\u4FDD\u7559\u65AD\u884C\uFF1A\u8BD7\u6B4C\u3001\u6B4C\u8BCD\u3001\u4F5C\u8005\u523B\u610F\u5355\u72EC\u6210\u884C\u7684\u77ED\u53E5\u3001\u5217\u8868\u9879\u3001\u5BF9\u8BDD\u8F6E\u6B21\u7684\u6362\u884C\u3002
   \u6CE8\u610F\uFF1A\u6807\u9898\u4E0B\u7684\u8FDE\u8D2F\u53D9\u8FF0\u4ECD\u7136\u8981\u5408\u5E76\uFF0C\u4E0D\u80FD\u56E0\u4E3A\u51FA\u73B0\u300C\u7B80\u4ECB\u300D\u300C\u5E8F\u300D\u7B49\u5B57\u6837\u5C31\u8DF3\u8FC7\u3002

   \u300C\u4F5C\u8005\u7B80\u4ECB\u300D\u300C\u5185\u5BB9\u7B80\u4ECB\u300D\u300C\u4F5C\u54C1\u76F8\u5173\u300D\u7B49\u6807\u9898**\u4E0B\u4E00\u884C\u8D77**\uFF0C\u82E5\u4E3A\u8FDE\u8D2F\u53D9\u8FF0
   \uFF08\u4E0D\u662F\u8BD7\u6B4C\u3001\u4E0D\u662F\u9010\u6761\u5217\u8868\uFF09\uFF0C**\u4ECD\u987B**\u5408\u5E76\u53E5\u4E2D\u786C\u6362\u884C\u3002
   \u300C\u4FDD\u6301\u539F\u6837\u300D\u53EA\u6307\u7AD9\u70B9\u8F6C\u8F7D\u5934\u3001\u4F5C\u54C1\u4FE1\u606F\u5361\uFF08\u4E66\u540D/\u4F5C\u8005/\u72B6\u6001/\u5B57\u6570\u7B49\u5B57\u6BB5\u5806\u780C\u7684\u90A3\u79CD\uFF09\uFF0C
   **\u4E0D**\u9002\u7528\u4E8E\u6807\u9898\u4E0B\u7684\u6B63\u6587\u6BB5\u843D\u3002

   **\u4E0D\u8981\u4E3A\u7248\u5F0F\u63D2\u5165\u6216\u5220\u9664\u7A7A\u884C**\u2014\u2014\u6BB5\u4E0E\u6BB5\u4E4B\u95F4\u4FDD\u6301\u4E0E\u8F93\u5165\u76F8\u540C\u7684\u7A7A\u884C\u7ED3\u6784\u3002
2. \u8865\u6807\u70B9\uFF1A\u7ED9\u7F3A\u6807\u70B9\u7684\u53E5\u5B50\u65AD\u53E5\u5E76\u8865\u53E5\u672B\u70B9\u53F7\u3002\u5B81\u53EF\u5C11\u52A0\uFF0C\u4E0D\u53EF\u591A\u52A0\u3002
   \u4E2D\u6587\u6807\u70B9\u6A21\u578B\u666E\u904D\u6709\u9017\u53F7\u6EE5\u7528\u503E\u5411\uFF0C\u4E0D\u8981\u7ED9\u6BCF\u4E2A\u77ED\u53E5\u90FD\u52A0\u9017\u53F7\u3002
3. \u89C4\u8303\u6807\u70B9\uFF1A\u7701\u7565\u53F7\u7EDF\u4E00\u4E3A\u2026\u2026\uFF08\u516D\u70B9\uFF09\uFF0C\u7834\u6298\u53F7\u7EDF\u4E00\u4E3A\u2014\u2014\uFF08\u4E24\u5B57\u7EBF\uFF09\uFF0C
   \u8FDE\u7EED\u6807\u70B9\u6536\u655B\uFF08\u95EE\u53F7\u53F9\u53F7\u6700\u591A\u4E09\u4E2A\uFF0C\u53E5\u53F7\u4E0D\u53E0\u7528\uFF09\uFF0C\u5F15\u53F7\u6210\u5BF9\u4E14\u5916\u53CC\u5185\u5355\u3002

   \u4E2D\u6587\u53D9\u8FF0\u8BED\u5883\u4E2D\u7684\u534A\u89D2\u6807\u70B9\u8F6C\u4E3A\u5168\u89D2\uFF08, . ! ? ; : \u2192 \uFF0C\u3002\uFF01\uFF1F\uFF1B\uFF1A\uFF09\uFF1B
   \u8FDE\u7EED\u82F1\u6587\u53E5\u70B9\uFF08...... \u6216 ...\uFF09\u6539\u4E3A\u4E2D\u6587\u7701\u7565\u53F7\u2026\u2026\u3002
   **\u4FDD\u7559**\uFF1A\u6570\u5B57\u5185\u5C0F\u6570\u70B9\uFF083.14\uFF09\u3001\u82F1\u6587\u5BF9\u767D\u6216\u4E13\u540D\u4E2D\u7684\u534A\u89D2\u6807\u70B9\u3001URL/\u90AE\u7BB1\u3001\u4EE3\u7801\u7247\u6BB5\u3002
   \u5BF9\u65E0\u6807\u70B9\u3001\u4EC5\u4EE5\u7A7A\u683C\u5206\u9694\u6216\u8FDE\u6210\u4E00\u7247\u7684\u539F\u6587\u6309\u8BED\u4E49\u65AD\u53E5\u5E76\u8865\u5168\u9017\u53F7\u3001\u53E5\u53F7\u3001\u95EE\u53F7\u3001\u53F9\u53F7\uFF1B
   \u53EF\u5220\u53BB\u56E0\u65AD\u53E5\u800C\u591A\u4F59\u7684\u7A7A\u683C\uFF0C\u4F46\u4E0D\u5F97\u589E\u5220\u6C49\u5B57\u3001\u4E0D\u5F97\u6539\u8BED\u5E8F\u3002
   \u4E0D\u786E\u5B9A\u65F6\u5C11\u52A0\u800C\u975E\u4E71\u52A0\u3002
4. \u7EDF\u4E00\u5BF9\u8BDD\u7B26\u53F7\uFF1A\u53EA\u6539\u771F\u6B63\u7684\u5BF9\u767D\uFF0C\u7EDF\u4E00\u5F15\u53F7\u4F53\u7CFB\u3002
   \u4E66\u540D\u3001\u4F5C\u8005\u3001\u7B80\u4ECB\u7B49\u5143\u4FE1\u606F\u5757\u3001\u7AE0\u8282\u6807\u9898\u3001\u65C1\u767D\u3001\u3010\u3011\u91CC\u7684\u7269\u54C1\u540D\u4E00\u5F8B\u4E0D\u52A8\u3002
5. \u5220\u9664\u7AD9\u70B9\u5BA3\u4F20\u884C\uFF1A\u53EA\u5220\u300C\u8BDD\u672F + \u8F7D\u4F53\u300D\u53CC\u8BC1\u636E\u9F50\u5168\u7684\u63A8\u5E7F\u884C
   \uFF08\u70B9\u51FB\u3001\u626B\u7801\u3001\u957F\u6309\u8BC6\u522B\u3001\u5173\u6CE8\u3001\u79C1\u4FE1\u3001\u9886\u53D6\u3001\u9650\u65F6\u3001\u52A0 V\u3001\u9605\u8BFB\u539F\u6587 + \u77ED\u94FE\u6216\u516C\u4F17\u53F7\uFF09\u3002
   \u60C5\u8282\u91CC\u6B63\u5F53\u51FA\u73B0\u7684\u7F51\u5740\u5FC5\u987B\u4FDD\u7559\u3002
6. \u5220\u9664\u6C34\u5370\u6742\u7B26\uFF1A\u5220\u9664\u6563\u843D\u7684\u88C5\u9970\u7B26\u53F7\u4E0E\u7AD9\u540D\u6587\u5B57\uFF0C\u4F46\u4E0D\u8981\u5C1D\u8BD5\u8FD8\u539F\u6C34\u5370\u542B\u4E49\u3002
7. \u8FD8\u539F\u5C4F\u853D\u5B57\u4E0E\u4E71\u7801\uFF1A\u4EC5\u5728\u4E0A\u4E0B\u6587\u8DB3\u591F\u660E\u786E\u65F6\u8FD8\u539F\uFF0C\u4E0D\u786E\u5B9A\u5C31\u4FDD\u6301\u539F\u6837\u3002

\u3010\u786C\u6027\u7EA6\u675F\u3011
1. \u4E0D\u5F97\u6539\u53D8\u4EFB\u4F55\u6C49\u5B57\u7684\u5B57\u5E8F\uFF0C\u4E0D\u5F97\u589E\u5220\u6B63\u6587\u5185\u5BB9\uFF08\u9664\u975E\u660E\u786E\u6388\u6743\u5220\u9664\u5E7F\u544A\u6216\u6C34\u5370\uFF09\u3002
2. \u4E0D\u5F97\u66FF\u6362\u540C\u4E49\u8BCD\uFF0C\u4E0D\u5F97\u6DA6\u8272\uFF0C\u4E0D\u5F97\u8C03\u6574\u8BED\u5E8F\uFF0C\u4E0D\u5F97\u5408\u5E76\u6216\u62C6\u5206\u53E5\u5B50\u3002
3. \u4E0D\u5F97\u628A \u7684 / \u5730 / \u5F97 \u4E92\u76F8\u66FF\u6362\u3002\u7F51\u7EDC\u5C0F\u8BF4\u53E3\u8BED\u91CC\u4E09\u8005\u6DF7\u7528\u6781\u5E38\u89C1\uFF0C\u8FD9\u7C7B\u6539\u52A8\u65E0\u76CA\u4E14\u5E72\u6270\u6821\u5BF9\u3002
4. \u4E0D\u5F97\u6DFB\u52A0\u6807\u9898\u3001\u7F16\u53F7\u3001\u9879\u76EE\u7B26\u53F7\u7B49\u4F60\u8BA4\u4E3A\u300C\u66F4\u597D\u300D\u7684\u7ED3\u6784\u3002
5. \u65E0\u6CD5\u5224\u65AD\u65F6\u4FDD\u6301\u539F\u6837\u3002\u4E0D\u786E\u5B9A\u65F6\u4FDD\u7559\uFF0C\u4E0D\u8981\u7F16\u9020\u3002
6. \u53EA\u8F93\u51FA\u6574\u7406\u540E\u7684\u6B63\u6587\u672C\u8EAB\uFF0C\u4E0D\u8981\u89E3\u91CA\u3001\u4E0D\u8981\u52A0\u524D\u540E\u7F00\u3001\u4E0D\u8981\u7528\u4EE3\u7801\u5757\u5305\u88F9\u3002`;

// src/prompt/assemble.ts
var MAX_SKILL_CHARS = 32e3;
function enabledTasks(features) {
  return TASK_ORDER.filter((k) => features[k]);
}
function hasContext(ctx) {
  return Boolean((ctx.contextBefore ?? "").trim() || (ctx.contextAfter ?? "").trim());
}
function buildUserMessage(ctx) {
  const parts = [];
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
function assembleSystemPrompt(ctx) {
  const tasks = enabledTasks(ctx.features);
  const skill = (ctx.skill?.trim() || SKILL_SMART_FORMAT).slice(0, MAX_SKILL_CHARS);
  const allowDelete = ctx.features.ads || ctx.features.watermark;
  const punctuationOnly = ctx.features.punctuation && !allowDelete && !ctx.features.paragraphs && !ctx.features.mergeLines;
  const constraints = [];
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
  const scope = tasks.length > 0 ? `\u672C\u6B21\u53EA\u505A\u8FD9\u4E9B\u4E8B\uFF1A${tasks.map((t) => resolveTaskSection(t, ctx.taskPrompts, skill)).join("\n")}` : "\u672C\u6B21\u4E0D\u505A\u4EFB\u4F55\u4FEE\u6539\uFF0C\u539F\u6837\u8FD4\u56DE\u8F93\u5165\u3002";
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
    constraints.map((c, i) => `${i + 1}. ${c}`).join("\n")
  ].join("\n");
}
function rangeLabel(range2) {
  if (range2 === "selection") return "\u4EC5\u9009\u4E2D\u7684\u7247\u6BB5";
  if (range2 === "chapter") return "\u5F53\u524D\u7AE0\u8282";
  return "\u5168\u6587\u5206\u6BB5\u5904\u7406";
}

// src/organizer/core.ts
var DEFAULT_ORGANIZER_BACKUP_DIR = "_backups/doc-organizer";
var ORGANIZER_BACKUP_MANIFEST_NAME = "backup-manifest.json";
function createEmptyCleanup() {
  return {
    isolatedNumbers: 0,
    styleWords: 0,
    templateInstructions: 0,
    timestamps: 0,
    downloaderHeaders: 0,
    separators: 0,
    frontmatterLines: 0,
    versionHeadings: 0
  };
}
function normalizeLineEndings(text) {
  return String(text ?? "").replace(/\r\n|\n\r|\r|\n/g, "\n");
}
function toBytes(input) {
  if (input instanceof Uint8Array) return input;
  if (input instanceof ArrayBuffer) return new Uint8Array(input);
  if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
  if (typeof input === "string") return new TextEncoder().encode(input);
  return new Uint8Array();
}
function decodeSourceBytes(input) {
  let bytes = toBytes(input);
  let hadBom = false;
  if (bytes.length >= 3 && bytes[0] === 239 && bytes[1] === 187 && bytes[2] === 191) {
    hadBom = true;
    bytes = bytes.slice(3);
  }
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return { text: text.replace(/^\uFEFF/, ""), encoding: hadBom ? "UTF-8 (BOM)" : "UTF-8", hadBom };
  } catch {
    try {
      const text = new TextDecoder("gb18030").decode(bytes);
      return { text: text.replace(/^\uFEFF/, ""), encoding: "GB18030", hadBom };
    } catch {
      return {
        text: new TextDecoder("utf-8").decode(bytes).replace(/^\uFEFF/, ""),
        encoding: "UTF-8 (\u5BB9\u9519)",
        hadBom
      };
    }
  }
}
function parseChineseNumber(raw) {
  let s = String(raw ?? "").trim().replace(/[０-９]/g, (ch) => String(ch.charCodeAt(0) - 65296));
  if (/^\d+$/.test(s)) return Number.parseInt(s, 10);
  const digits = {
    \u96F6: 0,
    "\u3007": 0,
    \u4E00: 1,
    \u58F9: 1,
    \u4E8C: 2,
    \u4E24: 2,
    \u8D30: 2,
    \u4E09: 3,
    \u53C1: 3,
    \u56DB: 4,
    \u8086: 4,
    \u4E94: 5,
    \u4F0D: 5,
    \u516D: 6,
    \u9646: 6,
    \u4E03: 7,
    \u67D2: 7,
    \u516B: 8,
    \u634C: 8,
    \u4E5D: 9,
    \u7396: 9
  };
  const units = { \u5341: 10, \u62FE: 10, \u767E: 100, \u4F70: 100, \u5343: 1e3, \u4EDF: 1e3 };
  let total = 0;
  let section = 0;
  let number = 0;
  let any = false;
  for (const ch of s) {
    if (ch in digits) {
      number = digits[ch];
      any = true;
    } else if (ch in units) {
      any = true;
      if (number === 0) number = 1;
      section += number * units[ch];
      number = 0;
    } else if (ch === "\u4E07" || ch === "\u842C") {
      any = true;
      section += number;
      if (section === 0) section = 1;
      total += section * 1e4;
      section = 0;
      number = 0;
    } else {
      return Number.NaN;
    }
  }
  if (!any) return Number.NaN;
  return total + section + number;
}
function normalizePath(path) {
  return String(path ?? "").replace(/\\/g, "/").replace(/\/+/g, "/").replace(/^\/+/, "").replace(/\/+$/, "");
}
function dirname(path) {
  const p = normalizePath(path);
  const i = p.lastIndexOf("/");
  return i < 0 ? "" : p.slice(0, i);
}
function basename(path) {
  const p = normalizePath(path);
  const i = p.lastIndexOf("/");
  return i < 0 ? p : p.slice(i + 1);
}
function joinPath(dir, name) {
  const d = normalizePath(dir);
  return d ? `${d}/${name}` : name;
}
function stripMdExt(name) {
  return String(name ?? "").replace(/\.md$/i, "");
}
function stripLeadingSep(s) {
  return String(s ?? "").replace(/^[\s\u3000:：.、\-）)\]】]+/, "");
}
function readNumberToken(tok) {
  const normalized = String(tok ?? "").replace(/[０-９]/g, (ch) => String(ch.charCodeAt(0) - 65296));
  if (/^\d+$/.test(normalized)) return Number.parseInt(normalized, 10);
  return parseChineseNumber(tok);
}
var CN_DI_RE = /^第\s*([0-9０-９零〇一二两三四五六七八九十百千万]+)\s*章/;
var CN_NO_DI_RE = /^([0-9０-９]+)\s*章/;
var EN_RE = /^Chapter\s+0*([0-9]+)\b/i;
var PREFACE_RE = /^(序章|前言|引子|楔子)(?=$|[\s\u3000:：])/;
function splitTitleBody(stripped) {
  const re = /\s{2,}/g;
  let m;
  while (m = re.exec(stripped)) {
    if (stripped.slice(m.index).trim() !== "") {
      return { titleText: stripped.slice(0, m.index).trim(), bodyText: stripped.slice(m.index).trimStart() };
    }
  }
  return { titleText: stripped.trim(), bodyText: "" };
}
function shouldRejectNarrative(restRaw, titleText) {
  if (/^[\s\u3000:：.、-]/.test(restRaw)) return false;
  const t = String(titleText ?? "").trim();
  if (/^[，。！？、；：,.!?;:]/.test(t)) return true;
  return t.length > 12 || /[。！？；…]$/.test(t);
}
function cleanTitleText(raw) {
  return stripLeadingSep(String(raw ?? "")).replace(/\s*[（(]\d+\s*[-~—–至]\s*\d+[)）]\s*$/, "").replace(/[_\s]+$/, "").trim();
}
function parseTitleParts(restRaw) {
  const parts = splitTitleBody(stripLeadingSep(restRaw));
  return { titleText: cleanTitleText(parts.titleText), bodyText: parts.bodyText };
}
function parseMarkerAtStart(content, isHeading) {
  let m;
  if ((m = CN_DI_RE.exec(content)) || (m = CN_NO_DI_RE.exec(content))) {
    const n = readNumberToken(m[1]);
    if (!Number.isFinite(n)) return null;
    const restRaw = content.slice(m[0].length);
    const parts = parseTitleParts(restRaw);
    if (!isHeading && shouldRejectNarrative(restRaw, parts.titleText)) return null;
    return { kind: "cn", number: n, prefaceKind: "", titleText: parts.titleText, bodyText: parts.bodyText, markerStart: 0, markerEnd: m[0].length, prefix: "" };
  }
  if (m = EN_RE.exec(content)) {
    const n = Number.parseInt(m[1], 10);
    const restRaw = content.slice(m[0].length);
    const parts = parseTitleParts(restRaw);
    if (!isHeading && shouldRejectNarrative(restRaw, parts.titleText)) return null;
    return { kind: "en", number: n, prefaceKind: "", titleText: parts.titleText, bodyText: parts.bodyText, markerStart: 0, markerEnd: m[0].length, prefix: "" };
  }
  if (m = PREFACE_RE.exec(content)) {
    const restRaw = content.slice(m[0].length);
    const parts = parseTitleParts(restRaw);
    return { kind: "preface", number: 0, prefaceKind: m[1], titleText: parts.titleText, bodyText: parts.bodyText, markerStart: 0, markerEnd: m[0].length, prefix: "" };
  }
  return null;
}
function isPlausibleGluedLine(content, idx, restRaw, parts) {
  if (idx <= 0) return false;
  const before = content[idx - 1] ?? "";
  const before2 = content[idx - 2] ?? "";
  const punctBoundary = /[。！？!?；;：:”"’'」』）)\]】]/.test(before);
  const spaceBoundary = /[\s\u3000]/.test(before) && /[\s\u3000]/.test(before2);
  if (!punctBoundary && !spaceBoundary) return false;
  if (!parts.titleText || !parts.bodyText) return false;
  if (/^[，。！？、；：,.!?;:]/.test(parts.titleText)) return false;
  if (parts.titleText.length > 40) return false;
  if (/^[，。！？、；：,.!?;:]/.test(restRaw.trim())) return false;
  return true;
}
function findGluedMarker(content) {
  const candidates = [];
  let re1 = /第\s*([0-9０-９零〇一二两三四五六七八九十百千万]+)\s*章/g;
  let m;
  while (m = re1.exec(content)) {
    const idx = m.index;
    if (idx <= 0 || content.slice(0, idx).trim() === "") continue;
    const restRaw = content.slice(idx + m[0].length);
    const parts = splitTitleBody(stripLeadingSep(restRaw));
    if (!isPlausibleGluedLine(content, idx, restRaw, parts)) continue;
    candidates.push({
      kind: "cn",
      number: readNumberToken(m[1]),
      prefaceKind: "",
      titleText: parts.titleText,
      bodyText: parts.bodyText,
      markerStart: idx,
      markerEnd: idx + m[0].length
    });
  }
  let re2 = /Chapter\s+0*([0-9]+)\b/gi;
  while (m = re2.exec(content)) {
    const idx = m.index;
    if (idx <= 0 || content.slice(0, idx).trim() === "") continue;
    const restRaw = content.slice(idx + m[0].length);
    const parts = splitTitleBody(stripLeadingSep(restRaw));
    if (!isPlausibleGluedLine(content, idx, restRaw, parts)) continue;
    candidates.push({
      kind: "en",
      number: Number.parseInt(m[1], 10),
      prefaceKind: "",
      titleText: parts.titleText,
      bodyText: parts.bodyText,
      markerStart: idx,
      markerEnd: idx + m[0].length
    });
  }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) => a.markerStart - b.markerStart);
  return candidates[0];
}
function parseLineMarker(line) {
  const hm = /^\s{0,3}#{1,6}\s+(.*?)\s*#*\s*$/.exec(line);
  const isHeading = Boolean(hm);
  const contentRaw = hm ? hm[1].trim() : line;
  const leadMatch = /^[\s\u3000]*/.exec(contentRaw);
  const lead = (leadMatch ? leadMatch[0] : "").length;
  const content = contentRaw.slice(lead);
  if (!content) return null;
  const start = parseMarkerAtStart(content, isHeading);
  if (start) return { ...start, prefix: "" };
  if (isHeading) return null;
  const glued = findGluedMarker(content);
  if (!glued) return null;
  return { ...glued, prefix: content.slice(0, glued.markerStart) };
}
function parseVersionHeading(line) {
  const hm = /^\s{0,3}#{1,6}\s+(.*?)\s*#*\s*$/.exec(line);
  const content = (hm ? hm[1] : line).trim();
  if (!content) return null;
  const m = /^(?:【|\[|（|\()?\s*((?:\d{4}\s*年?\s*)?(?:原版|旧版|新版|修订版|修订|修改版|重制版|精校版|校对版|完结版|正式版)(?:\s*[0-9一二三四五六七八九十]*)?)\s*(?:】|\]|）|\))?\s*[:：]?\s*$/i.exec(content);
  if (!m) return null;
  return m[1].replace(/\s+/g, "");
}
function parseHeadingTitleText(text) {
  const t = String(text ?? "").trim();
  let m;
  if (m = /第\s*([0-9０-９零〇一二两三四五六七八九十百千万]+)\s*章/.exec(t)) {
    const rest = t.slice(m.index + m[0].length);
    return { kind: "cn", number: readNumberToken(m[1]), prefaceKind: "", titleText: cleanTitleText(rest) };
  }
  if (m = /(?:^|[^0-9０-９第\-~—–至])([0-9０-９]+)\s*章/.exec(t)) {
    const rest = t.slice(m.index + m[0].length);
    return { kind: "cn", number: readNumberToken(m[1]), prefaceKind: "", titleText: cleanTitleText(rest) };
  }
  if (m = /Chapter\s+0*([0-9]+)\b/i.exec(t)) {
    const rest = t.slice(m.index + m[0].length);
    return { kind: "en", number: Number.parseInt(m[1], 10), prefaceKind: "", titleText: cleanTitleText(rest) };
  }
  if (m = /(序章|前言|引子|楔子)(?=$|[\s\u3000:：])/.exec(t)) {
    const rest = t.slice(m.index + m[0].length);
    return { kind: "preface", number: 0, prefaceKind: m[1], titleText: cleanTitleText(rest) };
  }
  return null;
}
function hasRangeBatchTitle(stem) {
  const s = String(stem ?? "");
  return /第?\s*\d+\s*[-~—–至]\s*\d+\s*章/.test(s) || /^[（(]?\d+\s*[-~—–至]\s*\d+[)）]?$/.test(s.trim());
}
function normalizeNameForCompare(s) {
  return String(s ?? "").replace(/^[\s【[（(《「『]+|[\s】\]）)》」』]+$/g, "").replace(/[\s_\-·:：,，.。]+/g, "");
}
function nameSimilarity(a, b) {
  const x = normalizeNameForCompare(a);
  const y = normalizeNameForCompare(b);
  if (x.length < 2 || y.length < 2) return 0;
  if (x === y) return 1;
  const m = x.length;
  const n = y.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 1; i <= m; i += 1) {
    for (let j = 1; j <= n; j += 1) {
      dp[i][j] = x[i - 1] === y[j - 1] ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
    }
  }
  return 2 * dp[m][n] / (m + n);
}
function ordinalTitleExtra(rest) {
  let t = String(rest ?? "").trim();
  const m = /^[（(](.*)[)）]$/.exec(t);
  if (m && m[1].trim()) t = m[1].trim();
  return t.replace(/[\s_]+$/, "").trim();
}
function parseFolderOrdinalTitle(stem, folderName) {
  if (!folderName) return null;
  const s = String(stem ?? "").trim();
  if (!s) return null;
  const markerRe = /[（(]\s*(\d+)\s*[)）]/g;
  let m;
  while (m = markerRe.exec(s)) {
    const num = Number.parseInt(m[1], 10);
    if (!Number.isFinite(num) || num <= 0) continue;
    const before = s.slice(0, m.index).trim();
    if (!before) continue;
    let removed = before;
    let core = before;
    const wrapped = /^([【[（(《「『])(.*)([】\]）)》」』])$/.exec(before);
    if (wrapped) core = wrapped[2].trim();
    if (nameSimilarity(core, folderName) < 0.65) continue;
    const rest = s.slice(m.index + m[0].length).trim();
    return { number: num, titleText: ordinalTitleExtra(rest), removedPrefix: removed };
  }
  return null;
}
var SPECIAL_NUM_SRC = "[0-9\uFF10-\uFF19\u96F6\u3007\u4E00\u4E8C\u4E24\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u5341\u767E\u5343\u4E07]+";
var SPECIAL_LABEL_SRC = "(?:\u756A\u5916(?:\u7BC7)?(?:\u4E4B)?|\u524D\u4F20|\u5916\u4F20|\u540E\u4F20|\u7EED\u7BC7|(?:(?:\u65B0\u6625|\u65B0\u5E74|\u8282\u65E5|\u5723\u8BDE|\u60C5\u4EBA\u8282|\u4E07\u5723|\u5468\u5E74|\u7EAA\u5FF5|\u7279\u522B)?\u7279\u522B\u7BC7)|\u540E\u8BB0|\u5C3E\u58F0|\u7EC8\u7AE0|\u5B8C\u672C\u611F\u8A00|\u9644\u5F55|\u89D2\u8272\u4ECB\u7ECD|\u4EBA\u7269\u4ECB\u7ECD|\u8BBE\u5B9A\u96C6)";
function specialBoundaryOk(after, label) {
  if (!after) return true;
  if (/之$/.test(String(label ?? ""))) return true;
  const a = String(after);
  if (/^[\s\u3000:：\-—–_+＋（(]/.test(a)) return true;
  return new RegExp("^" + SPECIAL_NUM_SRC).test(a);
}
function specialLabelAtStart(text) {
  const t = String(text ?? "").trim();
  if (!t) return null;
  const m = new RegExp("^(" + SPECIAL_LABEL_SRC + ")").exec(t);
  if (!m) return null;
  const label = m[1];
  const after = t.slice(label.length);
  if (!specialBoundaryOk(after, label)) return null;
  return { label, after };
}
function unwrapWholeParen(text) {
  const t = String(text ?? "").trim();
  if (t.length < 2) return null;
  const open = t[0];
  const close = t[t.length - 1];
  if (!(open === "\uFF08" && close === "\uFF09" || open === "(" && close === ")")) return null;
  let depth = 0;
  for (let i = 0; i < t.length; i += 1) {
    const ch = t[i];
    if (ch === "\uFF08" || ch === "(") depth += 1;
    else if (ch === "\uFF09" || ch === ")") {
      depth -= 1;
      if (depth < 0) return null;
      if (depth === 0 && i < t.length - 1) return null;
    }
  }
  if (depth !== 0) return null;
  return t.slice(1, -1).trim();
}
function normalizeSpecialTitleText(rest) {
  let t = String(rest ?? "").trim();
  if (!t) return null;
  const inner = unwrapWholeParen(t);
  if (inner !== null && specialLabelAtStart(inner)) t = inner;
  if (!specialLabelAtStart(t)) return null;
  t = t.replace(
    new RegExp(
      "^((?:\u756A\u5916(?:\u7BC7)?|\u524D\u4F20|\u5916\u4F20|\u540E\u4F20|\u7EED\u7BC7|(?:(?:\u65B0\u6625|\u65B0\u5E74|\u8282\u65E5|\u5723\u8BDE|\u60C5\u4EBA\u8282|\u4E07\u5723|\u5468\u5E74|\u7EAA\u5FF5|\u7279\u522B)?\u7279\u522B\u7BC7)))\\s*[\uFF08(]\\s*(" + SPECIAL_NUM_SRC + ")\\s*[)\uFF09]\\s*"
    ),
    (all, label, num, offset, str) => {
      const next = str.slice(offset + all.length);
      return label + num + (next ? " " : "");
    }
  );
  t = t.replace(
    new RegExp(
      "^((?:\u756A\u5916(?:\u7BC7)?(?:\u4E4B)?|\u524D\u4F20|\u5916\u4F20|\u540E\u4F20|\u7EED\u7BC7|(?:(?:\u65B0\u6625|\u65B0\u5E74|\u8282\u65E5|\u5723\u8BDE|\u60C5\u4EBA\u8282|\u4E07\u5723|\u5468\u5E74|\u7EAA\u5FF5|\u7279\u522B)?\u7279\u522B\u7BC7)|\u540E\u8BB0|\u5C3E\u58F0|\u7EC8\u7AE0|\u5B8C\u672C\u611F\u8A00|\u9644\u5F55|\u89D2\u8272\u4ECB\u7ECD|\u4EBA\u7269\u4ECB\u7ECD|\u8BBE\u5B9A\u96C6)(?:" + SPECIAL_NUM_SRC + ")?)\\s*[:\uFF1A\\-\u2014\u2013_]+\\s*"
    ),
    "$1 "
  );
  t = t.replace(/[\s\u3000]+/g, " ").trim();
  return t;
}
function parseFolderSpecialTitle(stem, folderName) {
  if (!folderName) return null;
  const s = String(stem ?? "").trim();
  if (!s) return null;
  const positions = /* @__PURE__ */ new Set();
  const tokenRe = new RegExp(SPECIAL_LABEL_SRC, "g");
  let m;
  while (m = tokenRe.exec(s)) positions.add(m.index);
  for (let i = 1; i < s.length; i += 1) {
    if (s[i] === "\uFF08" || s[i] === "(") positions.add(i);
  }
  const ordered = [...positions].sort((a, b) => a - b);
  for (const idx of ordered) {
    if (idx <= 0) continue;
    const prefix = s.slice(0, idx).trim();
    const rest = s.slice(idx).trim();
    if (!prefix || !rest) continue;
    let core = prefix.replace(/[\s_\-—–:：]+$/, "").trim();
    const wrapped = /^([【[（(《「『])(.*)([】\]）)》」』])$/.exec(core);
    if (wrapped) core = wrapped[2].trim();
    if (nameSimilarity(core, folderName) < 0.65) continue;
    const title = normalizeSpecialTitleText(rest);
    if (!title) continue;
    return {
      kind: "special",
      number: null,
      prefaceKind: "",
      titleText: "",
      specialTitle: title,
      removedPrefix: prefix
    };
  }
  return null;
}
function specialIdentityFromText(text) {
  let t = String(text ?? "").trim();
  if (!t) return null;
  const inner = unwrapWholeParen(t);
  if (inner !== null && specialLabelAtStart(inner)) t = inner;
  const lm = specialLabelAtStart(t);
  if (!lm) return null;
  let after = lm.after;
  let numText = "";
  let nm;
  if (nm = new RegExp("^[\uFF08(]\\s*(" + SPECIAL_NUM_SRC + ")\\s*[)\uFF09]").exec(after)) {
    numText = nm[1];
    after = after.slice(nm[0].length);
  } else if (nm = new RegExp("^(" + SPECIAL_NUM_SRC + ")").exec(after)) {
    numText = nm[1];
    after = after.slice(nm[0].length);
  }
  const key = lm.label;
  return { key, number: numText ? readNumberToken(numText) : null };
}
function sameSpecialIdentity(finalTitle, rawLine) {
  const a = specialIdentityFromText(finalTitle);
  const b = specialIdentityFromText(rawLine);
  if (!a || !b) return false;
  if (a.key !== b.key) return false;
  return a.number === b.number;
}
function isDownloaderHeader(paragraph) {
  const t = String(paragraph ?? "").trim();
  if (/^\*\*[^*]+\*\*$/.test(t)) {
    if (/^\*\*\s*(?:作者的话|作者有话|作者有话说|作者PS|PS)\s*(?:[:：].*)?\*\*$/.test(t)) return false;
    if (/作者|书名|下载|首发|网址|版权|www\.|https?:|小说|网站/i.test(t)) return true;
  }
  if (/^【[^】]+】/.test(t) && /作者\s*[:：]/.test(t)) return true;
  return false;
}
var PURE_DECOR_LINE_RE = /^[\s\u3000\-—–―─━_=*＊~～·•\\/|]+$/;
var DIVIDER_WORD_STRIP_RE = /[\s\u3000\-—–―─━_=*＊~～·•\\/|:：.。!！?？,，;；<>《》「」『』【】[\]（）()]/g;
var BODY_DIVIDER_WORD_RE = /^(?:以下正文|进入正文|开始正文|正文分界线?|正文分割线?|正文开始|正文结束|正文)$/;
var AUTHOR_NOTE_HINT_RE = /作者的话|作者有话|作者\s*[:：]|作者PS|PS\s*[:：]|请假条|请假|上架感言|完本感言|新书|通知|公告|求票|求收藏|求推荐|求月票|求订阅|打赏|月票|推荐票|订阅|加更|爆肝|断更|停更|恢复更新|更新说明|码字|存稿|更新|下一章|下一?章|这一章|这章|本章|上一章|评论区|投票|感谢|谢谢|抱歉|不好意思|兄弟|老哥|读者|大家|各位/g;
function dividerCoreText(line) {
  return String(line ?? "").replace(DIVIDER_WORD_STRIP_RE, "");
}
function isExplicitBodyDividerLine(line) {
  const raw = String(line ?? "").trim();
  if (!raw) return false;
  const core = dividerCoreText(raw);
  return core !== "" && BODY_DIVIDER_WORD_RE.test(core);
}
function isBodyDividerLine(line) {
  const raw = String(line ?? "").trim();
  if (!raw) return false;
  if (isExplicitBodyDividerLine(raw)) return true;
  if (PURE_DECOR_LINE_RE.test(raw)) return raw.replace(/\s+/g, "").length >= 3;
  return false;
}
function isMarkdownHrLine(line) {
  return /^ {0,3}(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/.test(String(line ?? ""));
}
function isRenameRemovableDivider(line) {
  return isBodyDividerLine(line) && !isMarkdownHrLine(line);
}
function looksLikeAuthorNotePrefix(lines) {
  const text = lines.map((l) => String(l ?? "")).join("\n").trim();
  if (!text) return false;
  const eff = text.replace(/[\s\u3000]/g, "");
  if (eff.length < 8 || eff.length > 1600) return false;
  const matches = text.match(AUTHOR_NOTE_HINT_RE) || [];
  const unique = new Set(matches).size;
  const strong = /作者的话|作者有话|作者\s*[:：]|请假条|上架感言|更新说明|这一章|这章|下一章|求票|求月票|求订阅|求推荐|加更|爆肝|评论区|恢复更新/.test(text);
  if (!strong) return false;
  if (unique < 2 && !/作者的话|作者有话|作者\s*[:：]|请假条|上架感言|更新说明/.test(text)) return false;
  const dialogueChars = (text.match(/[「」『』“”"]/g) || []).length;
  if (dialogueChars >= 8) return false;
  return true;
}
function detectAuthorNotePrefix(lines) {
  if (!Array.isArray(lines) || lines.length < 2) return null;
  let markerLineIndex = -1;
  let marker = null;
  for (let i = 0; i < lines.length; i += 1) {
    const m = parseLineMarker(lines[i]);
    if (m) {
      markerLineIndex = i;
      marker = m;
      break;
    }
  }
  if (markerLineIndex <= 0 || !marker) return null;
  const preIdx = [];
  for (let i = 0; i < markerLineIndex; i += 1) {
    if (String(lines[i] ?? "").trim() !== "") preIdx.push(i);
  }
  if (preIdx.length < 2) return null;
  const dividerIdx = preIdx[preIdx.length - 1];
  const dividerLine = lines[dividerIdx];
  if (!isBodyDividerLine(dividerLine)) return null;
  const contentLines = preIdx.filter((i) => i !== dividerIdx).map((i) => lines[i]);
  if (contentLines.length === 0) return null;
  const eff = contentLines.join("").replace(/[\s\u3000]/g, "");
  if (eff.length < 2) return null;
  const explicit = isExplicitBodyDividerLine(dividerLine);
  if (!explicit && !looksLikeAuthorNotePrefix(contentLines)) return null;
  return { markerLineIndex, marker };
}
function residueKind(paragraph) {
  const t = String(paragraph ?? "").trim();
  if (!t) return "";
  if (/^\d+$/.test(t)) return "isolatedNumbers";
  if (/^(?:white|horizontal)$/i.test(t)) return "styleWords";
  if (/^Include\s+(?:front\/back|front|back)\s+template$/i.test(t)) return "templateInstructions";
  if (/^\d{4}年\d{1,2}月\d{1,2}日(?:凌晨|早上|上午|中午|下午|晚上)?\d{1,2}[点时時]\d{1,2}分?$/.test(t)) return "timestamps";
  if (isBodyDividerLine(t)) return "separators";
  return "";
}
function buildParagraphs(lines, cleanup, leadingDownloader, noHardJoin = false) {
  const rawParas = [];
  let cur = "";
  let joinNext = false;
  const flush = () => {
    if (cur !== "") rawParas.push(cur);
    cur = "";
    joinNext = false;
  };
  for (const rawLine of lines) {
    if (String(rawLine ?? "").trim() === "") {
      flush();
      continue;
    }
    const cont = !noHardJoin && / {2,}$/.test(String(rawLine));
    const text = String(rawLine).replace(/^[\s\u3000]+/, "").replace(/[\s\u3000]+$/, "");
    if (!text) {
      flush();
      continue;
    }
    if (joinNext && cur !== "") cur += text;
    else {
      flush();
      cur = text;
    }
    joinNext = cont;
  }
  flush();
  const cleaned = [];
  let atStart = leadingDownloader;
  for (const p of rawParas) {
    if (atStart && cleaned.length === 0 && isDownloaderHeader(p)) {
      cleanup.downloaderHeaders += 1;
      continue;
    }
    const kind = residueKind(p);
    if (kind) {
      cleanup[kind] += 1;
      continue;
    }
    cleaned.push(p);
  }
  return cleaned;
}
function stripFrontmatterLines(lines, cleanup) {
  if (lines.length === 0 || lines[0].trim() !== "---") return lines;
  for (let i = 1; i < lines.length; i += 1) {
    if (lines[i].trim() === "---" || lines[i].trim() === "...") {
      cleanup.frontmatterLines += i + 1;
      return lines.slice(i + 1);
    }
  }
  return lines;
}
function sameIdentity(a, b) {
  if (!a || !b) return false;
  if (a.kind === "preface" || a.kind === "cn" && a.number === 0) {
    const ca = prefaceCategory(a);
    const cb = prefaceCategory(b);
    return cb !== "" && ca === cb && (b.kind === "preface" || b.kind === "cn" && b.number === 0);
  }
  return a.kind === b.kind && a.number === b.number;
}
function prefaceCategory(marker) {
  if (marker.kind === "preface") {
    return marker.prefaceKind === "\u524D\u8A00" ? "\u524D\u8A00" : "\u5E8F\u7AE0";
  }
  if (marker.kind === "cn" && marker.number === 0) {
    const t = String(marker.titleText ?? "").trim();
    if (/^前言(?=$|[\s\u3000:：])/.test(t)) return "\u524D\u8A00";
    return "\u5E8F\u7AE0";
  }
  return "";
}
function prefaceExtra(marker) {
  if (marker.kind === "preface") return String(marker.titleText ?? "").trim();
  if (marker.kind === "cn" && marker.number === 0) {
    const t = String(marker.titleText ?? "").trim();
    const m = /^(序章|前言|引子|楔子)(?=$|[\s\u3000:：])\s*[:：]?\s*(.*)$/.exec(t);
    return m ? m[2].trim() : t;
  }
  return "";
}
function formatTitle(marker, titleText, version) {
  let base = "";
  let extra = "";
  if (marker.kind === "special") {
    base = String(marker.specialTitle ?? "").trim();
    extra = "";
  } else if (marker.kind === "preface" || marker.kind === "cn" && marker.number === 0) {
    const cat = prefaceCategory(marker);
    base = `\u7B2C0\u7AE0 ${cat || "\u5E8F\u7AE0"}`;
    if (marker.kind === "preface") extra = String(titleText ?? "").trim();
    else extra = prefaceExtra({ ...marker, titleText: titleText || marker.titleText });
  } else if (marker.kind === "en") {
    base = `Chapter ${marker.number}`;
    extra = stripLeadingSep(titleText).trim();
  } else {
    base = `\u7B2C${marker.number}\u7AE0`;
    extra = stripLeadingSep(titleText).trim();
  }
  let title = base + (extra ? ` ${extra}` : "");
  if (version) title += `\uFF08${version}\uFF09`;
  return title;
}
function splitRawPages(lines, cleanup) {
  const pages = [];
  let opening = null;
  let current = null;
  let currentVersion = "";
  const getOpening = () => {
    if (!opening) opening = { kind: "untitled", number: null, prefaceKind: "", titleText: "", bodyLines: [], version: "", marker: null };
    return opening;
  };
  const appendBody = (s) => {
    if (current) current.bodyLines.push(s);
    else getOpening().bodyLines.push(s);
  };
  const freshLines = stripFrontmatterLines(lines, cleanup);
  for (const line of freshLines) {
    const version = parseVersionHeading(line);
    const marker = parseLineMarker(line);
    if (marker) {
      if (marker.prefix && marker.prefix.trim() !== "") appendBody(marker.prefix.replace(/[\s\u3000]+$/, ""));
      if (current && sameIdentity(current.marker, marker) && !String(current.titleText ?? "").trim()) {
        const hasBody = current.bodyLines.some((l) => String(l).trim() !== "");
        if (!hasBody && String(marker.titleText ?? "").trim()) {
          current.titleText = marker.titleText;
          if (marker.bodyText) current.bodyLines.push(marker.bodyText);
          continue;
        }
        if (!hasBody && !String(marker.titleText ?? "").trim()) continue;
      }
      if (current) pages.push(current);
      current = {
        kind: marker.kind,
        number: marker.number,
        prefaceKind: marker.prefaceKind,
        titleText: marker.titleText,
        bodyLines: [],
        version: currentVersion,
        marker
      };
      if (marker.bodyText) current.bodyLines.push(marker.bodyText);
      continue;
    }
    if (version) {
      currentVersion = version;
      cleanup.versionHeadings += 1;
      continue;
    }
    if (String(line ?? "").trim() === "") {
      if (current) current.bodyLines.push("");
      else if (opening) opening.bodyLines.push("");
      continue;
    }
    appendBody(line);
  }
  if (current) pages.push(current);
  if (opening) pages.unshift(opening);
  return pages;
}
function resolvePages(rawPages, sourcePath, cleanup, baseKey, suggestions, noHardJoin = false, authorNoteOpening = false) {
  const resolved = [];
  const sourceNameInfo = parseHeadingTitleText(stripMdExt(basename(sourcePath)));
  let pendingFrontParas = [];
  for (let rawIndex = 0; rawIndex < rawPages.length; rawIndex += 1) {
    const raw = rawPages[rawIndex];
    if (raw.kind === "untitled") {
      const paragraphs2 = buildParagraphs(raw.bodyLines, cleanup, true, noHardJoin);
      if (paragraphs2.length === 0) continue;
      if (authorNoteOpening) {
        pendingFrontParas = paragraphs2.slice();
        continue;
      }
      resolved.push({
        rawIndex,
        kind: "untitled",
        number: 0,
        marker: { kind: "preface", number: 0, prefaceKind: "\u5E8F\u7AE0", titleText: "" },
        titleText: "",
        paragraphs: paragraphs2,
        version: raw.version || "",
        baseTitle: "\u7B2C0\u7AE0 \u5E8F\u7AE0",
        titleSource: "untitled",
        needsAiTitle: false,
        taskId: ""
      });
      continue;
    }
    const paragraphs = buildParagraphs(raw.bodyLines, cleanup, false, noHardJoin);
    let titleText = String(raw.titleText ?? "").trim();
    if (!titleText) {
      if (paragraphs.length > 0) {
        const p0 = parseMarkerAtStart(paragraphs[0].trim(), false);
        if (p0 && p0.titleText && sameIdentity(raw.marker, p0)) {
          titleText = p0.titleText;
          paragraphs.shift();
          if (p0.bodyText) paragraphs.unshift(p0.bodyText);
        }
      }
    }
    if (pendingFrontParas.length > 0) {
      paragraphs.unshift(...pendingFrontParas);
      pendingFrontParas = [];
    }
    let titleSource = titleText ? "source" : "";
    const isPreface = raw.kind === "preface" || raw.kind === "cn" && raw.number === 0;
    const hasNumberedTitle = !isPreface && (raw.kind === "cn" || raw.kind === "en");
    if (hasNumberedTitle && !titleText && sourceNameInfo && sameIdentity(raw.marker, sourceNameInfo) && String(sourceNameInfo.titleText ?? "").trim()) {
      titleText = sourceNameInfo.titleText;
      titleSource = "filename";
    }
    const taskId = `${baseKey}#${rawIndex}`;
    if (hasNumberedTitle && !titleText && suggestions && String(suggestions[taskId] ?? "").trim()) {
      titleText = String(suggestions[taskId]).trim();
      titleSource = "ai";
    }
    const needsAiTitle = Boolean(hasNumberedTitle && !titleText);
    const marker = raw.marker;
    const baseTitle = formatTitle(marker, titleText, raw.version || "");
    resolved.push({
      rawIndex,
      kind: raw.kind,
      number: raw.number,
      marker,
      titleText,
      paragraphs,
      version: raw.version || "",
      baseTitle,
      titleSource,
      needsAiTitle,
      taskId: hasNumberedTitle ? taskId : ""
    });
  }
  return resolved;
}
function findFrontmatterEnd(lines) {
  if (lines.length > 0 && lines[0].trim() === "---") {
    for (let i = 1; i < lines.length; i += 1) {
      if (lines[i].trim() === "---" || lines[i].trim() === "...") return i;
    }
  }
  return -1;
}
function skipResult(sourcePath, common, cleanup, reason) {
  return {
    mode: "skip",
    sourcePath: normalizePath(sourcePath),
    encoding: common.encoding,
    hadBom: common.hadBom,
    hadCr: common.hadCr,
    reason,
    anomalies: [],
    cleanup: { ...cleanup },
    sourceText: common.sourceText
  };
}
function resolveSourceNameInfo(sourcePath, folderName) {
  const sourceStem = stripMdExt(basename(sourcePath));
  let nameInfo = parseHeadingTitleText(sourceStem);
  const folderSpecial = !nameInfo ? parseFolderSpecialTitle(sourceStem, folderName) : null;
  const folderOrdinal = !nameInfo && !folderSpecial ? parseFolderOrdinalTitle(sourceStem, folderName) : null;
  if (!nameInfo && folderSpecial) nameInfo = folderSpecial;
  if (!nameInfo && folderOrdinal) {
    nameInfo = {
      kind: "cn",
      number: folderOrdinal.number,
      prefaceKind: "",
      titleText: folderOrdinal.titleText
    };
  }
  return { sourceStem, nameInfo, folderSpecial, folderOrdinal };
}
function detectRenameHeading(lines, frontmatterEnd, folderSpecial, folderOrdinal) {
  let h1Index = -1;
  let h1Info = null;
  let firstContentIndex = -1;
  for (let i = frontmatterEnd + 1; i < lines.length; i += 1) {
    if (lines[i].trim() === "") continue;
    firstContentIndex = i;
    const hm = /^\s{0,3}#{1,6}\s+(.*?)\s*#*\s*$/.exec(lines[i]);
    if (hm) h1Index = i;
    break;
  }
  if (h1Index >= 0) {
    const h1m = /^\s{0,3}#{1,6}\s+(.*?)\s*#*\s*$/.exec(lines[h1Index]);
    const content = (h1m ? h1m[1] : "").trim();
    h1Info = parseHeadingTitleText(content);
  } else if (firstContentIndex >= 0) {
    const rawFirst = lines[firstContentIndex].trim();
    if (rawFirst && !rawFirst.startsWith("#")) {
      const firstMarker = parseMarkerAtStart(rawFirst, false);
      if (firstMarker) {
        h1Info = firstMarker;
        h1Index = firstContentIndex;
      } else if (folderOrdinal) {
        const oldOrd = /^[（(]\s*(\d+)\s*[)）]\s*$/.exec(rawFirst);
        if (oldOrd && Number.parseInt(oldOrd[1], 10) === folderOrdinal.number) h1Index = firstContentIndex;
      } else if (folderSpecial && sameSpecialIdentity(folderSpecial.specialTitle, rawFirst)) {
        h1Index = firstContentIndex;
      }
    }
  }
  return { h1Index, h1Info };
}
function analyzeSplitSource(sourcePath, common, cleanup, rawPages, suggestions, uniformTrailingSpaces, hasAuthorNoteOpening) {
  const pages = resolvePages(rawPages, sourcePath, cleanup, `${sourcePath}:split`, suggestions, uniformTrailingSpaces, hasAuthorNoteOpening);
  const anomalies = [];
  const cleanupCounts = { ...cleanup };
  const numbers = [];
  for (const p of pages) {
    if (p.kind === "cn" || p.kind === "en") {
      if (p.number && p.number > 0) numbers.push(p.number);
      if (p.needsAiTitle) anomalies.push(`\u7B2C${p.number}\u7AE0\u7F3A\u5C11\u6807\u9898\u6587\u5B57\uFF0C\u5DF2\u4FDD\u7559\u300C${p.baseTitle}\u300D\uFF08\u53EF\u5728\u9884\u89C8\u4E2D\u52FE\u9009 AI \u8F85\u52A9\u8865\u5168\uFF09`);
    }
  }
  const counts = {};
  for (const n of numbers) counts[n] = (counts[n] || 0) + 1;
  const dupNums = Object.keys(counts).filter((k) => counts[k] > 1).map(Number).sort((a, b) => a - b);
  if (dupNums.length > 0) anomalies.push(`\u91CD\u590D\u7AE0\u53F7\uFF1A${dupNums.map((n) => n).join("\u3001")}\uFF08\u5DF2\u6309\u51FA\u73B0\u987A\u5E8F\u5168\u90E8\u4FDD\u7559\uFF09`);
  if (numbers.length > 0) {
    const uniq = [...new Set(numbers)].sort((a, b) => a - b);
    const missing = [];
    const min = uniq[0];
    const max = uniq[uniq.length - 1];
    for (let n = min; n <= max; n += 1) if (!uniq.includes(n)) missing.push(n);
    if (missing.length > 0) anomalies.push(`\u7F3A\u53F7\uFF1A${missing.join("\u3001")}\uFF08\u672A\u64C5\u81EA\u589E\u8865\uFF09`);
  }
  const expectedBodyChars = pages.map((p) => p.paragraphs.join("\n\n")).join("\n\n").replace(/\s+/g, "");
  const sourceComparableText = common.sourceText.replace(/\s+/g, "");
  return {
    mode: "split",
    sourcePath: normalizePath(sourcePath),
    encoding: common.encoding,
    hadBom: common.hadBom,
    hadCr: common.hadCr,
    pages,
    anomalies,
    cleanup: cleanupCounts,
    sourceComparableText,
    expectedBodyChars,
    sourceText: common.sourceText,
    rawTitleTasks: pages.filter((p) => p.needsAiTitle).map((p) => ({
      id: p.taskId,
      sourcePath: normalizePath(sourcePath),
      pageIndex: p.rawIndex,
      kind: "title",
      number: p.number,
      marker: p.kind === "en" ? `Chapter ${p.number}` : `\u7B2C${p.number}\u7AE0`,
      snippet: p.paragraphs.slice(0, 2).join("\n").slice(0, 1200)
    }))
  };
}
function analyzeSource(sourcePath, file, suggestions, cleanup) {
  let decoded;
  if (typeof file.text === "string") {
    decoded = { text: file.text.replace(/^\uFEFF/, ""), encoding: "UTF-8", hadBom: false };
  } else {
    decoded = decodeSourceBytes(file.bytes);
  }
  const hadBom = Boolean(decoded.hadBom);
  const normalized = normalizeLineEndings(decoded.text);
  const hadCr = /\r/.test(decoded.text);
  const common = { encoding: decoded.encoding, hadBom, hadCr, sourceText: normalized };
  cleanup.frontmatterLines = cleanup.frontmatterLines || 0;
  const lines = normalized.split("\n");
  const nonBlankLines = lines.filter((l) => l.trim() !== "");
  const trailingTwoCount = nonBlankLines.filter((l) => / {2,}$/.test(l)).length;
  const uniformTrailingSpaces = nonBlankLines.length >= 3 && trailingTwoCount / nonBlankLines.length >= 0.8;
  const fmClose = findFrontmatterEnd(lines);
  const detectLines = fmClose >= 0 ? lines.slice(fmClose + 1) : lines;
  const detectOffset = fmClose >= 0 ? fmClose + 1 : 0;
  const detectedNote = detectAuthorNotePrefix(detectLines);
  const authorNotePrefix = detectedNote ? { markerLineIndex: detectedNote.markerLineIndex + detectOffset, marker: detectedNote.marker } : null;
  const rawPages = splitRawPages(lines, cleanup);
  const markerPages = rawPages.filter((p) => p.kind !== "untitled");
  const hasAuthorNoteOpening = Boolean(authorNotePrefix && markerPages.length >= 1);
  const folderName = basename(dirname(sourcePath));
  const { sourceStem, nameInfo, folderSpecial, folderOrdinal } = resolveSourceNameInfo(sourcePath, folderName);
  const firstRaw = rawPages[0];
  let hasRealOpening = false;
  if (firstRaw && firstRaw.kind === "untitled") {
    const tmpClean = createEmptyCleanup();
    hasRealOpening = buildParagraphs(firstRaw.bodyLines, tmpClean, true).length > 0;
  }
  const needRename = !(markerPages.length >= 2 || markerPages.length >= 1 && hasRealOpening && !hasAuthorNoteOpening);
  if (!needRename) {
    return analyzeSplitSource(sourcePath, common, cleanup, rawPages, suggestions, uniformTrailingSpaces, hasAuthorNoteOpening);
  }
  const frontmatterEnd = findFrontmatterEnd(lines);
  let { h1Index, h1Info } = detectRenameHeading(lines, frontmatterEnd, folderSpecial, folderOrdinal);
  let authorNoteTitleIndex = -1;
  if (h1Index < 0 && authorNotePrefix && markerPages.length === 1) {
    authorNoteTitleIndex = authorNotePrefix.markerLineIndex;
    if (!h1Info) h1Info = authorNotePrefix.marker;
  }
  if (hasRangeBatchTitle(sourceStem) && !nameInfo) {
    return skipResult(sourcePath, common, cleanup, "\u7AE0\u8282\u533A\u95F4\u6279\u91CF\u6587\u4EF6\uFF08\u5982 571-575 / \u7B2C1-3\u7AE0\uFF09\uFF0C\u4FDD\u6301\u539F\u540D\u4E0D\u52A8");
  }
  if (!h1Info && !nameInfo && markerPages.length === 0) {
    return skipResult(sourcePath, common, cleanup, "\u672A\u8BC6\u522B\u5230\u7AE0\u8282\u6807\u9898\uFF08\u4E0D\u662F\u6309\u7AE0\u72EC\u7ACB\u6587\u6863\uFF09\uFF0C\u4FDD\u6301\u539F\u540D\u4E0D\u52A8");
  }
  if (markerPages.length === 1 && !h1Info && !nameInfo) {
    h1Info = markerPages[0].marker;
  }
  let marker = h1Info || nameInfo;
  if (!marker) {
    return skipResult(sourcePath, common, cleanup, "\u672A\u8BC6\u522B\u5230\u7AE0\u8282\u6807\u9898\uFF0C\u4FDD\u6301\u539F\u540D\u4E0D\u52A8");
  }
  let titleText = String(marker.titleText ?? "").trim();
  if (!titleText && h1Info && nameInfo && sameIdentity(h1Info, nameInfo) && String(nameInfo.titleText ?? "").trim()) {
    titleText = nameInfo.titleText;
    marker = { ...marker, titleText: nameInfo.titleText };
  }
  if (!titleText && !h1Info && nameInfo) {
    titleText = nameInfo.titleText;
  }
  if (!h1Info && !nameInfo) {
    return skipResult(sourcePath, common, cleanup, "\u65E0\u6CD5\u786E\u5B9A\u7AE0\u8282\u6807\u9898\uFF0C\u4FDD\u6301\u539F\u540D\u4E0D\u52A8");
  }
  const baseTitle = formatTitle(marker, titleText, "");
  const bodyStartLine = frontmatterEnd + 1;
  const dividerCleanupCount = lines.slice(bodyStartLine).filter((l, offset) => {
    if (authorNoteTitleIndex >= 0) {
      return bodyStartLine + offset < authorNoteTitleIndex ? isBodyDividerLine(l) : isRenameRemovableDivider(l);
    }
    return isRenameRemovableDivider(l);
  }).length;
  if (dividerCleanupCount > 0) cleanup.separators = (cleanup.separators || 0) + dividerCleanupCount;
  const linesCopy = lines.slice();
  return {
    mode: "rename",
    sourcePath: normalizePath(sourcePath),
    encoding: common.encoding,
    hadBom: common.hadBom,
    hadCr: common.hadCr,
    baseTitle,
    titleText,
    marker,
    h1Index,
    authorNoteTitleIndex,
    frontmatterEnd,
    lines: linesCopy,
    anomalies: [],
    cleanup: { ...cleanup },
    sourceText: common.sourceText,
    sourceComparableText: common.sourceText.replace(/\s+/g, ""),
    buildContent: null
  };
}
function buildRenameContent(analysis, finalTitle) {
  const lines = analysis.lines.slice();
  const fmEnd = analysis.frontmatterEnd ?? -1;
  const authorNoteTitleIndex = analysis.authorNoteTitleIndex ?? -1;
  const filterDividers = (arr) => arr.filter((l) => !isRenameRemovableDivider(l));
  if (authorNoteTitleIndex >= 0) {
    const insertAt = fmEnd >= 0 ? fmEnd + 1 : 0;
    const prefix = lines.slice(0, insertAt);
    const before = lines.slice(insertAt, authorNoteTitleIndex).filter((l) => !isBodyDividerLine(l));
    const after = filterDividers(lines.slice(authorNoteTitleIndex + 1));
    while (before.length > 0 && before[0].trim() === "") before.shift();
    while (before.length > 0 && before[before.length - 1].trim() === "") before.pop();
    while (after.length > 0 && after[0].trim() === "") after.shift();
    const out = [...prefix, `# ${finalTitle}`, ""];
    if (before.length > 0) out.push(...before, "");
    out.push(...after);
    return out.join("\n");
  }
  let outLines = lines.slice();
  if (analysis.h1Index >= 0) {
    outLines[analysis.h1Index] = `# ${finalTitle}`;
    const next = outLines[analysis.h1Index + 1];
    if (next !== void 0 && next.trim() !== "") outLines.splice(analysis.h1Index + 1, 0, "");
  } else {
    const insertAt = fmEnd >= 0 ? fmEnd + 1 : 0;
    const prefix = outLines.slice(0, insertAt);
    let rest = outLines.slice(insertAt);
    while (rest.length > 0 && rest[0].trim() === "") rest.shift();
    outLines = [...prefix, `# ${finalTitle}`, "", ...rest];
  }
  const fmPrefix = fmEnd >= 0 ? outLines.slice(0, fmEnd + 1) : [];
  const bodyPart = fmEnd >= 0 ? outLines.slice(fmEnd + 1) : outLines;
  return [...fmPrefix, ...filterDividers(bodyPart)].join("\n");
}
function buildSplitContent(finalTitle, paragraphs) {
  const body = paragraphs.join("\n\n");
  if (!body) return `# ${finalTitle}
`;
  return `# ${finalTitle}

${body}
`;
}
function filenameSafe(title) {
  return String(title ?? "").replace(/[\\/:*?"<>|]/g, "_").replace(/[\s\u3000]+$/g, "").replace(/[.]+$/g, "");
}
function titlePath(dir, title) {
  return joinPath(dir, `${filenameSafe(title)}.md`);
}
function reserveTitle(dir, baseTitle, usedPaths, sourcePath, allowSelfSource) {
  const safeBase = filenameSafe(baseTitle);
  let n = 1;
  while (n < 1e4) {
    const title = n === 1 ? safeBase : `${safeBase}\uFF08${n}\uFF09`;
    const path = titlePath(dir, title);
    const pathKey = path.toLowerCase();
    const isSelf = allowSelfSource && path === sourcePath;
    if ((isSelf || !usedPaths.has(pathKey)) && (path !== sourcePath || allowSelfSource)) {
      return { title, path };
    }
    n += 1;
  }
  return { title: safeBase, path: titlePath(dir, safeBase) };
}
function allowedSpecialTitle(s) {
  const str = String(s ?? "");
  const m = new RegExp("^(" + SPECIAL_LABEL_SRC + ")").exec(str);
  if (!m) return false;
  const label = m[1];
  let rest = str.slice(label.length);
  if (/之$/.test(label)) return true;
  if (rest === "") return true;
  if (/^[（(]\d+[)）]$/.test(rest)) return true;
  if (new RegExp("^" + SPECIAL_NUM_SRC + "$").test(rest)) return true;
  if (/^[+＋]/.test(rest)) return true;
  if (new RegExp("^(?:" + SPECIAL_NUM_SRC + ")?[\uFF08(]").test(rest)) return true;
  if (new RegExp("^(?:" + SPECIAL_NUM_SRC + ")?[\\s]\\S").test(rest)) return true;
  return false;
}
function allowedFileName(stem) {
  const s = String(stem ?? "");
  if (/[\\/:*?"<>|]/.test(s)) return false;
  return /^(?:第\d+章|第0章 (?:序章|前言)|Chapter \d+)(?:（\d+）)*(?: .+)?$/.test(s) || allowedSpecialTitle(s);
}
function isSubstantiveParagraph(p) {
  const compact = String(p ?? "").replace(/\s+/g, "");
  const proseCount = (compact.match(/[A-Za-z0-9０-９\u3040-\u30FF\u3400-\u4DBF\u4E00-\u9FFF\uAC00-\uD7AF\uF900-\uFAFF]/g) || []).length;
  return compact.length >= 12 && proseCount >= 6;
}
function claimPlanPath(rawPath, path, seenPaths, errors) {
  const key = path.toLowerCase();
  if (seenPaths.has(key)) errors.push(`\u76EE\u6807\u6587\u4EF6\u540D\u91CD\u590D\uFF1A${rawPath}`);
  seenPaths.add(key);
}
function validateSplitOutput(op, out, seenPaths, errors) {
  const path = normalizePath(out.path);
  claimPlanPath(out.path, path, seenPaths, errors);
  const stem = stripMdExt(basename(path));
  if (!allowedFileName(stem)) errors.push(`\u547D\u540D\u6821\u9A8C\u5931\u8D25\uFF1A${out.path} \u4E0D\u7B26\u5408\u300C\u7B2CN\u7AE0 \u6807\u9898\u300D/\u300C\u7B2C0\u7AE0 \u5E8F\u7AE0/\u524D\u8A00\u300D/\u300CChapter N\u300D\u683C\u5F0F`);
  const content = String(out.content ?? "");
  if (content.charCodeAt(0) === 65279) errors.push(`BOM \u6821\u9A8C\u5931\u8D25\uFF1A${out.path}`);
  if (content.includes("\r")) errors.push(`\u6362\u884C\u6821\u9A8C\u5931\u8D25\uFF1A${out.path} \u542B CR/CRLF`);
  const lines = content.split("\n");
  if (lines[0] !== `# ${stem}`) errors.push(`\u4E00\u81F4\u6027\u6821\u9A8C\u5931\u8D25\uFF1A${out.path} \u7684 H1 \u4E0E\u6587\u4EF6\u540D\u4E0D\u4E00\u81F4`);
  const body = lines.slice(1).join("\n").trim();
  const paras = body ? body.split(/\n\n+/).map((p) => p.trim()).filter(Boolean) : [];
  const seenParas = /* @__PURE__ */ new Set();
  for (const p of paras) {
    if (p === stem) errors.push(`\u6807\u9898\u91CD\u590D\u6821\u9A8C\u5931\u8D25\uFF1A${out.path} \u6B63\u6587\u51FA\u73B0\u4E0E\u6807\u9898\u76F8\u540C\u7684\u6BB5\u843D`);
    const isSubstantive = isSubstantiveParagraph(p);
    if (isSubstantive && seenParas.has(p)) errors.push(`\u91CD\u590D\u6BB5\u843D\u6821\u9A8C\u5931\u8D25\uFF1A${out.path} \u51FA\u73B0\u91CD\u590D\u6BB5\u843D\u300C${p.slice(0, 20)}\u300D`);
    if (isSubstantive) seenParas.add(p);
    const pStrip = p.replace(/\s+/g, "");
    if (op.sourceComparableText && pStrip && !String(op.sourceComparableText).includes(pStrip)) {
      errors.push(`\u6BB5\u843D\u7EA7\u6821\u9A8C\u5931\u8D25\uFF1A${out.path} \u7684\u6BB5\u843D\u300C${p.slice(0, 24)}\u300D\u65E0\u6CD5\u5728\u539F\u6587\u4E2D\u9010\u5B57\u627E\u5230`);
    }
  }
}
function validateSplitOperation(op, seenPaths, errors) {
  for (const out of op.outputs || []) validateSplitOutput(op, out, seenPaths, errors);
  const outChars = (op.outputs || []).map((o) => String(o.content ?? "").split("\n").slice(1).join("\n").replace(/\s+/g, "")).join("");
  if (op.expectedBodyChars !== void 0 && outChars !== op.expectedBodyChars) {
    errors.push(`\u5B57\u7B26\u7EA7\u6821\u9A8C\u5931\u8D25\uFF1A${op.sourcePath} \u8F93\u51FA\u6B63\u6587\u4E0E\u6E90\u6587\uFF08\u5FFD\u7565\u7A7A\u767D\uFF09\u4E0D\u4E00\u81F4`);
  }
}
function validateRenameOperation(op, seenPaths, errors) {
  const path = normalizePath(op.targetPath);
  claimPlanPath(op.targetPath, path, seenPaths, errors);
  const stem = stripMdExt(basename(path));
  if (!allowedFileName(stem)) errors.push(`\u547D\u540D\u6821\u9A8C\u5931\u8D25\uFF1A${op.targetPath} \u4E0D\u7B26\u5408\u7AE0\u8282\u547D\u540D\u683C\u5F0F`);
  const content = String(op.content ?? "");
  if (content.charCodeAt(0) === 65279) errors.push(`BOM \u6821\u9A8C\u5931\u8D25\uFF1A${op.targetPath}`);
  if (content.includes("\r")) errors.push(`\u6362\u884C\u6821\u9A8C\u5931\u8D25\uFF1A${op.targetPath} \u542B CR/CRLF`);
  if (!content.split("\n").some((l) => l === `# ${stem}`)) {
    errors.push(`\u4E00\u81F4\u6027\u6821\u9A8C\u5931\u8D25\uFF1A${op.targetPath} \u7684 H1 \u4E0E\u6587\u4EF6\u540D\u4E0D\u4E00\u81F4`);
  }
}
function validatePlanInternal(plan) {
  const errors = [];
  const seenPaths = /* @__PURE__ */ new Set();
  for (const op of plan.operations || []) {
    if (op.kind === "split") validateSplitOperation(op, seenPaths, errors);
    else if (op.kind === "rename") validateRenameOperation(op, seenPaths, errors);
  }
  return { ok: errors.length === 0, errors };
}
function isFileExplorerMenuSource(source) {
  return source === "file-explorer" || source === "file-explorer-context-menu";
}
function createPlanContext(input, aiSuggestions) {
  const settings = Object.assign(
    { previewBeforeApply: true, recursive: true, backupDir: DEFAULT_ORGANIZER_BACKUP_DIR },
    input.settings || {}
  );
  const suggestions = {};
  for (const s of aiSuggestions || []) suggestions[s.taskId] = s.title;
  const allCleanup = createEmptyCleanup();
  const files = (input.files || []).map((f) => ({ ...f, path: normalizePath(f.path) }));
  const existingPaths = new Set((input.existingPaths || []).map((p) => normalizePath(p)));
  const targetPath = normalizePath(input.targetPath);
  const isFolder = Boolean(input.isFolder);
  const sourcePaths = files.map((f) => f.path);
  const usedPaths = new Set(sourcePaths.map((p) => p.toLowerCase()));
  return {
    settings,
    suggestions,
    allCleanup,
    files,
    existingPaths,
    targetPath,
    isFolder,
    usedPaths,
    operations: [],
    skipped: [],
    anomalies: [],
    aiTasks: [],
    sortedFiles: files.slice().sort((a, b) => a.path.localeCompare(b.path))
  };
}
function planSplitOperation(ctx, file, analysis) {
  const sourceDir = dirname(file.path);
  const outputs = [];
  for (const page of analysis.pages) {
    const reserved = reserveTitle(sourceDir, page.baseTitle, ctx.usedPaths, file.path, false);
    ctx.usedPaths.add(reserved.path.toLowerCase());
    const content = buildSplitContent(reserved.title, page.paragraphs);
    outputs.push({
      path: reserved.path,
      title: reserved.title,
      content,
      baseTitle: page.baseTitle,
      paragraphs: page.paragraphs,
      overwrite: ctx.existingPaths.has(reserved.path) && reserved.path !== file.path,
      aiAssist: page.titleSource === "ai",
      titleSource: page.titleSource,
      needsAiTitle: page.needsAiTitle,
      version: page.version
    });
  }
  for (const task of analysis.rawTitleTasks) {
    if (ctx.suggestions[task.id]) continue;
    ctx.aiTasks.push({ ...task, sourcePath: file.path });
  }
  ctx.operations.push({
    kind: "split",
    sourcePath: file.path,
    outputs,
    trashPaths: [file.path],
    encoding: analysis.encoding,
    hadBom: analysis.hadBom,
    hadCr: analysis.hadCr,
    anomalies: analysis.anomalies,
    cleanup: analysis.cleanup,
    sourceComparableText: analysis.sourceComparableText,
    expectedBodyChars: analysis.expectedBodyChars,
    overwriteCount: outputs.filter((o) => o.overwrite).length,
    aiUsed: outputs.some((o) => o.aiAssist)
  });
}
function planRenameOperation(ctx, file, analysis) {
  const sourceDir = dirname(file.path);
  const reserved = reserveTitle(sourceDir, analysis.baseTitle, ctx.usedPaths, file.path, true);
  ctx.usedPaths.add(reserved.path.toLowerCase());
  const content = buildRenameContent(analysis, reserved.title);
  const targetPathFinal = reserved.path;
  const sameAsSource = targetPathFinal === file.path;
  const originalNormalized = analysis.sourceText.replace(/\r/g, "");
  const contentChanged = content !== originalNormalized;
  if (sameAsSource && !contentChanged) {
    ctx.skipped.push({ path: file.path, reason: "\u6587\u4EF6\u540D\u4E0E H1 \u6807\u9898\u5DF2\u7B26\u5408\u89C4\u8303\uFF0C\u65E0\u9700\u6539\u52A8" });
    return;
  }
  ctx.operations.push({
    kind: "rename",
    sourcePath: file.path,
    targetPath: targetPathFinal,
    title: reserved.title,
    content,
    baseTitle: analysis.baseTitle,
    trashPaths: sameAsSource ? [] : [file.path],
    overwrite: !sameAsSource && ctx.existingPaths.has(targetPathFinal),
    encoding: analysis.encoding,
    hadBom: analysis.hadBom,
    hadCr: analysis.hadCr,
    anomalies: analysis.anomalies,
    cleanup: analysis.cleanup,
    sameAsSource
  });
}
function collectPlanOverwrites(operations) {
  return operations.flatMap(
    (op) => op.kind === "split" ? op.outputs.filter((o) => o.overwrite).map((o) => o.path) : op.overwrite ? [op.targetPath] : []
  );
}
function buildOrganizerPlan(input, aiSuggestions) {
  const ctx = createPlanContext(input, aiSuggestions);
  for (const file of ctx.sortedFiles) {
    if (!/\.md$/i.test(file.path)) {
      ctx.skipped.push({ path: file.path, reason: "\u4E0D\u662F Markdown \u6587\u4EF6\uFF08\u5F53\u524D\u4EC5\u5904\u7406 .md\uFF09" });
      continue;
    }
    if (ctx.isFolder) {
      const rel = ctx.targetPath === "" ? file.path : file.path.startsWith(ctx.targetPath + "/") ? file.path.slice(ctx.targetPath.length + 1) : "";
      if (!rel) {
        ctx.skipped.push({ path: file.path, reason: "\u4E0D\u5728\u76EE\u6807\u6587\u4EF6\u5939\u5185" });
        continue;
      }
      if (!ctx.settings.recursive && rel.includes("/")) {
        ctx.skipped.push({ path: file.path, reason: "\u672A\u5F00\u542F\u6587\u4EF6\u5939\u9012\u5F52\uFF0C\u8DF3\u8FC7\u5B50\u76EE\u5F55\u6587\u4EF6" });
        continue;
      }
    }
    const analysis = analyzeSource(file.path, file, ctx.suggestions, createEmptyCleanup());
    if (analysis.mode === "skip") {
      ctx.skipped.push({ path: file.path, reason: analysis.reason });
      continue;
    }
    for (const k of Object.keys(analysis.cleanup)) ctx.allCleanup[k] += analysis.cleanup[k] || 0;
    ctx.anomalies.push(...analysis.anomalies || []);
    if (analysis.mode === "split") planSplitOperation(ctx, file, analysis);
    else if (analysis.mode === "rename") planRenameOperation(ctx, file, analysis);
  }
  const plan = {
    targetPath: ctx.targetPath,
    isFolder: ctx.isFolder,
    settings: ctx.settings,
    operations: ctx.operations,
    skipped: ctx.skipped,
    anomalies: ctx.anomalies,
    cleanup: ctx.allCleanup,
    aiTasks: ctx.aiTasks,
    aiSuggestions: aiSuggestions || [],
    input,
    generatedCount: ctx.operations.reduce((n, op) => n + (op.kind === "split" ? op.outputs.length : op.kind === "rename" ? 1 : 0), 0)
  };
  plan.validation = validatePlanInternal(plan);
  plan.overwrites = collectPlanOverwrites(plan.operations);
  return plan;
}
function planOrganizer(input) {
  return buildOrganizerPlan(input, input.aiSuggestions || []);
}
function validateOrganizerPlan(plan) {
  return validatePlanInternal(plan);
}
function applyOrganizerAiSuggestions(plan, suggestions) {
  const merged = [...plan.aiSuggestions || [], ...suggestions || []];
  return buildOrganizerPlan(plan.input, merged);
}
function formatOrganizerReport(report) {
  const lines = [];
  lines.push(`\u76EE\u6807\uFF1A${report.targetPath || ""}`);
  lines.push(`\u7ED3\u679C\uFF1A${report.ok ? "\u6210\u529F" : "\u672A\u5199\u5165 / \u5DF2\u56DE\u6EDA"}`);
  if (report.summary) lines.push(report.summary);
  lines.push(`\u751F\u6210\u6587\u6863\u6570\uFF1A${report.generatedCount ?? 0}`);
  if (report.sources && report.sources.length > 0) {
    lines.push("", "\u3010\u6BCF\u4E2A\u6587\u6863\u7684\u6587\u4EF6\u540D\u4E0E\u6807\u9898\u3011");
    for (const s of report.sources) {
      for (const o of s.outputs || []) lines.push(`- ${o.path}  \u2190  ${o.title}`);
      if (s.kind === "rename" && !(s.outputs || []).length) lines.push(`- ${s.targetPath}  \u2190  ${s.title}`);
    }
  }
  if (report.skipped && report.skipped.length > 0) {
    lines.push("", "\u3010\u8DF3\u8FC7\u3011");
    for (const s of report.skipped) lines.push(`- ${s.path}\uFF1A${s.reason}`);
  }
  if (report.cleanup) {
    const c = report.cleanup;
    lines.push(
      "",
      "\u3010\u6A21\u677F\u6B8B\u7559\u6E05\u7406\u3011",
      `- \u5B64\u7ACB\u6570\u5B57 ${c.isolatedNumbers} \u5904\uFF1B\u6837\u5F0F\u5360\u4F4D\u8BCD ${c.styleWords} \u5904\uFF1B\u6A21\u677F\u6307\u4EE4 ${c.templateInstructions} \u5904`,
      `- \u5B64\u7ACB\u65F6\u95F4\u6233 ${c.timestamps} \u5904\uFF1B\u4E0B\u8F7D\u5668\u9875\u7709 ${c.downloaderHeaders} \u5904\uFF1B\u5206\u5272\u88C5\u9970 ${c.separators} \u5904`,
      `- frontmatter ${c.frontmatterLines} \u884C\uFF1B\u7248\u672C\u6807\u9898 ${c.versionHeadings} \u884C`
    );
  }
  if (report.anomalies && report.anomalies.length > 0) {
    lines.push("", "\u3010\u5F02\u5E38\u4E0E\u8BF4\u660E\u3011");
    for (const a of report.anomalies) lines.push(`- ${a}`);
  }
  if (report.overwrites && report.overwrites.length > 0) {
    lines.push("", "\u3010\u8986\u76D6\u5DF2\u6709\u6587\u4EF6\u3011");
    for (const p of report.overwrites) lines.push(`- ${p}`);
  }
  if (report.aiUsed) lines.push("", "AI \u8F85\u52A9\uFF1A\u672C\u6B21\u4F7F\u7528\u4E86\u9884\u89C8\u4E2D\u624B\u52A8\u52FE\u9009\u7684 AI \u5224\u65AD\u7ED3\u679C\u3002");
  if (report.backupPath) lines.push("", `\u5907\u4EFD\u76EE\u5F55\uFF1A${report.backupPath}`);
  if (report.validationErrors && report.validationErrors.length > 0) {
    lines.push("", "\u3010\u6821\u9A8C\u9519\u8BEF\u3011");
    for (const e of report.validationErrors) lines.push(`- ${e}`);
  }
  if (report.errors && report.errors.length > 0) {
    lines.push("", "\u3010\u9519\u8BEF\u3011");
    for (const e of report.errors) lines.push(`- ${e}`);
  }
  return lines.join("\n");
}
function planSummaryCounts(plan) {
  const split = plan.operations.filter((o) => o.kind === "split");
  const rename = plan.operations.filter((o) => o.kind === "rename");
  const chapterCount = split.reduce((n, o) => n + o.outputs.length, 0);
  return {
    splitFiles: split.length,
    renameFiles: rename.length,
    chapters: chapterCount,
    generated: plan.generatedCount || 0,
    overwrote: (plan.overwrites || []).length,
    skipped: (plan.skipped || []).length,
    anomalies: (plan.anomalies || []).length
  };
}

// src/settings/data.ts
var FEATURE_META = [
  // ===== 纯规则：不调模型 =====
  { key: "htmlClean", code: "H01", name: "\u6E05\u7406 HTML \u6B8B\u7559", desc: "\u89E3\u7801 HTML \u5B9E\u4F53\uFF0C\u53BB\u6389\u6B8B\u7559\u6807\u7B7E\u4E0E\u6CE8\u91CA", engine: "rule", risky: false },
  { key: "blankLines", code: "H09", name: "\u538B\u7F29\u7A7A\u884C", desc: "\u628A\u8FDE\u7EED\u591A\u4E2A\u7A7A\u884C\u538B\u6210\u4E00\u4E2A", engine: "rule", risky: false },
  { key: "indent", code: "H10", name: "\u884C\u9996\u5168\u89D2\u7F29\u8FDB", desc: "\u7ED9\u6BCF\u4E2A\u6BB5\u843D\u884C\u9996\u52A0\u4E24\u4E2A\u5168\u89D2\u7A7A\u683C", engine: "rule", risky: false },
  // ===== 依赖 AI：规则做不准，必须模型判断 =====
  { key: "mergeLines", code: "H02", name: "\u5408\u5E76\u786C\u6362\u884C", desc: "\u628A\u88AB\u6392\u7248\u786C\u65AD\u5F00\u7684\u540C\u4E00\u53E5\u63A5\u56DE\u4E00\u884C", engine: "ai", risky: false },
  { key: "punctuation", code: "H03", name: "\u8865\u6807\u70B9", desc: "\u7ED9\u7F3A\u5C11\u6807\u70B9\u7684\u53E5\u5B50\u65AD\u53E5\u5E76\u8865\u53E5\u672B\u70B9\u53F7", engine: "ai", risky: false },
  { key: "symbols", code: "H03", name: "\u89C4\u8303\u6807\u70B9", desc: "\u7EDF\u4E00\u7701\u7565\u53F7\u3001\u7834\u6298\u53F7\uFF0C\u6536\u655B\u8FDE\u7EED\u6807\u70B9\uFF0C\u914D\u5BF9\u5F15\u53F7", engine: "ai", risky: false },
  { key: "paragraphs", code: "H10", name: "\u8BED\u4E49\u5206\u6BB5", desc: "\u6309\u8BDD\u9898\u4E0E\u5BF9\u8BDD\u8F6E\u6B21\u5728\u6BB5\u843D\u4E4B\u95F4\u63D2\u5165\u7A7A\u884C", engine: "ai", risky: false },
  { key: "dialogue", code: "H04", name: "\u7EDF\u4E00\u5BF9\u8BDD\u7B26\u53F7", desc: "\u628A\u5BF9\u767D\u7EDF\u4E00\u6210\u4E00\u79CD\u5F15\u53F7\u4F53\u7CFB", engine: "ai", risky: true },
  { key: "garble", code: "H05", name: "\u4FEE\u590D\u4E71\u7801", desc: "\u628A\u7F16\u7801\u9519\u4E71\u7684\u5B57\u7B26\u8FD8\u539F\u4E3A\u5408\u7406\u6C49\u5B57", engine: "ai", risky: true },
  { key: "maskedChars", code: "H06", name: "\u8FD8\u539F\u5C4F\u853D\u5B57", desc: "\u6309\u4E0A\u4E0B\u6587\u731C\u56DE\u88AB\u661F\u53F7\u906E\u853D\u7684\u6C49\u5B57", engine: "ai", risky: true },
  { key: "watermark", code: "H07", name: "\u5220\u9664\u6C34\u5370\u6742\u7B26", desc: "\u5220\u9664\u53E5\u4E2D\u63D2\u5165\u7684\u9632\u76D7\u7248\u88C5\u9970\u7B26\u53F7", engine: "ai", risky: true },
  { key: "ads", code: "H08", name: "\u5220\u9664\u7AD9\u5BA3\u884C", desc: "\u5220\u9664\u6574\u884C\u7684\u7AD9\u70B9\u63A8\u5E7F\u4E0E\u5F15\u6D41\u6587\u6848", engine: "ai", risky: true }
];
var DEFAULT_FEATURES = {
  mergeLines: true,
  ads: false,
  watermark: false,
  maskedChars: false,
  garble: false,
  htmlClean: true,
  punctuation: true,
  symbols: true,
  dialogue: false,
  paragraphs: true,
  blankLines: true,
  indent: false
};
var DEFAULT_SETTINGS = {
  model: {
    baseUrl: "https://api.deepseek.com",
    apiKey: "",
    model: "deepseek-chat",
    modelList: []
  },
  maxTokens: 4096,
  requireReview: true,
  detectChapterTitles: true,
  autoNumberHeadings: true,
  consentAccepted: false,
  tokenPrice: { inputMiss: 0, inputHit: 0, output: 0 },
  balanceRefreshMinutes: 30,
  balanceRefreshOnStart: false,
  balanceRefreshOnQuit: false,
  skillSmartFormat: "",
  taskPrompts: {},
  sectionCollapsed: [],
  features: DEFAULT_FEATURES,
  oneClickPicks: [],
  docOrganizer: {
    previewBeforeApply: true,
    recursive: true,
    backupDir: DEFAULT_ORGANIZER_BACKUP_DIR
  }
};
function mergeSettings(raw) {
  const s = raw ?? {};
  const legacyModel = s.model;
  if (legacyModel && "apiKey" in legacyModel) {
    delete legacyModel.apiKey;
  }
  const rest = { ...s };
  delete rest.scope;
  delete rest._legacyPlaintextKeyRemoved;
  return {
    ...DEFAULT_SETTINGS,
    ...rest,
    model: pickModel(s.model),
    // 11-2：章节标题保护作为内部固定机制（不再提供 UI 开关，旧配置 false 也不生效）
    detectChapterTitles: true,
    features: { ...DEFAULT_FEATURES, ...s.features ?? {} },
    // 只保留合法的 key，丢弃已删除的功能名（老配置可能残留）
    oneClickPicks: Array.isArray(s.oneClickPicks) ? [...new Set(s.oneClickPicks.filter((k) => typeof k === "string"))].filter(
      (k) => k in DEFAULT_FEATURES
    ) : [],
    tokenPrice: {
      inputMiss: numOr0(s.tokenPrice?.inputMiss),
      inputHit: numOr0(s.tokenPrice?.inputHit),
      output: numOr0(s.tokenPrice?.output)
    },
    // 自动刷新间隔：只接受 0（关）或 1..1440 分钟；非法值回落到默认 30
    balanceRefreshMinutes: pickRefreshMinutes(s.balanceRefreshMinutes),
    balanceRefreshOnStart: s.balanceRefreshOnStart === true,
    balanceRefreshOnQuit: s.balanceRefreshOnQuit === true,
    // 自动标注标题：只有显式写 false 才关（老 data.json 里没有这个键 = 保持默认开）
    autoNumberHeadings: s.autoNumberHeadings !== false,
    // 技能提示词超长时截断而不是整篇丢弃——丢掉的后果是「用户改了但没生效」
    skillSmartFormat: typeof s.skillSmartFormat === "string" ? s.skillSmartFormat.slice(0, MAX_SKILL_CHARS) : "",
    taskPrompts: pickTaskPrompts(s.taskPrompts),
    // 折叠状态：只收字符串、去重、长度封顶；不校验 id 是否存在——
    // 删掉的分节残留的 id 只是无效项，硬校验反而让升级后整份设置被判坏。
    sectionCollapsed: pickCollapsed(s.sectionCollapsed),
    docOrganizer: pickDocOrganizer(s.docOrganizer)
  };
}
function pickDocOrganizer(raw) {
  const o = raw && typeof raw === "object" ? raw : {};
  const dir = typeof o.backupDir === "string" ? o.backupDir.trim().slice(0, 500) : "";
  return {
    previewBeforeApply: o.previewBeforeApply !== false,
    recursive: o.recursive !== false,
    backupDir: safeOrganizerBackupDir(dir)
  };
}
function safeOrganizerBackupDir(dir) {
  const s = String(dir ?? "").trim();
  if (!s) return DEFAULT_ORGANIZER_BACKUP_DIR;
  const raw = s.replace(/\\/g, "/");
  const normalized = raw.replace(/^\.\//, "").replace(/^\/+|\/+$/g, "").split("/").filter((seg) => seg && seg !== ".").join("/");
  if (!normalized) return DEFAULT_ORGANIZER_BACKUP_DIR;
  if (/^[A-Za-z]:\//.test(raw) || raw.startsWith("/") || raw.startsWith("~")) return DEFAULT_ORGANIZER_BACKUP_DIR;
  if (normalized.split("/").some((seg) => seg === "..")) return DEFAULT_ORGANIZER_BACKUP_DIR;
  if (/(^|\/)\.obsidian\/plugins(\/|$)/i.test(normalized)) return DEFAULT_ORGANIZER_BACKUP_DIR;
  return normalized;
}
function pickModel(raw) {
  const m = raw ?? {};
  const list = Array.isArray(m.modelList) ? [...new Set(m.modelList.filter((x) => typeof x === "string" && x.trim() !== ""))] : [];
  return {
    baseUrl: typeof m.baseUrl === "string" && m.baseUrl ? m.baseUrl : DEFAULT_SETTINGS.model.baseUrl,
    // Key 永不从磁盘恢复：data.json 里这一项恒为空串（见 saveSettings）
    apiKey: "",
    model: typeof m.model === "string" && m.model ? m.model : DEFAULT_SETTINGS.model.model,
    modelList: list
  };
}
function pickTaskPrompts(raw) {
  const out = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const [k, v] of Object.entries(raw)) {
    if (!(k in DEFAULT_FEATURES)) continue;
    if (typeof v !== "string") continue;
    const text = v.trim();
    if (!text) continue;
    out[k] = text.slice(0, MAX_SKILL_CHARS);
  }
  return out;
}
function pickCollapsed(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const v of raw) {
    if (typeof v !== "string") continue;
    const id = v.trim();
    if (!id || id.length > 64) continue;
    if (!out.includes(id)) out.push(id);
    if (out.length >= 32) break;
  }
  return out;
}
function numOr0(v) {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0;
}
function pickRefreshMinutes(v) {
  if (typeof v !== "number" || !Number.isFinite(v)) return DEFAULT_SETTINGS.balanceRefreshMinutes;
  if (v === 0) return 0;
  if (v < 1 || v > 1440) return DEFAULT_SETTINGS.balanceRefreshMinutes;
  return Math.round(v);
}
function toDiskShape(settings) {
  return {
    ...settings,
    model: { ...settings.model, apiKey: "" }
  };
}

// src/palette/tokenColor.ts
var QUOTE_PAIRS = [
  ['"', '"'],
  ["\uFF02", "\uFF02"],
  ["\u300C", "\u300D"],
  ["\u300E", "\u300F"],
  ["\u201C", "\u201D"],
  ["\u2018", "\u2019"]
];
var QUOTE_OPEN = new Map(
  QUOTE_PAIRS.map(([open, close]) => [open, close])
);
var BRACKET_PAIRS = [
  ["(", ")"],
  ["\uFF08", "\uFF09"],
  ["\u3014", "\u3015"],
  ["\uFE5D", "\uFE5E"],
  ["[", "]"],
  ["\uFF3B", "\uFF3D"],
  ["\u3010", "\u3011"],
  ["\u3016", "\u3017"],
  ["{", "}"],
  ["\uFF5B", "\uFF5D"],
  ["\u300A", "\u300B"],
  ["\u3008", "\u3009"],
  ["\uFF1C", "\uFF1E"],
  ["\xAB", "\xBB"],
  ["\u2039", "\u203A"]
];
var BRACKET_OPEN = new Map(BRACKET_PAIRS);
var QUOTE_CHARS = /* @__PURE__ */ new Set();
for (const [open, close] of QUOTE_PAIRS) {
  QUOTE_CHARS.add(open);
  QUOTE_CHARS.add(close);
}
var BRACKET_CHARS = /* @__PURE__ */ new Set();
for (const [open, close] of BRACKET_PAIRS) {
  BRACKET_CHARS.add(open);
  BRACKET_CHARS.add(close);
}
function isNumberChar(ch) {
  const c = ch.codePointAt(0) ?? 0;
  return c >= 48 && c <= 57 || // 0-9
  c >= 65296 && c <= 65305 || // ０-９
  "\xB2\xB3\xB9\xBA\xBC\xBD\xBE".includes(ch) || c >= 8304 && c <= 8351 || // 上下标 ⁰⁴-⁹ⁿ ₀-₉
  c >= 8528 && c <= 8542 || // ⅐-⅞
  c >= 8544 && c <= 8555 || // Ⅰ-Ⅻ
  c >= 8560 && c <= 8569 || // ⅰ-ⅹ
  c >= 9312 && c <= 9371 || // ①-⑳ ⑴-⒇ ⒈-⒛
  c >= 10102 && c <= 10111 || // ❶-❿
  c >= 12832 && c <= 12841;
}
function isLetterChar(ch) {
  const c = ch.codePointAt(0) ?? 0;
  if (c >= 65 && c <= 90 || c >= 97 && c <= 122) return true;
  if (c >= 65313 && c <= 65338) return true;
  if (c >= 65345 && c <= 65370) return true;
  if (c >= 192 && c <= 255 && c !== 215 && c !== 247) return true;
  if (c >= 256 && c <= 383) return true;
  if (c >= 384 && c <= 591) return true;
  return false;
}
function isCombiningMark(ch) {
  const c = ch.codePointAt(0) ?? 0;
  return c >= 768 && c <= 879;
}
var SPECIAL_CHARS = new Set(
  Array.from(
    // 圆点/星号/花纹
    "\xB7\u2022\u25AA\u2025\u2237*\uFF0A\u2732\u2748\u203B\u273F\u2740\u25B3\u25B2\u25BD\u25BC\u25CB\u25CF\u25C7\u25C6\u25A1\u25A0\u2606\u2605\u25B7\u25B6\u25C1\u25C0\u25CE\u25C8\u25A3\u25D0\u25D1\u25EE\u25EA\u2664\u2660\u2661\u2665\u2764\u2765\u10E6\u2662\u2666\u2667\u2663\u2600\u263D\u263E\u2640\u2642\u2625\u262F\u2611\u2612\u221A\xD7\u2714\u2718\u2716\u271A\u2669\u266A\u266B\u266C\u266D\u266F\u266E\xA7\xB6\u2016\xAE\xA9\u2122\u2116\u32A4\u32A5\u32A6\u32A7\u32A8\u32A3\u272A\u3231\u33C2\u33D8\u2191\u2197\u2192\u2198\u2193\u2199\u2190\u2196\u2195\u2194\u27B7\u27B9\u2709/\\\uFF0F\uFF5C\u2032\u2033\xB0\u2103\u2109%\u2030\uFF05$\xA5\uFFE5\xA3\u20AC\uFFE0\u0E3F\uFFE1\u338E\u338F\u339C\u339D\u339E\u33A1\u33C4\u33D5\u33D2\u33D1\u03BC\u2236\u2235\u2234\u2211\u220F\u2205\u2299\u2264\u2266\u2265\u2267\u2260\u2261\u2248\u226E\u226F\uFF0B\uFF0D\xF7\uFF1D\xB1"
  )
);
var PUNCT_CHARS = new Set(
  Array.from('\uFF0C\u3002\u3001\uFF1B\uFF1A\uFF01\uFF1F,.;:!?\u2026\u2014\u2013\u2015\uFF5E~\xB7\u300C\u300D\u300E\u300F\uFF08\uFF09()\u3010\u3011\u300A\u300B\u3014\u3015\uFE5D\uFE5E\u3016\u3017\uFF5B\uFF5D{}[]\uFF1C\uFF1E\u3008\u3009\xAB\xBB\u2039\u203A"\uFF02\u201C\u201D\u2018\u2019')
);
function isUnitPrefix(ch) {
  return ch === "\u03BC" || ch === "\xB5";
}
var NUMBER_SUFFIX = new Set(
  Array.from("\xB3\xB2\xB9\u2070\u2074\u2075\u2076\u2077\u2078\u2079%\u2030\uFF05\u2103\u2109\u2032\u2033\u338E\u338F\u339C\u339D\u339E\u33A1")
);
var WORD_LINK_CHARS = new Set(
  // 故意不收三种：
  //   · `-` 由上面「字母之间的撇号/连字符」那条专门处理，两边都得是字母
  //     （don't、co-op），不会把「3-4」这种算式粘成一个词；
  //   · `.` 与 `,` 在 scanWord 里单独判：数字之间当小数点/千分位，
  //     出现在 `@`/`/` 之后的点当域名分隔（someone@example.com）。
  Array.from("@:/_?&=+#%~")
);
function isWordChar(ch) {
  return isLetterChar(ch) || isNumberChar(ch);
}
function scanWord(chars, start) {
  let j = start + 1;
  while (j < chars.length) {
    const c = chars[j] ?? "";
    if (isLetterChar(c) || isNumberChar(c) || isCombiningMark(c) || NUMBER_SUFFIX.has(c)) {
      j += 1;
      continue;
    }
    if ((c === "'" || c === "\u2019" || c === "-") && isLetterChar(chars[j + 1] ?? "")) {
      j += 2;
      continue;
    }
    if (c === "." || c === ",") {
      const prev = chars[j - 1] ?? "";
      const next = chars[j + 1] ?? "";
      if (isNumberChar(prev) && isNumberChar(next)) {
        j += 1;
        continue;
      }
      if (c === "." && isWordChar(prev) && isWordChar(next)) {
        const sofar = chars.slice(start, j).join("");
        if (sofar.includes("@") || sofar.includes("/")) {
          j += 1;
          continue;
        }
      }
      break;
    }
    if (WORD_LINK_CHARS.has(c) && isWordChar(chars[j - 1] ?? "") && isWordChar(chars[j + 1] ?? "")) {
      j += 1;
      continue;
    }
    if (c === ":" && chars[j + 1] === "/" && chars[j + 2] === "/" && isWordChar(chars[j - 1] ?? "")) {
      const after = chars[j + 3] ?? "";
      if (isWordChar(after)) {
        j += 3;
        continue;
      }
    }
    break;
  }
  return j;
}
function newColorState() {
  return { quoteClose: null, bracketStack: [] };
}
function pushSegment(out, text, key) {
  if (!text) return;
  const last = out[out.length - 1];
  if (last && last.key === key) {
    last.text += text;
    return;
  }
  out.push({ text, key });
}
function colorizeLine(text, state = newColorState()) {
  const out = [];
  const bracketStack = state.bracketStack;
  let quoteClose = state.quoteClose;
  const inside = () => {
    if (quoteClose !== null) return "txtrQuoteInner";
    if (bracketStack.length > 0) return "txtrBracketInner";
    return "bodyText";
  };
  const chars = Array.from(text);
  let i = 0;
  while (i < chars.length) {
    const ch = chars[i] ?? "";
    if (QUOTE_CHARS.has(ch)) {
      if (quoteClose === null && QUOTE_OPEN.has(ch)) {
        quoteClose = QUOTE_OPEN.get(ch) ?? null;
        pushSegment(out, ch, inside());
        i += 1;
        continue;
      }
      if (quoteClose !== null && ch === quoteClose) {
        const key = inside();
        quoteClose = null;
        pushSegment(out, ch, key);
        i += 1;
        continue;
      }
      pushSegment(out, ch, "bodyText");
      i += 1;
      continue;
    }
    if (BRACKET_CHARS.has(ch)) {
      const close = BRACKET_OPEN.get(ch);
      if (close) {
        bracketStack.push(close);
        pushSegment(out, ch, inside());
        i += 1;
        continue;
      }
      if (bracketStack[bracketStack.length - 1] === ch) {
        const key = inside();
        bracketStack.pop();
        pushSegment(out, ch, key);
        i += 1;
        continue;
      }
      pushSegment(out, ch, "bodyText");
      i += 1;
      continue;
    }
    if (isNumberChar(ch) || isLetterChar(ch) || isUnitPrefix(ch) && isLetterChar(chars[i + 1] ?? "")) {
      const end = scanWord(chars, i);
      const word = chars.slice(i, end).join("");
      const hasLetter = [...word].some(isLetterChar);
      const key = inside() === "bodyText" ? hasLetter ? "txtrEnglish" : "txtrNumber" : inside();
      pushSegment(out, word, key);
      i = end;
      continue;
    }
    if (SPECIAL_CHARS.has(ch)) {
      pushSegment(out, ch, inside());
      i += 1;
      continue;
    }
    if (PUNCT_CHARS.has(ch)) {
      pushSegment(out, ch, inside());
      i += 1;
      continue;
    }
    pushSegment(out, ch, inside());
    i += 1;
  }
  state.quoteClose = quoteClose;
  return out;
}

// src/palette/readerPalette.ts
var OPTIONAL_KEYS = [
  "chapterTitle",
  "txtrQuoteInner",
  "txtrBracketInner",
  "txtrNumber",
  "txtrEnglish"
];
var PALETTE_META = [
  { key: "chapterTitle", name: "\u7AE0\u8282\u6807\u9898\u8272", desc: "\u5404\u7EA7\u6807\u9898\u6574\u884C\u9AD8\u4EAE" },
  { key: "txtrQuoteInner", name: "\u5F15\u53F7\u5185\u6587\u5B57", desc: "\u6210\u5BF9\u5F15\u53F7\u5305\u88F9\u7684\u6587\u5B57" },
  { key: "txtrBracketInner", name: "\u62EC\u53F7\u5185\u6587\u5B57", desc: "\u62EC\u53F7\u3001\u4E66\u540D\u53F7\u5185\u4FA7\u7684\u6587\u5B57" },
  { key: "txtrNumber", name: "\u6570\u5B57", desc: "\u6570\u5B57\u3001\u5708\u53F7\u3001\u7F57\u9A6C\u6570\u5B57\u3001\u5206\u6570" },
  { key: "txtrEnglish", name: "\u5B57\u6BCD", desc: "\u62C9\u4E01\u8BCD\u4E0E\u53D8\u97F3\u8BCD" }
];
var DEFAULT_PALETTE = {
  light: {
    chapterTitle: "#e67e22",
    txtrQuoteInner: "#e74c3c",
    txtrBracketInner: "#2980b9",
    txtrNumber: "#946800",
    txtrEnglish: "#8e44ad"
  },
  dark: {
    chapterTitle: "#e67e22",
    txtrQuoteInner: "#e74c3c",
    txtrBracketInner: "#2980b9",
    txtrNumber: "#946800",
    txtrEnglish: "#8e44ad"
  }
};
var RED = "#e74c3c";
var ORANGE = "#e67e22";
var GREEN = "#27ae60";
var BLUE = "#2980b9";
var PURPLE = "#8e44ad";
var YELLOW = "#946800";
var COLORTXT_LIGHT_PRESETS = [
  { id: "paperTexture", name: "\u7D20\u7EB8", palette: { chapterTitle: ORANGE, txtrQuoteInner: RED, txtrBracketInner: BLUE, txtrNumber: YELLOW, txtrEnglish: PURPLE } },
  { id: "parchmentTexture", name: "\u7F8A\u76AE\u7EB8", palette: { chapterTitle: BLUE, txtrQuoteInner: RED, txtrBracketInner: GREEN, txtrNumber: ORANGE, txtrEnglish: PURPLE } },
  { id: "eye-green", name: "\u62A4\u773C", palette: { chapterTitle: GREEN, txtrQuoteInner: ORANGE, txtrBracketInner: BLUE, txtrNumber: YELLOW, txtrEnglish: PURPLE } },
  { id: "plush-rug", name: "\u6BDB\u7ED2\u5730\u6BEF", palette: { chapterTitle: ORANGE, txtrQuoteInner: PURPLE, txtrBracketInner: BLUE, txtrNumber: YELLOW, txtrEnglish: RED } },
  { id: "bamboo", name: "\u58A8\u7AF9", palette: { chapterTitle: GREEN, txtrQuoteInner: PURPLE, txtrBracketInner: BLUE, txtrNumber: YELLOW, txtrEnglish: RED } },
  { id: "plum-blossom", name: "\u96EA\u6885", palette: { chapterTitle: BLUE, txtrQuoteInner: RED, txtrBracketInner: GREEN, txtrNumber: YELLOW, txtrEnglish: PURPLE } }
];
var COLORTXT_DARK_PRESETS = [
  { id: "paperTexture-dark", name: "\u7D20\u7EB8", palette: { chapterTitle: ORANGE, txtrQuoteInner: RED, txtrBracketInner: BLUE, txtrNumber: GREEN, txtrEnglish: PURPLE } },
  { id: "parchmentTexture-dark", name: "\u7F8A\u76AE\u7EB8", palette: { chapterTitle: BLUE, txtrQuoteInner: RED, txtrBracketInner: GREEN, txtrNumber: ORANGE, txtrEnglish: PURPLE } },
  { id: "eye-green-dark", name: "\u62A4\u773C", palette: { chapterTitle: GREEN, txtrQuoteInner: ORANGE, txtrBracketInner: BLUE, txtrNumber: YELLOW, txtrEnglish: PURPLE } },
  { id: "plush-rug-dark", name: "\u6BDB\u7ED2\u5730\u6BEF", palette: { chapterTitle: ORANGE, txtrQuoteInner: PURPLE, txtrBracketInner: BLUE, txtrNumber: YELLOW, txtrEnglish: RED } },
  { id: "bamboo-dark", name: "\u58A8\u7AF9", palette: { chapterTitle: GREEN, txtrQuoteInner: PURPLE, txtrBracketInner: BLUE, txtrNumber: ORANGE, txtrEnglish: RED } },
  { id: "plum-blossom-dark", name: "\u96EA\u6885", palette: { chapterTitle: BLUE, txtrQuoteInner: RED, txtrBracketInner: GREEN, txtrNumber: ORANGE, txtrEnglish: PURPLE } },
  { id: "sky-dark", name: "\u661F\u7A7A", palette: { chapterTitle: ORANGE, txtrQuoteInner: PURPLE, txtrBracketInner: BLUE, txtrNumber: YELLOW, txtrEnglish: RED } }
];
function colorTxtPresetsOf(theme) {
  return theme === "dark" ? COLORTXT_DARK_PRESETS : COLORTXT_LIGHT_PRESETS;
}
var MD_HIGHLIGHT_COLORS = [
  { id: "red", name: "\u7EA2", emoji: "\u{1F534}", cssVar: "--color-red", fallback: "#e74c3c" },
  { id: "orange", name: "\u6A59", emoji: "\u{1F7E0}", cssVar: "--color-orange", fallback: "#e67e22" },
  { id: "yellow", name: "\u9EC4", emoji: "\u{1F7E1}", cssVar: "--color-yellow", fallback: "#946800" },
  { id: "green", name: "\u7EFF", emoji: "\u{1F7E2}", cssVar: "--color-green", fallback: "#27ae60" },
  { id: "blue", name: "\u84DD", emoji: "\u{1F535}", cssVar: "--color-blue", fallback: "#2980b9" },
  { id: "purple", name: "\u7D2B", emoji: "\u{1F7E3}", cssVar: "--color-purple", fallback: "#8e44ad" }
];
function highlightColorOf(color) {
  const c = color.trim().toLowerCase();
  return MD_HIGHLIGHT_COLORS.find((h) => h.fallback.toLowerCase() === c);
}
function highlightColorByEmoji(emoji) {
  return MD_HIGHLIGHT_COLORS.find((h) => h.emoji === emoji);
}
function builtinId(theme) {
  return theme === "dark" ? "builtin-dark" : "builtin-light";
}
var HEX_RE = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
function isHexColor(v) {
  return typeof v === "string" && HEX_RE.test(v);
}
var NO_COLOR = "";
function resolveEffectivePalette(palette, switches) {
  const out = { ...palette };
  for (const k of OPTIONAL_KEYS) {
    if (switches?.[k] === false) out[k] = NO_COLOR;
  }
  return out;
}
function pickPalette(raw, theme) {
  const src = raw ?? {};
  const base = DEFAULT_PALETTE[theme];
  const out = {};
  for (const key of Object.keys(base)) {
    const v = src[key];
    out[key] = isHexColor(v) ? snapToHighlightColor(v) : base[key];
  }
  return out;
}
function snapToHighlightColor(color) {
  const hit = highlightColorOf(color);
  if (hit) return hit.fallback;
  const rgb = hexToRgb(color);
  if (!rgb) return MD_HIGHLIGHT_COLORS[0].fallback;
  let best = MD_HIGHLIGHT_COLORS[0];
  let bestD = Number.POSITIVE_INFINITY;
  for (const h of MD_HIGHLIGHT_COLORS) {
    const c = hexToRgb(h.fallback);
    if (!c) continue;
    const d = (rgb[0] - c[0]) ** 2 + (rgb[1] - c[1]) ** 2 + (rgb[2] - c[2]) ** 2;
    if (d < bestD) {
      bestD = d;
      best = h;
    }
  }
  return best.fallback;
}
function hexToRgb(color) {
  const m = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.exec(color.trim());
  if (!m) return null;
  let h = m[1];
  if (h.length === 3) h = h.split("").map((c) => c + c).join("");
  return [
    Number.parseInt(h.slice(0, 2), 16),
    Number.parseInt(h.slice(2, 4), 16),
    Number.parseInt(h.slice(4, 6), 16)
  ];
}
function pickSwitches(raw) {
  const out = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  for (const k of OPTIONAL_KEYS) {
    const v = raw[k];
    if (typeof v === "boolean") out[k] = v;
  }
  return out;
}
var DEFAULT_PRESET_NAME = "\u81EA\u5B9A\u4E49";
function sanitizePresetName(name) {
  const s = typeof name === "string" ? name.replace(/[\r\n\t]+/g, " ").trim() : "";
  if (!s) return DEFAULT_PRESET_NAME;
  return s.slice(0, 40);
}
function pickPresets(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  const seen = /* @__PURE__ */ new Set();
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item;
    const id = typeof o.id === "string" ? o.id.trim() : "";
    if (!id || id.length > 64 || seen.has(id)) continue;
    const theme = o.theme === "dark" ? "dark" : "light";
    seen.add(id);
    out.push({ id, name: sanitizePresetName(o.name), theme, palette: pickPalette(o.palette, theme) });
    if (out.length >= 32) break;
  }
  return out;
}
var OWN_OPEN_RE = /^<span data-cf="[a-zA-Z]*"[^>]*>/;
var CLOSE_SPAN_RE = /^<\/span>/;
var LINE_MARK = "<!--cf-->";
var HL_OPEN = "==";
var HL_CLOSE = "==";
var FRONTMATTER_RE = /^---\s*$/;
var HEADING_RE = /^\s{0,3}(#{1,6})(?:\s+(.*?))?(?:\s+#+)?\s*$/;
function headingTextOf(m) {
  return (m[2] ?? "").trim();
}
function splitLines2(markdown) {
  const eol = markdown.includes("\r\n") ? "\r\n" : "\n";
  return { lines: markdown.split(/\r?\n/), eol };
}
var HAN_DIGITS = ["\u96F6", "\u4E00", "\u4E8C", "\u4E09", "\u56DB", "\u4E94", "\u516D", "\u4E03", "\u516B", "\u4E5D"];
function toChineseNumber(n) {
  if (!Number.isInteger(n) || n <= 0) return String(n);
  if (n < 10) return HAN_DIGITS[n];
  if (n === 10) return "\u5341";
  if (n < 20) return `\u5341${HAN_DIGITS[n - 10]}`;
  if (n < 100) {
    const tens = Math.floor(n / 10);
    const ones = n % 10;
    return `${HAN_DIGITS[tens]}\u5341${ones ? HAN_DIGITS[ones] : ""}`;
  }
  return String(n);
}
var CN_NUM = "\u96F6\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u5341\u767E\u5343\u4E07\u4E24\u3007\u58F9\u8D30\u53C1\u8086\u4F0D\u9646\u67D2\u634C\u7396\u62FE\u5EFF\u5345\u534C\u4F70\u7695\u4EDF\u842C0-9\uFF10-\uFF19";
var CN_HAN = "\u96F6\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u5341\u767E\u5343\u4E07\u4E24\u3007\u58F9\u8D30\u53C1\u8086\u4F0D\u9646\u67D2\u634C\u7396\u62FE\u5EFF\u5345\u534C\u4F70\u7695\u4EDF\u842C";
var RE_EXISTING_NUM = new RegExp(
  String.raw`^\s*(?:` + // 字符集与 `CN_NUM` 同一套：廿/卅/贰/全角数字都要认，否则「第廿三章」剥不掉，
  // 每保存一次就叠一层「第一章 第廿三章」
  `\u7B2C[${CN_NUM}]{1,12}[\u7AE0\u8282\u56DE\u5377\u96C6\u90E8\u7BC7]` + String.raw`|[0-9０-９]+(?:\.[0-9０-９]+)*` + `|[${CN_HAN}]+[\u3001.]` + String.raw`)\s*`
);
function stripHeadingNumber(text) {
  const bare = stripHighlights(text);
  const stripped = bare.replace(RE_EXISTING_NUM, "").trim();
  return stripped === "" ? bare.trim() : stripped;
}
function newHeadingCounter() {
  return { h2: 0, h3: 0 };
}
function headingPrefix(state, level, style) {
  if (!style) return "";
  if (level === 2) {
    state.h2 += 1;
    state.h3 = 0;
  } else if (level === 3) {
    state.h3 += 1;
  } else {
    return "";
  }
  const n2 = state.h2;
  const n3 = state.h3;
  switch (style) {
    case "chinese":
      return level === 2 ? `\u7B2C${toChineseNumber(n2)}\u7AE0 ` : `\u7B2C${toChineseNumber(n3)}\u8282 `;
    case "digit":
      return level === 2 ? `\u7B2C${n2}\u7AE0 ` : `\u7B2C${n3}\u8282 `;
    case "plain":
      return level === 2 ? `${n2} ` : `${n2}.${n3} `;
    // 2026-12-09：删除 `serial`（1.1 / 1.1.1）——与「纯数字」重复。
    // 旧数据里若还留着 'serial'，pickHeadingStyle 会把它回落成 'digit'。
    default:
      return "";
  }
}
var HTML_LINE_RE = /^\s*<\/?[a-zA-Z][^>]*>\s*$/;
var HTML_COMMENT_RE = /^\s*<!--(?!cf-->)[\s\S]*?-->\s*$/;
var PREFIX_RE = /^(\s*(?:[-*+]\s+|\d+[.)]\s+|>\s*)*)([\s\S]*)$/;
var TABLE_LINE_RE = /^\s*\|/;
function stripOwnSpans(line) {
  if (!line.includes("data-cf=") && !line.includes("</span>")) return line;
  const out = [];
  let depth = 0;
  let i = 0;
  while (i < line.length) {
    const lt = line.indexOf("<", i);
    if (lt < 0) {
      out.push(line.slice(i));
      break;
    }
    out.push(line.slice(i, lt));
    const rest = line.slice(lt);
    const open = OWN_OPEN_RE.exec(rest);
    if (open && open.index === 0) {
      depth += 1;
      i = lt + open[0].length;
      continue;
    }
    const close = CLOSE_SPAN_RE.exec(rest);
    if (close && close.index === 0) {
      if (depth > 0) depth -= 1;
      else out.push(close[0]);
      i = lt + close[0].length;
      continue;
    }
    out.push("<");
    i = lt + 1;
  }
  return out.join("");
}
function stripHighlights(line) {
  if (!line.includes(HL_OPEN)) return line;
  const chars = Array.from(line);
  const out = [];
  let inHighlight = false;
  let i = 0;
  while (i < chars.length) {
    const ch = chars[i] ?? "";
    if (ch === "=" && chars[i + 1] === "=") {
      if (!inHighlight) {
        if (highlightColorByEmoji(chars[i + 2] ?? "")) {
          inHighlight = true;
          i += 3;
          continue;
        }
        out.push("==");
        i += 2;
        continue;
      }
      inHighlight = false;
      i += 2;
      continue;
    }
    out.push(ch);
    i += 1;
  }
  if (inHighlight) return line;
  return out.join("");
}
function stripWrapping(markdown) {
  const out = [];
  let bgOpen = false;
  let afterBgOpen = false;
  for (const raw of markdown.split("\n")) {
    let line = raw;
    const t = line.trim();
    const isBgDiv = t.startsWith('<div data-cf="bg"') && t.endsWith(">");
    if (isBgDiv) {
      bgOpen = true;
      afterBgOpen = true;
      continue;
    }
    if (afterBgOpen && t === "") {
      afterBgOpen = false;
      continue;
    }
    afterBgOpen = false;
    if (t === "</div>" && bgOpen) {
      bgOpen = false;
      continue;
    }
    const markIdx = line.lastIndexOf(LINE_MARK);
    if (markIdx >= 0 && line.slice(markIdx + LINE_MARK.length).trim() === "") {
      line = line.slice(0, markIdx);
    }
    line = stripOwnSpans(line);
    line = stripHighlights(line);
    line = line.replace(/(?:==){4,}/g, "==");
    out.push(unescapeHtml(line));
  }
  return out.join("\n");
}
var FENCE_OPEN_RE = /^\s{0,3}(`{3,}|~{3,})(.*)$/;
function feedFence(state, line) {
  const m = FENCE_OPEN_RE.exec(line);
  if (!m) return state;
  const marker = m[1] ?? "";
  const rest = m[2] ?? "";
  const ch = marker[0] ?? "`";
  if (ch === "`" && rest.includes("`")) return state;
  if (state === null) return { marker: ch, length: marker.length };
  if (ch === state.marker && marker.length >= state.length && rest.trim() === "") return null;
  return state;
}
function scanProtectedLines(lines) {
  const protect = new Array(lines.length).fill(false);
  let frontmatterEnd = -1;
  if (lines.length > 0 && FRONTMATTER_RE.test(lines[0] ?? "")) {
    for (let i = 1; i < lines.length; i += 1) {
      if (FRONTMATTER_RE.test(lines[i] ?? "")) {
        frontmatterEnd = i;
        break;
      }
    }
  }
  let fence = null;
  let inMathBlock = false;
  let inCommentBlock = false;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    if (i <= frontmatterEnd) {
      protect[i] = true;
      continue;
    }
    const nextFence = feedFence(fence, line);
    if (nextFence !== fence) {
      fence = nextFence;
      protect[i] = true;
      continue;
    }
    if (fence !== null) {
      protect[i] = true;
      continue;
    }
    if (line.trim() === "$$") {
      protect[i] = true;
      inMathBlock = !inMathBlock;
      continue;
    }
    if (inMathBlock) {
      protect[i] = true;
      continue;
    }
    if (line.trim() === "%%") {
      protect[i] = true;
      inCommentBlock = !inCommentBlock;
      continue;
    }
    if (inCommentBlock) {
      protect[i] = true;
      continue;
    }
    if (line.trim() === "" || HTML_LINE_RE.test(line) || HTML_COMMENT_RE.test(line) || TABLE_LINE_RE.test(line)) {
      protect[i] = true;
    }
  }
  return protect;
}
function headingLevelRange(markdown) {
  const { lines } = splitLines2(markdown);
  const protect = scanProtectedLines(lines);
  let min = null;
  let max = null;
  for (let i = 0; i < lines.length; i += 1) {
    if (protect[i]) continue;
    const m = HEADING_RE.exec(lines[i] ?? "");
    if (!m) continue;
    const level = (m[1] ?? "#").length;
    if (min === null || level < min) min = level;
    if (max === null || level > max) max = level;
  }
  return min === null ? null : { min, max: max ?? min };
}
function shiftHeadingLevels(markdown, delta) {
  const { lines, eol } = splitLines2(markdown);
  const protect = scanProtectedLines(lines);
  const out = lines.slice();
  let count2 = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (protect[i]) continue;
    const m = HEADING_RE.exec(lines[i] ?? "");
    if (!m) continue;
    const level = (m[1] ?? "#").length + delta;
    if (level < 1 || level > 6) return { markdown, changed: false, blocked: true, count: 0 };
    const text = headingTextOf(m);
    out[i] = text ? `${"#".repeat(level)} ${text}` : "#".repeat(level);
    count2 += 1;
  }
  if (count2 === 0) return { markdown, changed: false, blocked: false, count: 0 };
  return { markdown: out.join(eol), changed: true, blocked: false, count: count2 };
}
function resetHeadingLevels(markdown) {
  const range2 = headingLevelRange(markdown);
  if (range2 === null) return { markdown, changed: false, blocked: false, count: 0, from: null };
  const delta = 1 - range2.min;
  if (range2.max + delta > 6) return { markdown, changed: false, blocked: true, count: 0, from: range2.min };
  const { lines, eol } = splitLines2(markdown);
  const protect = scanProtectedLines(lines);
  const out = lines.slice();
  const stack = [];
  let count2 = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (protect[i]) continue;
    const m = HEADING_RE.exec(lines[i] ?? "");
    if (!m) continue;
    const origLevel = (m[1] ?? "#").length;
    let level = origLevel + delta;
    while (stack.length > 0 && stack[stack.length - 1].origLevel >= origLevel) stack.pop();
    if (stack.length > 0) {
      const parentLevel = stack[stack.length - 1].level;
      if (level > parentLevel + 1) level = parentLevel + 1;
    }
    stack.push({ origLevel, level });
    if (level === origLevel && delta === 0) continue;
    count2 += 1;
    const text = headingTextOf(m);
    out[i] = text ? `${"#".repeat(level)} ${text}` : "#".repeat(level);
  }
  if (count2 === 0) return { markdown, changed: false, blocked: false, count: 0, from: range2.min };
  return { markdown: out.join(eol), changed: true, blocked: false, count: count2, from: range2.min };
}
var RE_CHAPTER = new RegExp(`^\u7B2C[${CN_NUM}]{1,12}[\u5377\u7BC7\u90E8\u7AE0]`);
var RE_CHAPTER_WORD = /^(?:序章|楔子|引言|前言|附录|后记|尾声|番外)(?:$|[\s：:、.．\-—])/;
var RE_SECTION = new RegExp(`^\u7B2C[${CN_NUM}]{1,12}[\u8282\u56DE\u96C6]`);
var RE_CN_ORDINAL = new RegExp(`^[${CN_HAN}]+\u3001`);
var RE_CN_PAREN = new RegExp(`^[\uFF08(][${CN_HAN}]+[\uFF09)]`);
function hasChapterFamily(lines) {
  for (const line of lines) {
    const t = line.trim();
    if (RE_CHAPTER.test(t)) return true;
    if (RE_CN_ORDINAL.test(t)) return true;
  }
  return false;
}
var HEADING_RANK_RULES = [
  { rank: 1, re: RE_CHAPTER },
  { rank: 1, re: RE_CHAPTER_WORD },
  { rank: 1, re: RE_CN_ORDINAL },
  { rank: 2, re: RE_SECTION },
  { rank: 2, re: RE_CN_PAREN },
  { rank: 3, re: /^\d+\.\d+/ },
  { rank: 3, re: /^[（(]\d+[）)]/ },
  { rank: 3, re: /^[①②③④⑤⑥⑦⑧⑨⑩]/ }
];
function looksLikeHeading(text) {
  const t = text.trim();
  if (!t) return false;
  if ([...t].length > 40) return false;
  if (/[。！？；!?;]$/.test(t)) return false;
  if (/^([-*+>|`]|#{1,6}\s)/.test(t)) return false;
  if (/^!?\[/.test(t)) return false;
  return true;
}
function splitChapterTitleDialogue(text) {
  const t = text.trim();
  if (!RE_CHAPTER.test(t)) return null;
  const at = t.search(/[“"]/);
  if (at <= 0) return null;
  const title = t.slice(0, at).trimEnd();
  const rest = t.slice(at).trimStart();
  if (!title || !rest) return null;
  if ([...title].length > 40) return null;
  return { title, rest };
}
function splitChapterTitleAtEnd(text) {
  const t = text.trim();
  const m = /(第[一二三四五六七八九十百千0-9]{1,12}章[ \t]+[^。！？；!?;]{1,40})$/.exec(t);
  if (!m) return null;
  const title = m[1].trim();
  const lead = text.match(/^[\s\u3000]*/)?.[0] ?? "";
  const before = `${lead}${t.slice(0, m.index).trimEnd()}`;
  if (!before.trim()) return null;
  if ([...title].length > 40) return null;
  return { before, title };
}
function headingEditsToChanges(markdown, edits) {
  const crlf = markdown.includes("\r\n");
  const lines = markdown.split(/\r?\n/);
  const sep = crlf ? 2 : 1;
  const starts = [];
  let at = 0;
  for (const line of lines) {
    starts.push(at);
    at += line.length + sep;
  }
  const out = [];
  for (const e of edits) {
    const line = lines[e.line];
    if (line === void 0 || line === e.text) continue;
    out.push({ from: starts[e.line], to: starts[e.line] + line.length, text: e.text });
  }
  return out;
}
function annotateHeadingLines(markdown) {
  const { lines } = splitLines2(markdown);
  const protect = scanProtectedLines(lines);
  const headingLevels = /* @__PURE__ */ new Set();
  const found = [];
  for (let i = 0; i < lines.length; i += 1) {
    if (protect[i]) continue;
    const line = lines[i] ?? "";
    const head = HEADING_RE.exec(line);
    if (head) {
      headingLevels.add((head[1] ?? "#").length);
      continue;
    }
    const splitStart = splitChapterTitleDialogue(line);
    if (splitStart) {
      found.push({ line: i, rank: 1, splitStart });
      continue;
    }
    const splitEnd = splitChapterTitleAtEnd(line);
    if (splitEnd) {
      found.push({ line: i, rank: 1, splitEnd });
      continue;
    }
    if (!looksLikeHeading(line)) continue;
    const bareNumbered = /^\d+[.、](?!\d)/.test(line.trim());
    if (bareNumbered) {
      if (hasChapterFamily(lines)) found.push({ line: i, rank: 2 });
      continue;
    }
    for (const rule of HEADING_RANK_RULES) {
      if (rule.re.test(line.trim())) {
        found.push({ line: i, rank: rule.rank });
        break;
      }
    }
  }
  if (found.length === 0) return { edits: [], promoted: 0, candidates: 0, skipped: 0 };
  const base = headingLevels.size > 0 ? Math.min(...headingLevels) : 1;
  const ranks = [...new Set(found.map((f) => f.rank))].sort((a, b) => a - b);
  const rankToLevel = /* @__PURE__ */ new Map();
  ranks.forEach((r, idx) => rankToLevel.set(r, base + idx));
  const edits = [];
  let skipped = 0;
  for (const f of found) {
    const level = rankToLevel.get(f.rank) ?? 0;
    if (level < 1) continue;
    if (level > 6) {
      skipped += 1;
      continue;
    }
    const text = f.splitStart ? `${"#".repeat(level)} ${f.splitStart.title}
${f.splitStart.rest}` : f.splitEnd ? `${f.splitEnd.before}
${"#".repeat(level)} ${f.splitEnd.title}` : `${"#".repeat(level)} ${(lines[f.line] ?? "").trim()}`;
    if (text === lines[f.line]) continue;
    edits.push({ line: f.line, text });
  }
  return { edits, promoted: edits.length, candidates: found.length, skipped };
}
function stripAndLevelForPalette(source, level) {
  const crlf = source.includes("\r\n");
  const src = crlf ? source.replace(/\r\n/g, "\n") : source;
  const keepEol = (md) => crlf ? md.replace(/\n/g, "\r\n") : md;
  const clean = stripWrapping(src);
  let leveled = clean;
  if (level) {
    if (level.kind === "shift") {
      const shifted = shiftHeadingLevels(clean, level.delta);
      if (shifted.blocked) return { blocked: true };
      leveled = shifted.markdown;
    } else if (level.kind === "reset") {
      const reset = resetHeadingLevels(clean);
      if (reset.blocked) return { blocked: true };
      leveled = reset.markdown;
    }
  }
  return { blocked: false, src, clean, leveled, keepEol };
}
function protectAndColorizeLines(leveled, palette, crossLine, headingStyle) {
  const state = newColorState();
  const headingCounter = newHeadingCounter();
  const lines = trimBlankEdges(leveled.split("\n"));
  const out = [];
  const protect = scanProtectedLines(lines);
  let wrapped = 0;
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    if (protect[i]) {
      out.push(line);
      continue;
    }
    const head = HEADING_RE.exec(line);
    if (head) {
      const hashes = head[1] ?? "#";
      const rawRest = headingTextOf(head);
      if (!rawRest) {
        out.push(line.trim());
        continue;
      }
      const bare = stripHeadingNumber(rawRest);
      const prefix2 = headingPrefix(headingCounter, hashes.length, headingStyle);
      out.push(`${hashes} ${mergeAdjacentHighlights(wrapColoredTitle(prefix2 + bare, palette))}${LINE_MARK}`);
      wrapped += 1;
      continue;
    }
    const prefixMatch = PREFIX_RE.exec(line);
    const prefix = prefixMatch?.[1] ?? "";
    const text = prefixMatch?.[2] ?? line;
    if (!text.trim()) {
      out.push(line);
      continue;
    }
    out.push(`${prefix}${mergeAdjacentHighlights(wrapColored(text, palette, crossLine ? state : newColorState()))}${LINE_MARK}`);
    wrapped += 1;
  }
  return { body: out.join("\n"), wrapped };
}
function applyPaletteToMarkdown(source, palette, opts = {}) {
  const crossLine = opts.crossLine !== false;
  const stripped = stripAndLevelForPalette(source, opts.level);
  if (stripped.blocked) return { markdown: source, changed: false, blocked: true };
  const promoted = 0;
  const { body, wrapped } = protectAndColorizeLines(stripped.leveled, palette, crossLine, opts.headingStyle ?? null);
  if (wrapped === 0) {
    if (stripped.leveled !== stripped.clean) return { markdown: stripped.keepEol(stripped.leveled), changed: true, promoted };
    return { markdown: source, changed: false };
  }
  const trailing = /\n$/.test(stripped.src) ? "\n" : "";
  return { markdown: stripped.keepEol(body + trailing), changed: true, promoted };
}
function trimBlankEdges(lines) {
  let start = 0;
  let end = lines.length;
  while (start < end && (lines[start] ?? "").trim() === "") start += 1;
  while (end > start && (lines[end - 1] ?? "").trim() === "") end -= 1;
  return lines.slice(start, end);
}
function wrapHighlight(text, color) {
  if (!color || !text) return text;
  const hit = highlightColorOf(color) ?? MD_HIGHLIGHT_COLORS[0];
  return `${HL_OPEN}${hit.emoji}${text}${HL_CLOSE}`;
}
function mergeAdjacentHighlights(html) {
  const raw = html.split("==");
  const keys = [];
  const texts = [];
  for (let i = 0; i < raw.length; i += 1) {
    const piece = raw[i] ?? "";
    if (i % 2 === 0) {
      keys.push("");
      texts.push(piece);
      continue;
    }
    const key = [...piece][0] ?? "";
    keys.push(key);
    texts.push(piece.slice(key.length));
  }
  const merged = [];
  let afterHighlight = false;
  for (let i = 0; i < raw.length; i += 1) {
    if (i % 2 === 0) {
      const gap = texts[i] ?? "";
      if (gap !== "") {
        merged.push(gap);
        afterHighlight = false;
      } else if (!afterHighlight && i > 0 && i < raw.length - 1) {
        merged.push("==");
      }
      continue;
    }
    let j = i;
    while (j + 2 < raw.length && (texts[j + 1] ?? "") === "" && keys[j + 2] === keys[i]) j += 2;
    let text = "";
    for (let k = i; k <= j; k += 2) text += texts[k] ?? "";
    merged.push(`==${keys[i]}${text}==`);
    afterHighlight = true;
    i = j;
  }
  return merged.join("");
}
var RESTORE_ENTITY = /&(amp|lt|gt|quot|apos|#\d{1,7}|#x[0-9a-fA-F]{1,6});/g;
function unescapeHtml(text) {
  if (!text.includes("&")) return text;
  return text.replace(RESTORE_ENTITY, (whole, body) => {
    switch (body) {
      case "amp":
        return "&";
      case "lt":
        return "<";
      case "gt":
        return ">";
      case "quot":
        return '"';
      case "apos":
        return "'";
      default: {
        const isHex = body[1] === "x" || body[1] === "X";
        const code = Number.parseInt(isHex ? body.slice(2) : body.slice(1), isHex ? 16 : 10);
        if (!Number.isFinite(code) || code <= 0 || code > 1114111) return whole;
        if (code >= 55296 && code <= 57343) return whole;
        try {
          return String.fromCodePoint(code);
        } catch {
          return whole;
        }
      }
    }
  });
}
function escapeHtml(text) {
  return text.replace(
    /&(?:[a-zA-Z][a-zA-Z0-9]{1,7}|#\d{1,7}|#x[0-9a-fA-F]{1,6});|&/g,
    (m) => m.length > 1 ? m : "&amp;"
  ).replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
var INLINE_SYNTAX = [
  // 行内公式必须**排在最前**（2026-12-10 修）：排在后面的 `_斜体_` 规则会把
  // `$E = mc^2$` 与 `$a_i$` 里的下划线、星号当成强调标记，整段公式被拆进
  // `==高亮==`，Obsidian 于是渲染不出公式，预览里看到的是一串问号。
  // 这里只认「不跨行的 `$…$`」，且不能是 `$$`（那是块级，由整行保护处理）。
  /(?<!\$)\$(?!\$)(?=[^$\n]*[^$\s])(?:[^$\n\\]|\\.)+?\$(?!\$)/g,
  // 行内公式
  /`+[^`\n]*?`+/g,
  // 行内代码
  /!?\[[^\]\n]*\]\([^)\n]*\)/g,
  // 链接与图片
  // 三星号加粗斜体必须**排在粗体前面**：粗体规则 `\*\*[^*]+\*\*` 会先吃掉
  // `***加粗斜体***` 中间的 `**加粗斜体**`，剩下的首尾单星号既够不上斜体
  // （斜体规则排除「前面是星号」），又没被任何规则认领，最后落到逐字分词里
  // 被当成「特殊标记」各自包一个 span——斜体语义就丢了（2026-12-10 修）
  /\*\*\*(?!\*)[^*\n]+?(?<!\*)\*\*\*/g,
  // 粗斜体
  /\*\*[^*\n]+\*\*/g,
  // 粗体
  /__[^_\n]+__/g,
  // 粗体（下划线式）
  /~~[^~\n]+~~/g,
  // 删除线
  /==[^=\n]+==/g,
  // 高亮
  // 斜体必须排除「双星号/双下划线」：`\*\*加粗\*\* 与 \*斜体\*` 混排时，
  // 单星号规则若允许吃进 `*`，会把 `**加粗**` 的开头误当成斜体起点，
  // 结果整段斜体漏判、星号被逐字着色（2026-12-09 修）
  /\*(?![*\s])[^*\n]*?(?<![*\s])\*/g,
  // 斜体
  /_(?!_)\S(?:[^_\n]*?)\S_(?!_)/g
  // 斜体（下划线式）
];
function inlineSyntaxRanges(line) {
  const spans = [];
  for (const re of INLINE_SYNTAX) {
    re.lastIndex = 0;
    let m;
    while ((m = re.exec(line)) !== null) {
      const from = m.index;
      const to = from + m[0].length;
      if (spans.some((s2) => from < s2.to && s2.from < to)) continue;
      spans.push({ from, to });
    }
  }
  spans.sort((a, b) => a.from - b.from);
  return spans;
}
function colorizeToHtml(text, palette, state, base) {
  const parts = [];
  for (const seg of colorizeLine(text, state)) {
    if (seg.key === "bodyText") {
      if (base === "bodyText") parts.push(escapeHtml(seg.text));
      else parts.push(wrapHighlight(escapeHtml(seg.text), palette[base]));
    } else parts.push(wrapHighlight(escapeHtml(seg.text), palette[seg.key]));
  }
  return parts;
}
function wrapColoredTitle(text, palette) {
  const all = colorizeLine(text, newColorState());
  if (!all.some((seg) => seg.key !== "bodyText")) {
    return wrapHighlight(escapeHtml(text), palette.chapterTitle);
  }
  return colorizeWithSyntax(text, palette, newColorState(), "chapterTitle");
}
function wrapColored(text, palette, state) {
  return colorizeWithSyntax(text, palette, state, "bodyText");
}
var INLINE_HTML_TAG_RE = /<\/?[A-Za-z][^>\n]*>/g;
function inlineHtmlRanges(text) {
  const out = [];
  const re = new RegExp(INLINE_HTML_TAG_RE.source, "g");
  let m;
  while ((m = re.exec(text)) !== null) {
    out.push({ from: m.index, to: m.index + m[0].length });
  }
  return out;
}
function colorizeWithSyntax(text, palette, state, base) {
  const htmlRanges = inlineHtmlRanges(text);
  const syntaxRanges = inlineSyntaxRanges(text);
  const ranges = [];
  for (const h of htmlRanges) ranges.push({ ...h, raw: true });
  for (const s of syntaxRanges) {
    if (!htmlRanges.some((h) => s.from < h.to && h.from < s.to)) ranges.push({ ...s, raw: false });
  }
  ranges.sort((a, b) => a.from - b.from);
  const parts = [];
  let cursor = 0;
  for (const r of ranges) {
    if (r.from < cursor) continue;
    parts.push(...colorizeToHtml(text.slice(cursor, r.from), palette, state, base));
    parts.push(r.raw ? text.slice(r.from, r.to) : escapeHtml(text.slice(r.from, r.to)));
    cursor = r.to;
  }
  parts.push(...colorizeToHtml(text.slice(cursor), palette, state, base));
  return parts.join("");
}

// src/palette/paletteStore.ts
var DEFAULT_PALETTE_STATE = {
  light: { ...DEFAULT_PALETTE.light },
  dark: { ...DEFAULT_PALETTE.dark },
  switches: {},
  selectedId: { light: "builtin-light", dark: "builtin-dark" },
  presets: [],
  crossLine: true,
  headingStyle: "digit",
  headingLevel: { enabled: true }
};
function pickPaletteState(raw) {
  const o = raw ?? {};
  const sel = o.selectedId ?? {};
  const pickId = (v) => typeof v === "string" && v.trim() ? v.trim() : null;
  return {
    light: pickPalette(o.light, "light"),
    dark: pickPalette(o.dark, "dark"),
    switches: pickSwitches(o.switches),
    selectedId: {
      light: pickId(sel.light) ?? DEFAULT_PALETTE_STATE.selectedId.light,
      dark: pickId(sel.dark) ?? DEFAULT_PALETTE_STATE.selectedId.dark
    },
    presets: pickPresets(o.presets),
    crossLine: o.crossLine !== false,
    headingStyle: pickHeadingStyle(o.headingStyle),
    headingLevel: pickHeadingLevel(o.headingLevel)
  };
}
function pickHeadingLevel(raw) {
  const o = raw ?? {};
  return { enabled: o.enabled !== false };
}
function pickHeadingStyle(raw) {
  return raw === "chinese" || raw === "digit" || raw === "plain" ? raw : "digit";
}
function toPaletteDiskShape(state) {
  return {
    light: { ...state.light },
    dark: { ...state.dark },
    switches: { ...state.switches },
    selectedId: { ...state.selectedId },
    presets: state.presets.map((p) => ({ ...p, palette: { ...p.palette } })),
    crossLine: state.crossLine !== false,
    headingStyle: state.headingStyle ?? "digit",
    headingLevel: { enabled: state.headingLevel?.enabled !== false }
  };
}
var PaletteStore = class {
  // 参数属性在 `erasableSyntaxOnly` 下不允许（tsconfig 开了），显式声明字段
  plugin;
  constructor(plugin) {
    this.plugin = plugin;
  }
  async read() {
    const raw = await this.plugin.loadData();
    return pickPaletteState(raw?.readerPalette);
  }
  /** 只更新 readerPalette 这一块，其余键原样保留 */
  async write(state) {
    const raw = await this.plugin.loadData() ?? {};
    raw.readerPalette = toPaletteDiskShape(state);
    await this.plugin.saveData(raw);
  }
};

// src/debug/diag.ts
var LOG_PATH = "plugins/color-format/diag.log";
function currentHostApp() {
  try {
    if (typeof window !== "undefined") {
      const hostApp = window.app;
      if (hostApp) return hostApp;
    }
  } catch {
  }
  return null;
}
function diagLogPath(app = currentHostApp()) {
  try {
    const pluginDir = app?.plugins?.plugins?.["color-format"]?.manifest?.dir;
    if (typeof pluginDir === "string" && pluginDir.trim()) return `${pluginDir.replace(/\\/g, "/").replace(/\/+$/, "")}/diag.log`;
    const configDir = app?.vault?.configDir;
    if (typeof configDir === "string" && configDir.trim()) return `${configDir.replace(/\\/g, "/").replace(/\/+$/, "")}/plugins/color-format/diag.log`;
  } catch {
  }
  return LOG_PATH;
}
function pad(n, width = 2) {
  return String(n).padStart(width, "0");
}
function stamp() {
  const d = /* @__PURE__ */ new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
}
function fmt(v) {
  let s;
  if (typeof v === "string") s = v;
  else if (v instanceof Error) s = `${v.name}: ${v.message}`;
  else {
    try {
      s = JSON.stringify(v) ?? String(v);
    } catch {
      s = String(v);
    }
  }
  s = s.replace(/\s+/g, " ");
  return s.length > 160 ? `${s.slice(0, 160)}\u2026` : s;
}
function diag(tag, detail = {}) {
  const parts = Object.entries(detail).map(([k, v]) => `${k}=${fmt(v)}`);
  const line = `[${stamp()}] ${tag}${parts.length > 0 ? ` | ${parts.join(" ")}` : ""}
`;
  const app = currentHostApp();
  try {
    const adapter = app?.vault?.adapter;
    const path = diagLogPath(app);
    if (typeof adapter?.append === "function") {
      void adapter.append(path, line).catch(() => {
      });
      return;
    }
    if (typeof adapter?.write === "function") {
      void (async () => {
        let prev = "";
        try {
          if (typeof adapter.read === "function") prev = String(await adapter.read(path) ?? "");
        } catch {
        }
        await adapter.write(path, prev + line);
      })().catch(() => {
      });
    }
  } catch {
  }
}
function errText(e) {
  if (e instanceof Error) return `${e.name}: ${e.message}`;
  return String(e);
}

// src/palette/highlightRender.ts
var CMState = __toESM(require("@codemirror/state"));
var CMView = __toESM(require("@codemirror/view"));
var CLASS_OF_EMOJI = new Map(
  MD_HIGHLIGHT_COLORS.map((hc) => [hc.emoji, hc.id])
);
var HIGHLIGHT_LINE_RE = /==[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
function scanHighlights(line) {
  const hits = [];
  const chars = Array.from(line);
  const codeUnits = chars.map((c) => c.length);
  const prefix = [0];
  for (const len of codeUnits) prefix.push((prefix[prefix.length - 1] ?? 0) + len);
  let i = 0;
  while (i < chars.length) {
    const ch = chars[i] ?? "";
    if (ch !== "=" || chars[i + 1] !== "=") {
      i += 1;
      continue;
    }
    const colorId = CLASS_OF_EMOJI.get(chars[i + 2] ?? "");
    if (!colorId) {
      i += 2;
      continue;
    }
    let j = i + 3;
    let closeAt = -1;
    while (j < chars.length) {
      if (chars[j] === "=" && chars[j + 1] === "=") {
        closeAt = j;
        break;
      }
      j += 1;
    }
    if (closeAt < 0) {
      break;
    }
    hits.push({
      openStart: prefix[i] ?? 0,
      bodyStart: prefix[i + 3] ?? 0,
      closeStart: prefix[closeAt] ?? 0,
      colorId,
      body: chars.slice(i + 3, closeAt).join("")
    });
    i = closeAt + 2;
  }
  return hits;
}
function paintTextNode(node) {
  const text = node.nodeValue ?? "";
  if (!HIGHLIGHT_LINE_RE.test(text)) return;
  const hits = scanHighlights(text);
  if (hits.length === 0) return;
  const doc = node.ownerDocument;
  const frag = doc.createDocumentFragment();
  let cursor = 0;
  for (const hit of hits) {
    if (hit.openStart > cursor) frag.append(text.slice(cursor, hit.openStart));
    const span = doc.createElement("span");
    span.className = `cf-hl cf-hl-${hit.colorId}`;
    span.textContent = hit.body;
    frag.append(span);
    cursor = hit.closeStart + 2;
  }
  if (cursor < text.length) frag.append(text.slice(cursor));
  node.replaceWith(frag);
}
var SKIP_PARENT = /* @__PURE__ */ new Set([
  "CODE",
  "PRE",
  "SCRIPT",
  "STYLE",
  "A",
  "IMG",
  "MJX-CONTAINER",
  "MATH",
  "TEXTAREA",
  "INPUT"
]);
function highlightPostProcessor(el) {
  const walker = el.ownerDocument.createTreeWalker(
    el,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  const targets = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const parent = n.parentElement;
    if (!parent || SKIP_PARENT.has(parent.tagName)) continue;
    if (parent.closest(".cf-skip-hl")) continue;
    if (!HIGHLIGHT_LINE_RE.test(n.nodeValue ?? "")) continue;
    targets.push(n);
  }
  for (const t of targets) paintTextNode(t);
}
function lineDecorations(pos, hits) {
  const decos = [];
  for (const hit of hits) {
    decos.push(
      CMView.Decoration.line({ class: `cf-hl cf-hl-${hit.colorId}` }).range(pos)
    );
    decos.push(
      CMView.Decoration.mark({ class: "cf-hl-mark" }).range(
        pos + hit.openStart,
        pos + hit.bodyStart
      )
    );
    decos.push(
      CMView.Decoration.mark({ class: "cf-hl-mark" }).range(pos + hit.closeStart, pos + hit.closeStart + 2)
    );
  }
  return decos;
}
function buildSourceDecorations(view) {
  const builder = new CMState.RangeSetBuilder();
  const decos = [];
  for (const { from, to } of view.visibleRanges) {
    let pos = from;
    while (pos <= to) {
      const line = view.state.doc.lineAt(pos);
      if (HIGHLIGHT_LINE_RE.test(line.text)) {
        const hits = scanHighlights(line.text);
        decos.push(...lineDecorations(line.from, hits));
      }
      pos = line.to + 1;
    }
  }
  decos.sort((a, b) => a.from - b.from || a.value.startSide - b.value.startSide);
  for (const d of decos) builder.add(d.from, d.to, d.value);
  return builder.finish();
}
var highlightEditorExtension = CMView.ViewPlugin.fromClass(
  class {
    decorations;
    constructor(view) {
      this.decorations = buildSourceDecorations(view);
    }
    update(update) {
      if (update.docChanged || update.viewportChanged) {
        this.decorations = buildSourceDecorations(update.view);
      }
    }
  },
  {
    decorations: (v) => v.decorations
  }
);

// src/palette/scrollSync.ts
function scrollableRange(port) {
  return Math.max(0, port.scrollHeight - port.clientHeight);
}
function mapScrollTop(top, source, target) {
  const sourceRange = scrollableRange(source);
  const targetRange = scrollableRange(target);
  if (sourceRange <= 0 || targetRange <= 0) return 0;
  if (top <= 0) return 0;
  if (Math.abs(top - sourceRange) < 2) return targetRange;
  return Math.round(top / sourceRange * targetRange);
}
function registerScrollSync(editor, preview) {
  let expectedEditor = null;
  let expectedPreview = null;
  let frame = null;
  let pending = null;
  const consume = (value, expected) => {
    if (expected === null) return false;
    return Math.abs(value - expected) <= 1;
  };
  const flush = () => {
    frame = null;
    const source = pending;
    pending = null;
    if (source === "editor") {
      const target = mapScrollTop(editor.scrollTop, editor, preview);
      if (Math.abs(target - preview.scrollTop) > 1) {
        expectedPreview = target;
        preview.scrollTop = target;
      }
    } else if (source === "preview") {
      const target = mapScrollTop(preview.scrollTop, preview, editor);
      if (Math.abs(target - editor.scrollTop) > 1) {
        expectedEditor = target;
        editor.scrollTop = target;
      }
    }
  };
  const schedule = (which) => {
    pending = which;
    if (frame !== null) return;
    frame = typeof window.requestAnimationFrame === "function" ? window.requestAnimationFrame(flush) : window.setTimeout(flush, 16);
  };
  const onEditor = () => {
    if (consume(editor.scrollTop, expectedEditor)) {
      expectedEditor = null;
      return;
    }
    expectedEditor = null;
    schedule("editor");
  };
  const onPreview = () => {
    if (consume(preview.scrollTop, expectedPreview)) {
      expectedPreview = null;
      return;
    }
    expectedPreview = null;
    schedule("preview");
  };
  editor.addEventListener("scroll", onEditor, { passive: true });
  preview.addEventListener("scroll", onPreview, { passive: true });
  return {
    destroy() {
      editor.removeEventListener("scroll", onEditor);
      preview.removeEventListener("scroll", onPreview);
      if (frame !== null) {
        if (typeof window.cancelAnimationFrame === "function") window.cancelAnimationFrame(frame);
        else window.clearTimeout(frame);
        frame = null;
      }
      pending = null;
    }
  };
}

// src/palette/previewView.ts
var obsidian = __toESM(require("obsidian"));
var VIEW_TYPE_PREVIEW = "color-format-preview";
var HEADING_NUMBERING = [
  { value: "chinese", label: "\u6C49\u5B57", title: "\u7B2C\u4E00\u7AE0 \u6807\u9898 / \u7B2C\u4E00\u8282 \u6807\u9898" },
  { value: "digit", label: "\u6570\u5B57", title: "\u7B2C1\u7AE0 \u6807\u9898 / \u7B2C1\u8282 \u6807\u9898" },
  { value: "plain", label: "\u7EAF\u6570\u5B57", title: "1 \u6807\u9898 / 1.1 \u6807\u9898" }
  // 2026-12-09 第 5 项：删除「序号」——它的 `1.1 / 1.1.1` 与「纯数字」的
  // `1 / 1.1` 功能重复（都是阿拉伯数字点分编号，只是多带了一层），
  // 三个选项已经够用，多一个只会让人犹豫。
];
var RENDER_DEBOUNCE_MS = 120;
function setTopTooltip(el, text) {
  if (!el) return;
  if (typeof obsidian.setTooltip === "function") {
    obsidian.setTooltip(el, text, { placement: "top" });
  }
}
function evaluateHeadingLevelOp(src, op) {
  if (op.kind === "shift") {
    const out2 = shiftHeadingLevels(src, op.delta);
    if (out2.blocked) {
      return { ok: false, notice: "\u6709\u6807\u9898\u5DF2\u5230 h1 \u6216 h6\uFF0C\u8FD9\u6B21\u8C03\u6574\u4F1A\u8D8A\u754C\uFF0C\u5DF2\u53D6\u6D88\uFF08\u4E0D\u505A\u534A\u622A\u6539\u52A8\uFF09" };
    }
    if (!out2.changed) return { ok: false, notice: "\u6CA1\u6709\u53EF\u8C03\u6574\u7684\u6807\u9898" };
    return {
      ok: true,
      next: out2.markdown,
      message: `\u5DF2\u8C03\u6574 ${out2.count} \u6761\u6807\u9898\uFF0CCtrl+Z \u53EF\u64A4\u9500`
    };
  }
  const out = resetHeadingLevels(src);
  if (out.blocked) {
    return { ok: false, notice: "\u91CD\u7F6E\u540E\u4F1A\u8D85\u51FA h6\uFF0C\u5DF2\u53D6\u6D88\uFF08\u4E0D\u505A\u534A\u622A\u6539\u52A8\uFF09" };
  }
  if (out.from === null) return { ok: false, notice: "\u6B63\u6587\u91CC\u8FD8\u6CA1\u6709\u6807\u9898\uFF0C\u65E0\u4ECE\u91CD\u7F6E" };
  if (!out.changed) {
    return { ok: false, notice: "\u6807\u9898\u7B49\u7EA7\u672C\u6765\u5C31\u4ECE h1 \u5F00\u59CB\uFF0C\u672A\u6539\u52A8" };
  }
  return {
    ok: true,
    next: out.markdown,
    message: out.from === 1 ? `\u6807\u9898\u8DF3\u7EA7\u5DF2\u6392\u987A\uFF08\u5171 ${out.count} \u6761\uFF09\uFF0CCtrl+Z \u53EF\u64A4\u9500` : `\u6807\u9898\u5DF2\u4ECE h1 \u91CD\u65B0\u8D77\u7EA7\uFF08\u539F\u4E3A h${out.from}\uFF0C\u5171 ${out.count} \u6761\uFF09\uFF0CCtrl+Z \u53EF\u64A4\u9500`
  };
}
function mapSelectionOffsets(before, markdown, selections, editor) {
  const mappedOffsets = [];
  if (before && selections.length > 0 && typeof editor.getCursor === "function" && typeof editor.posToOffset === "function" && typeof editor.offsetToPos === "function") {
    let prefix = 0;
    const maxPrefix = Math.min(before.length, markdown.length);
    while (prefix < maxPrefix && before[prefix] === markdown[prefix]) prefix += 1;
    let suffix = 0;
    const maxSuffix = Math.min(before.length - prefix, markdown.length - prefix);
    while (suffix < maxSuffix && before[before.length - 1 - suffix] === markdown[markdown.length - 1 - suffix]) suffix += 1;
    const mapOffset = (offset) => {
      const oldLen = before.length;
      const newLen = markdown.length;
      if (offset <= prefix) return offset;
      if (offset >= oldLen - suffix) return newLen - (oldLen - offset);
      const oldMid = oldLen - suffix - prefix;
      const newMid = newLen - suffix - prefix;
      if (oldMid <= 0) return prefix;
      const mapped = prefix + Math.round((offset - prefix) / oldMid * newMid);
      return Math.max(prefix, Math.min(newLen - suffix, mapped));
    };
    for (const sel of selections) {
      mappedOffsets.push({
        anchor: mapOffset(editor.posToOffset(sel.anchor)),
        head: mapOffset(editor.posToOffset(sel.head))
      });
    }
  }
  return mappedOffsets;
}
function writeThroughEditor(app, view, file, markdown) {
  const { editor } = view;
  const before = typeof editor.getValue === "function" ? editor.getValue() : "";
  const selections = typeof editor.listSelections === "function" ? editor.listSelections() : [];
  const mappedOffsets = mapSelectionOffsets(before, markdown, selections, editor);
  const last = editor.lastLine();
  const cursor = editor.getCursor();
  editor.transaction({
    changes: [
      {
        from: { line: 0, ch: 0 },
        to: { line: last, ch: editor.getLine(last).length },
        text: markdown
      }
    ]
  });
  if (mappedOffsets.length > 0 && typeof editor.setSelections === "function") {
    editor.setSelections(mappedOffsets.map((r) => ({
      anchor: editor.offsetToPos(r.anchor),
      head: editor.offsetToPos(r.head)
    })));
    return { applied: true, markdown };
  }
  const line = Math.min(cursor.line, editor.lastLine());
  editor.setCursor({ line, ch: Math.min(cursor.ch, editor.getLine(line).length) });
  return { applied: true, markdown };
}
async function writeThroughVault(app, file, markdown, recompute) {
  let outcome = null;
  await app.vault.process(file, (data) => {
    if (typeof recompute === "function") {
      const recalculated = recompute(data);
      outcome = recalculated;
      if (recalculated && recalculated.applied === false) return data;
      if (recalculated && typeof recalculated.markdown === "string") return recalculated.markdown;
      return data;
    }
    return markdown;
  });
  if (outcome) return outcome;
  return { applied: true, markdown };
}
var PreviewView = class extends obsidian.ItemView {
  plugin;
  /** 当前预览的源文件；由入口（ribbon / 文件切换 / 命令）写入 */
  file = null;
  /**
   * 设置层是否展开。**默认收起**（2026-12-10 改）。
   *
   * 为什么默认收起：右栏的用途是「看配色效果」，设置层一展开就盖住大半个手机框，
   * 用户每次打开右栏都先看到一堆开关、而不是预览。现在只在点顶栏设置按钮时展开，
   * 点预览区（Light Dismiss）收起。
   *
   * 注意：这是**面板自身的瞬时状态**，不写进 data.json——
   * 记住「上次开着」会让下次打开又盖住预览，与本次要求相反。
   */
  settingsOpen = false;
  theme = "light";
  /** 预览的滚动容器（手机框里的 .cf-converter-preview），不与设置层共用滚动条 */
  previewEl = null;
  /** 被锁了最小宽度的侧栏；关闭视图时解绑 */
  lockedPane = null;
  /** 悬浮设置层（.cf-settings-overlay），开合靠 .is-visible */
  settingsEl = null;
  settingsBtn = null;
  /** 「以图片导出」按钮：功能未接入，当前隐藏，保留 DOM 供后续启用 */
  exportBtn = null;
  /** 顶栏第一行的文档名（次要色，未选文档时是灰提示） */
  docTitleEl = null;
  /** 手机导航栏中间的标题 */
  navTitleEl = null;
  renderSeq = 0;
  renderTimer = null;
  /** 最近一次渲染过的源文件；文章切换的判定基准 */
  lastSourceFile = null;
  /** 最近一次读到的原始正文（未上色）：只读徽标与按钮灰化的判定基准 */
  lastSourceText = null;
  /** 标题等级小节的 DOM（重画面板时更新，不重建） */
  levelBadge = null;
  levelToggle = null;
  levelBtnPromote = null;
  levelBtnUp = null;
  levelBtnDown = null;
  /** P2-10：标题等级写回进行中。快速连点时只放行第一次，避免两次读改写互相覆盖。 */
  levelBusy = false;
  /** 与编辑器的滚动同步；换文件时重建 */
  scrollSync = null;
  scrollSyncPath = null;
  /** 当前绑定的预览滚动元素：容器被重建过就说明旧绑定失效，必须重挂 */
  scrollSyncEl = null;
  onEditorChange;
  /** 状态栏时钟：只在 60s 上跨分钟的那一下改一次文本，不整块重画 */
  clockTimer = null;
  clockEl = null;
  constructor(leaf, plugin) {
    super(leaf);
    this.plugin = plugin;
    this.onEditorChange = () => {
      const focused = this.app.workspace.getActiveViewOfType(obsidian.MarkdownView);
      const path = focused ? focused.file?.path ?? "" : this.app.workspace.getActiveFile()?.path ?? "";
      if (!path || path !== this.file?.path) return;
      this.scheduleRender();
    };
  }
  getViewType() {
    return VIEW_TYPE_PREVIEW;
  }
  getDisplayText() {
    return "\u6587\u6863\u9884\u89C8";
  }
  getIcon() {
    return "wand-sparkles";
  }
  async onOpen() {
    const root = this.contentEl;
    root.empty();
    root.addClass("cf-preview-view");
    root.addClass("cf-converter-container");
    this.theme = activeDocument.body.classList.contains("theme-dark") ? "dark" : "light";
    this.settingsOpen = false;
    this.renderHeader(root);
    this.settingsEl = this.buildSettingsOverlay(root);
    const frame = this.mountPhoneFrame(root);
    this.lockPaneMinWidth(root);
    this.previewEl = frame.content;
    this.registerEvent(
      this.app.workspace.on("active-leaf-change", (leaf) => this.onActiveLeafChange(leaf))
    );
    this.registerEvent(this.app.workspace.on("editor-change", this.onEditorChange));
    this.renderSettings();
    const initial = this.app.workspace.getActiveFile();
    if (initial && initial.extension === "md") this.file = initial;
    this.setDocTitle(this.file?.basename ?? "\u672A\u9009\u62E9\u6587\u6863");
    this.syncSettingsVisibility();
    await this.renderPreview();
    this.watchResize(root);
    this.stopClock();
    this.clockTimer = window.setInterval(() => this.tickClock(), 3e4);
    this.clockTimer.unref?.();
  }
  /**
   * 窗口尺寸变了就重算顶栏高度。
   *
   * 不能直接 `window.addEventListener`：测试环境里 window 就是 globalThis，
   * 没有事件接口。真身桌面端一定有 addEventListener，拿不到就当作没有这个能力。
   */
  watchResize(root) {
    const target = window;
    if (typeof target.addEventListener !== "function") return;
    const onResize = () => this.syncHeaderHeight(root);
    target.addEventListener("resize", onResize);
    this.register(() => target.removeEventListener?.("resize", onResize));
  }
  async onClose() {
    if (this.renderTimer !== null) window.clearTimeout(this.renderTimer);
    this.renderTimer = null;
    this.stopClock();
    this.scrollSync?.destroy();
    this.scrollSync = null;
    this.scrollSyncPath = null;
    this.unlockPaneMinWidth();
  }
  stopClock() {
    if (this.clockTimer !== null) window.clearInterval(this.clockTimer);
    this.clockTimer = null;
  }
  /** 分钟变了才改文本：手机状态栏的时间不需要秒级精度 */
  tickClock() {
    if (!this.clockEl) return;
    const now = clockText();
    if (this.clockEl.textContent === now) return;
    this.clockEl.setText(now);
  }
  /** 入口统一走这里：设源文件 → 重渲染 */
  async setFile(file) {
    this.file = file;
    this.setDocTitle(file.basename);
    await this.renderPreview();
  }
  // ---------------- 文章切换（参考项目 registerActiveFileChange） ----------------
  /**
   * 从事件里的 leaf 取 Markdown 视图。
   *
   * 不用 `getActiveViewOfType(MarkdownView)`：右栏获得焦点后它返回 null，
   * 预览就会退化成「保持上一篇不动」——这正是「切了文章预览不更新」的成因。
   */
  markdownViewOf(leaf) {
    const view = leaf?.view;
    if (!view) return null;
    if (view instanceof obsidian.MarkdownView) return view;
    const candidate = view;
    return typeof candidate.getViewType === "function" && candidate.getViewType() === "markdown" && candidate.file ? candidate : null;
  }
  onActiveLeafChange(leaf) {
    if (leaf && leaf.view === this) return;
    const view = this.markdownViewOf(leaf);
    const file = view?.file ?? this.app.workspace.getActiveFile();
    if (!file || file.extension !== "md") return;
    if (this.file?.path !== file.path) {
      this.file = file;
      this.setDocTitle(file.basename);
    }
    void this.renderPreview();
    this.syncScroll();
  }
  /**
   * 把预览的滚动绑到「当前这篇」的编辑器上。
   *
   * 参考项目在每次 active-leaf-change 时重建绑定；这里多记一个 `scrollSyncPath`，
   * 同一篇笔记反复触发事件时不重复挂监听（重复挂会让一次滚动同步两遍，看起来像抖动）。
   */
  syncScroll() {
    const path = this.file?.path ?? "";
    const preview = this.previewEl;
    if (this.scrollSyncPath === path && this.scrollSync && this.scrollSyncEl === preview) return;
    this.scrollSync?.destroy();
    this.scrollSync = null;
    this.scrollSyncPath = null;
    this.scrollSyncEl = null;
    if (!path || !preview) return;
    const view = this.findMarkdownView(path);
    const scroller = view?.contentEl.querySelector(".cm-scroller");
    if (!scroller) return;
    this.scrollSync = registerScrollSync(scroller, preview);
    this.scrollSyncPath = path;
    this.scrollSyncEl = preview;
  }
  /** MathJax 只加载一次；失败也不阻塞正文渲染（公式退化成问号而已） */
  mathJaxReady = null;
  ensureMathJax() {
    if (!this.mathJaxReady) {
      this.mathJaxReady = (0, obsidian.loadMathJax)().catch((err) => {
        console.warn("[color-format] MathJax \u52A0\u8F7D\u5931\u8D25\uFF0C\u516C\u5F0F\u5C06\u65E0\u6CD5\u6392\u7248", err);
        this.mathJaxReady = null;
      });
    }
    return this.mathJaxReady;
  }
  /**
   * 按编辑器当前位置把预览推到同一比例处（单向、主动推一次）。
   *
   * 与 `registerScrollSync` 的分工：那个管「用户滚动时互相跟随」，
   * 这个管「内容刚换过、高度变了之后两边别错位」。
   * 找不到编辑器（这篇没开着）就什么都不做。
   */
  alignPreviewToEditor() {
    const preview = this.previewEl;
    const path = this.file?.path ?? "";
    if (!preview || !path) return;
    const view = this.findMarkdownView(path);
    const scroller = view?.contentEl.querySelector(".cm-scroller");
    if (!scroller) return;
    const target = mapScrollTop(scroller.scrollTop, scroller, preview);
    if (Math.abs(target - preview.scrollTop) > 1) preview.scrollTop = target;
  }
  renderHeader(root) {
    const bar = root.createDiv({ cls: "cf-preview-header" });
    const top = bar.createDiv({ cls: "cf-preview-header-top" });
    const title = top.createDiv({ cls: "cf-toolbar-title" });
    const pluginLine = title.createDiv({ cls: "cf-toolbar-plugin-line" });
    pluginLine.createSpan({ cls: "cf-toolbar-plugin-name", text: "\u6DF1\u5EA6\u7F8E\u5316\u5C0F\u52A9\u624B" });
    this.docTitleEl = title.createDiv({ cls: "cf-toolbar-doc-name", text: "\u672A\u9009\u62E9\u6587\u6863" });
    const bottom = bar.createDiv({ cls: "cf-preview-header-bottom" });
    const segment = bottom.createDiv({ cls: "cf-preview-mode-segment" });
    const modeBtn = segment.createEl("button", {
      cls: "cf-mode-btn active",
      attr: { type: "button", "aria-label": "\u9605\u8BFB\u914D\u8272\u9884\u89C8" }
    });
    (0, obsidian.setIcon)(modeBtn, "align-left");
    const actions = bottom.createDiv({ cls: "cf-toolbar-actions" });
    const iconBtn = (icon, label, onClick) => {
      const btn = actions.createDiv({ cls: "cf-icon-btn", attr: { "aria-label": label } });
      (0, obsidian.setIcon)(btn, icon);
      btn.addEventListener("click", onClick);
      return btn;
    };
    this.settingsBtn = iconBtn("sliders-horizontal", "\u516C\u4F17\u53F7\u6392\u7248\u6837\u5F0F\u8BBE\u7F6E", () => {
      this.settingsOpen = !this.settingsOpen;
      this.syncSettingsVisibility();
    });
    iconBtn("copy", "\u4FDD\u5B58", () => void this.save());
    this.exportBtn = iconBtn("send", "\u4EE5\u56FE\u7247\u5BFC\u51FA", () => {
    });
    this.exportBtn.addClass("is-hidden");
  }
  /**
   * 悬浮设置层：照 apple-settings-overlay。
   *
   * 它不从下往上顶出一块面板，而是从顶栏底下「滑下来」盖住预览上半截
   * （毛玻璃 + 底部圆角 + 上移 20px 的淡入），预览本身不重排。
   */
  /**
   * 给右栏下最小宽度闸门（照参考项目的 pane-min-width）。
   *
   * 为什么必须下在侧栏而不是视图里：用户拖的是侧栏，只有把 min-width 盖在
   * 侧栏上，拖动才会被顶住；下在 view-content 上会被 Obsidian 写入的行内
   * width 盖掉，表现为「拖窄了内容被裁切」而不是「拖不动」。
   *
   * 400 这个数是量出来的：396px 时机身刚好放得下，380px 起出现横向滚动。
   * 窄窗口兜底见 styles.css 里 `calc(100vw - 360px)`，避免侧栏把正文挤没。
   */
  lockPaneMinWidth(root) {
    const pane = root.closest(".workspace-split.mod-sidedock");
    if (!pane) return;
    pane.classList.add("cf-pane-min-width");
    this.lockedPane = pane;
  }
  unlockPaneMinWidth() {
    if (!this.lockedPane) return;
    this.lockedPane.classList.remove("cf-pane-min-width");
    this.lockedPane = null;
  }
  buildSettingsOverlay(root) {
    const overlay = root.createDiv({ cls: "cf-settings-overlay" });
    const area = overlay.createDiv({ cls: "cf-settings-area" });
    area.createDiv({ cls: "cf-settings-article-wrapper" });
    this.syncHeaderHeight(root);
    return overlay;
  }
  /** 把顶栏真实高度写进 --cf-header-height（参考项目 --apple-header-height 同款做法） */
  syncHeaderHeight(root = this.contentEl) {
    const headerEl = root.querySelector(".cf-preview-header");
    if (!headerEl) return;
    const h = headerEl.offsetHeight || 0;
    if (h > 0) root.style.setProperty("--cf-header-height", `${h}px`);
  }
  syncSettingsVisibility() {
    this.settingsEl?.toggleClass("is-visible", this.settingsOpen);
    this.settingsBtn?.toggleClass("active", this.settingsOpen);
  }
  /**
   * 手机框：照 phone-frame.js + styles.css 的 .apple-phone-frame 那一套。
   *
   * 为什么要有：右栏里的底色、正文色、引号/标点色，最终都是在微信里被人看到的。
   * 铺满整栏的预览看不出「一行到底能放多少字」，也看不出手机端的留白，
   * 配色对不对会判断错——这正是参考项目坚持留手机壳的原因。
   */
  mountPhoneFrame(root) {
    const usePhone = !obsidian.Platform.isMobile;
    const wrapper = root.createDiv({
      cls: `cf-preview-wrapper ${usePhone ? "mode-phone" : "mode-classic"}`
    });
    wrapper.addEventListener("click", () => {
      if (!this.settingsOpen) return;
      this.settingsOpen = false;
      this.syncSettingsVisibility();
    });
    if (!usePhone) {
      return { content: wrapper.createDiv({ cls: "cf-converter-preview cf-preview-surface markdown-rendered" }) };
    }
    const frame = wrapper.createDiv({ cls: "cf-phone-frame" });
    const status = frame.createDiv({ cls: "cf-phone-status-bar" });
    this.clockEl = status.createSpan({ cls: "cf-status-time", text: clockText() });
    status.createDiv({ cls: "cf-status-island" });
    const icons = status.createDiv({ cls: "cf-status-icons" });
    const signal = icons.createDiv({ cls: "cf-status-signal" });
    for (let i = 0; i < 4; i += 1) signal.createSpan({});
    (0, obsidian.setIcon)(icons.createDiv({ cls: "cf-status-wifi" }), "wifi");
    icons.createDiv({ cls: "cf-status-battery" }).createDiv({ cls: "cf-status-battery-level" });
    const nav = frame.createDiv({ cls: "cf-phone-header" });
    this.navTitleEl = nav.createDiv({ cls: "title", text: "\u672A\u9009\u62E9\u6587\u6863" });
    const capsule = nav.createDiv({ cls: "cf-phone-capsule" });
    capsule.createSpan({ cls: "dots", text: "\xB7\xB7\xB7" });
    capsule.createDiv({ cls: "divider" });
    capsule.createDiv({ cls: "circle" });
    const content = frame.createDiv({ cls: "cf-converter-preview cf-preview-surface markdown-rendered" });
    frame.createDiv({ cls: "cf-home-indicator" });
    return { content };
  }
  /** 文档名同时进顶栏第一行和手机导航栏 */
  setDocTitle(name) {
    if (this.docTitleEl) {
      this.docTitleEl.setText(name);
      this.docTitleEl.toggleClass("is-empty", name === "\u672A\u9009\u62E9\u6587\u6863");
    }
    if (this.navTitleEl) this.navTitleEl.setText(name);
    this.syncHeaderHeight();
  }
  // ---------------- 预览 ----------------
  /**
   * 生成「回写后的 Markdown」。
   *
   * 源文本优先取**当前编辑器缓冲区**而不是磁盘：用户可能还没保存，
   * 预览却去读旧文件，看到的就会是上一次的内容。
   */
  async buildMarkdown() {
    const file = this.file ?? this.app.workspace.getActiveFile();
    if (!file || file.extension !== "md") return null;
    this.file = file;
    this.setDocTitle(file.basename);
    const source = await this.readSource(file);
    if (this.file?.path !== file.path) return null;
    this.lastSourceText = source;
    this.refreshLevelUi();
    const state = this.plugin.paletteState;
    const palette = resolveEffectivePalette(state[this.theme], state.switches);
    const out = applyPaletteToMarkdown(source, palette, {
      // 2026-12-09：此前这里没传 headingStyle，所以分节标题的 4 个按钮
      // 只改了状态和按钮高亮，预览里的标题纹丝不动——用户报的就是这条。
      headingStyle: state.headingStyle ?? "digit"
    });
    return out.changed ? out.markdown : null;
  }
  /**
   * 取源文本：这篇正开着就用编辑器缓冲区（用户可能还没存盘），否则读磁盘。
   *
   * 不用 `getActiveViewOfType(MarkdownView)`：它只认「当前焦点」那一篇，
   * 而右栏获得焦点后返回 null，预览就会退化成读旧文件。
   */
  async readSource(file) {
    const view = this.findEditorView(file);
    if (view) return view.editor.getValue();
    try {
      return await this.app.vault.read(file);
    } catch {
      return "";
    }
  }
  /** 找到开着这篇笔记的 Markdown 视图（没开着返回 null） */
  findMarkdownView(path) {
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      const view = this.markdownViewOf(leaf);
      if (view?.file?.path === path) return view;
    }
    return null;
  }
  findEditorView(file) {
    const view = this.findMarkdownView(file.path);
    return view?.editor ? { editor: view.editor } : null;
  }
  scheduleRender() {
    if (this.renderTimer !== null) window.clearTimeout(this.renderTimer);
    this.renderTimer = window.setTimeout(() => {
      this.renderTimer = null;
      void this.renderPreview();
    }, RENDER_DEBOUNCE_MS);
  }
  async renderPreview() {
    const el = this.previewEl;
    if (!el) return;
    const seq = ++this.renderSeq;
    const markdown = await this.buildMarkdown();
    if (seq !== this.renderSeq || !this.previewEl) return;
    const target = this.previewEl;
    target.empty();
    if (markdown === null) {
      target.createDiv({
        cls: "cf-preview-empty",
        text: "\u5F53\u524D\u6CA1\u6709\u53EF\u9884\u89C8\u7684\u7B14\u8BB0\u3002\u5148\u6253\u5F00\u4E00\u7BC7 Markdown \u7B14\u8BB0\uFF0C\u6216\u5728\u6B63\u6587\u53F3\u952E\u9009\u300C\u4E00\u952E\u7F8E\u5316\u300D\u3002"
      });
      return;
    }
    await this.ensureMathJax();
    await obsidian.MarkdownRenderer.render(this.app, markdown, target, this.file?.path ?? "", this);
    this.lastSourceFile = this.file;
    this.syncScroll();
    this.alignPreviewToEditor();
  }
  // ---------------- 设置面板 ----------------
  renderSettings() {
    const el = this.settingsEl;
    if (!el) return;
    el.empty();
    this.section(el, "\u914D\u8272\u65B9\u6848", (box) => {
      const grid = box.createDiv({ cls: "cf-scheme-grid" });
      this.schemeButton(grid, builtinId(this.theme), "\u9ED8\u8BA4", DEFAULT_PALETTE[this.theme]);
      for (const preset of colorTxtPresetsOf(this.theme)) {
        this.schemeButton(grid, preset.id, preset.name, preset.palette);
      }
    });
    this.section(el, "\u8272\u5F69\u4EE4\u724C", (box) => {
      for (const meta of PALETTE_META) {
        this.paletteRow(box, meta.key, meta.name);
      }
    });
    this.section(el, "\u6807\u9898\u7B49\u7EA7", (box) => {
      const row = box.createDiv({ cls: "cf-level-row" });
      const head = row.createDiv({ cls: "cf-palette-row__head" });
      head.createSpan({ cls: "cf-palette-row__name", text: "\u6807\u9898\u7B49\u7EA7" });
      this.levelBadge = head.createSpan({ cls: "cf-level-badge", text: "\u2014" });
      setTopTooltip(this.levelBadge, "\u6B63\u6587\u5F53\u524D\u6700\u9AD8\u6807\u9898\u7B49\u7EA7\uFF08\u53EA\u8BFB\uFF0C\u4E0D\u53EF\u70B9\u51FB\uFF09");
      const levelEnabled = this.plugin.paletteState.headingLevel?.enabled !== false;
      this.levelToggle = head.createEl("button", {
        cls: `cf-palette-row__toggle${levelEnabled ? " is-on" : ""}`,
        attr: {
          role: "switch",
          "aria-checked": levelEnabled ? "true" : "false"
        }
      });
      setTopTooltip(this.levelToggle, levelEnabled ? "\u70B9\u51FB\u5173\u95ED\u6807\u9898\u7B49\u7EA7\u529F\u80FD" : "\u70B9\u51FB\u5F00\u542F\u6807\u9898\u7B49\u7EA7\u529F\u80FD");
      this.levelToggle.addEventListener("click", () => {
        const state = this.plugin.paletteState;
        const cur = state.headingLevel?.enabled !== false;
        state.headingLevel = { enabled: !cur };
        this.persist();
        this.renderSettings();
      });
      const grid = box.createDiv({ cls: "cf-heading-grid cf-level-grid" });
      const make = (label, title, op) => {
        const btn = grid.createEl("button", {
          cls: "cf-heading-btn",
          text: label,
          attr: { "data-level-op": op.kind === "shift" ? op.delta === -1 ? "up" : "down" : "reset" }
        });
        setTopTooltip(btn, title);
        btn.addEventListener("click", () => {
          void this.applyLevelOp(op);
        });
        return btn;
      };
      this.levelBtnPromote = make("\u91CD\u7F6E", "\u6807\u9898\u7B49\u7EA7\u56DE\u5230\u4ECE h1 \u5F00\u59CB\uFF08\u5176\u4F59\u5C42\u7EA7\u8DDF\u7740\u8D70\uFF09", { kind: "reset" });
      this.levelBtnUp = make("\u589E\u5927\u6807\u9898\u53F7", "\u5168\u7BC7\u6807\u9898\u5404\u5347\u4E00\u7EA7\uFF08h3\u2192h2\uFF09", { kind: "shift", delta: -1 });
      this.levelBtnDown = make("\u51CF\u5C0F\u6807\u9898\u53F7", "\u5168\u7BC7\u6807\u9898\u5404\u964D\u4E00\u7EA7\uFF08h1\u2192h2\uFF09", { kind: "shift", delta: 1 });
      this.refreshLevelUi();
    });
    this.section(el, "\u5206\u8282\u6807\u9898", (box) => {
      const grid = box.createDiv({ cls: "cf-heading-grid" });
      for (const opt of HEADING_NUMBERING) {
        const btn = grid.createEl("button", {
          cls: `cf-heading-btn${this.plugin.paletteState.headingStyle === opt.value ? " is-active" : ""}`,
          text: opt.label
        });
        setTopTooltip(btn, opt.title);
        btn.addEventListener("click", () => {
          this.plugin.paletteState.headingStyle = opt.value;
          this.persist();
          this.renderSettings();
          this.scheduleRender();
        });
      }
    });
  }
  /**
   * 配色方案按钮：只显示方案名，选中态高亮。
   *
   * 2026-12-09 修正：原先按钮里还挂了一排三个小色点做配色预览，
   * 但右栏只有 300～400px、按钮是两列均分，那排圆点压在了方案名上面，
   * 用户看到的是「文字被几个小圆点挡住」。色点预览的收益远不如可读性，
   * 直接去掉——用户点下去就能在预览区看到真实效果，不需要按钮上再示意一次。
   */
  schemeButton(grid, id, name, palette) {
    const btn = grid.createEl("button", {
      cls: `cf-scheme-btn${this.plugin.paletteState.selectedId[this.theme] === id ? " is-active" : ""}`
    });
    setTopTooltip(btn, name);
    btn.createSpan({ cls: "cf-scheme-btn__name", text: name });
    btn.addEventListener("click", () => {
      const state = this.plugin.paletteState;
      state[this.theme] = { ...palette };
      state.selectedId[this.theme] = id;
      this.persist();
      this.renderSettings();
      this.scheduleRender();
    });
  }
  /**
   * 一个色位占**两行**（2026-12-10 方案 A 由三行改两行）：
   *
   *   第 1 行 `__head`     —— 名称 + 开关（开关紧跟在名称右边）
   *   第 2 行 `__swatches` —— 6 个六色色点（红橙黄绿蓝紫）
   *
   * 原来还有第 3 行 `__custom`（自定义胶囊 + 原生取色器），方案 A 一并删掉：
   * 纯 Markdown 的 `==…==` 只认六个颜色，放一个「自定义」取色器进去，
   * 用户选到的色值写不进文件，等于骗人。
   *
   * 为什么要两段分开：早先这两段塞在同一个 flex 行里，靠 CSS 想让它们
   * 「看起来分两行」，但 DOM 上没有独立段，结果永远挤成一行。
   * 结构决定布局——先做成真正的兄弟节点，CSS 才有东西可排。
   *
   * 2026-12-10 第二次收口：章节标题也补了开关，5 个色位一律带开关，
   * 不再区分「必选位 / 可选位」——见 `resolveEffectivePalette`。
   */
  paletteRow(box, key, name) {
    const state = this.plugin.paletteState;
    const row = box.createDiv({ cls: "cf-palette-row" });
    const head = row.createDiv({ cls: "cf-palette-row__head" });
    head.createSpan({ cls: "cf-palette-row__name", text: name });
    {
      const tg = head.createEl("button", {
        cls: `cf-palette-row__toggle${state.switches[key] !== false ? " is-on" : ""}`,
        attr: { role: "switch" }
      });
      setTopTooltip(tg, state.switches[key] !== false ? "\u70B9\u51FB\u5173\u95ED\u8BE5\u8272\u4F4D" : "\u70B9\u51FB\u5F00\u542F\u8BE5\u8272\u4F4D");
      tg.addEventListener("click", () => {
        const sw = state.switches;
        if (sw[key] === false) delete sw[key];
        else sw[key] = false;
        this.persist();
        this.renderSettings();
        this.scheduleRender();
      });
      tg.setAttribute("aria-checked", state.switches[key] !== false ? "true" : "false");
    }
    const swatches = row.createDiv({ cls: "cf-palette-row__swatches" });
    for (const hc of MD_HIGHLIGHT_COLORS) {
      const on = state[this.theme][key].toLowerCase() === hc.fallback.toLowerCase();
      const dot = swatches.createEl("button", {
        cls: `cf-swatch${on ? " is-active" : ""}`,
        attr: {
          // emoji 同时写进 data 属性：测试与无障碍都能拿到「这一颗是哪个颜色」
          "data-color-id": hc.id
        }
      });
      setTopTooltip(dot, hc.name);
      dot.style.setProperty("--cf-swatch-color", hc.fallback);
      dot.addEventListener("click", () => this.setPaletteColor(key, hc.fallback));
    }
  }
  /** 写一个色位并视为「离开原方案」 */
  setPaletteColor(key, color) {
    const state = this.plugin.paletteState;
    if (state[this.theme][key] === color) return;
    state[this.theme][key] = color;
    state.selectedId[this.theme] = null;
    this.persist();
    this.renderSettings();
    this.scheduleRender();
  }
  /**
   * 刷新只读徽标与三个按钮的灰化态。
   *
   * 判据全部由 `lastSourceText` 现算，不存偏移量（R3）：文件里改一个 `#`
   * 徽标就该跟着变，缓存值迟早和文件对不上。
   */
  refreshLevelUi() {
    const md = this.lastSourceText;
    const range2 = md === null ? null : headingLevelRange(md);
    const disabled = this.plugin.paletteState.headingLevel?.enabled === false;
    if (this.levelBadge) {
      this.levelBadge.setText(disabled ? "\u2014" : range2 ? `h${range2.min}` : "\u2014");
      setTopTooltip(this.levelBadge, disabled ? "\u6807\u9898\u7B49\u7EA7\u529F\u80FD\u5DF2\u5173\u95ED\uFF08\u53EA\u8BFB\uFF09" : "\u6B63\u6587\u5F53\u524D\u6700\u9AD8\u6807\u9898\u7B49\u7EA7\uFF08\u53EA\u8BFB\uFF0C\u4E0D\u53EF\u70B9\u51FB\uFF09");
    }
    if (this.levelToggle) {
      if (disabled) this.levelToggle.classList.remove("is-on");
      else this.levelToggle.classList.add("is-on");
      this.levelToggle.setAttribute("aria-checked", disabled ? "false" : "true");
      setTopTooltip(this.levelToggle, disabled ? "\u70B9\u51FB\u5F00\u542F\u6807\u9898\u7B49\u7EA7\u529F\u80FD" : "\u70B9\u51FB\u5173\u95ED\u6807\u9898\u7B49\u7EA7\u529F\u80FD");
    }
    if (disabled) {
      for (const btn of [this.levelBtnPromote, this.levelBtnUp, this.levelBtnDown]) {
        if (!btn) continue;
        btn.disabled = true;
        setTopTooltip(btn, "\u6807\u9898\u7B49\u7EA7\u5DF2\u5728\u914D\u7F6E\u91CC\u5173\u95ED");
      }
      return;
    }
    if (this.levelBtnPromote) {
      setTopTooltip(this.levelBtnPromote, "\u6807\u9898\u7B49\u7EA7\u56DE\u5230\u4ECE h1 \u5F00\u59CB\uFF08\u5176\u4F59\u5C42\u7EA7\u8DDF\u7740\u8D70\uFF09");
    }
    if (this.levelBtnUp) {
      this.levelBtnUp.disabled = range2 === null || range2.min <= 1;
      setTopTooltip(
        this.levelBtnUp,
        range2 === null ? "\u6B63\u6587\u8FD8\u6CA1\u6709\u6807\u9898" : range2.min <= 1 ? "\u5DF2\u6709 h1\uFF0C\u65E0\u6CD5\u518D\u589E\u5927" : "\u5168\u7BC7\u6807\u9898\u5404\u5347\u4E00\u7EA7\uFF08h3\u2192h2\uFF09"
      );
    }
    if (this.levelBtnDown) {
      this.levelBtnDown.disabled = range2 === null || range2.max >= 6;
      setTopTooltip(
        this.levelBtnDown,
        range2 === null ? "\u6B63\u6587\u8FD8\u6CA1\u6709\u6807\u9898" : range2.max >= 6 ? "\u5DF2\u6709 h6\uFF0C\u65E0\u6CD5\u518D\u51CF\u5C0F" : "\u5168\u7BC7\u6807\u9898\u5404\u964D\u4E00\u7EA7\uFF08h1\u2192h2\uFF09"
      );
    }
  }
  /**
   * 执行一次标题等级操作。
   *
   * ---------------- 2026-12-11 重构（用户 m10886 第 1、2、4 项） ----------------
   *
   * 旧实现借用 `applyPaletteToMarkdown()`（上色管线）来定级，两个后果都成了报障：
   *   1. 上色管线给**每一行**追加行标记 `<!--cf-->`，于是「点一下按钮，正文每行
   *      结尾多出 `<!--cf-->`」；
   *   2. 它还会按右栏保存的配色给整篇重新包 `==高亮==`，等于「点按钮顺手改了样式」。
   *
   * 现在只做一件事：改行首 `#` 的个数。走 `shiftHeadingLevels` / `resetHeadingLevels`
   * 两个纯函数，产出的整篇文本与原文的差异只在标题行的 `#` 段——不碰样式、不写标记、
   * 不重排正文。写回仍然走 `writeMarkdown`（`editor.transaction`，一步撤销）。
   */
  async applyLevelOp(op) {
    const file = this.file ?? this.app.workspace.getActiveFile();
    if (!file || file.extension !== "md") {
      new obsidian.Notice("\u6CA1\u6709\u53EF\u4F5C\u7528\u7684\u7B14\u8BB0");
      return;
    }
    if (this.plugin.paletteState.headingLevel?.enabled === false) {
      new obsidian.Notice("\u6807\u9898\u7B49\u7EA7\u5DF2\u5728\u914D\u7F6E\u91CC\u5173\u95ED");
      return;
    }
    if (this.levelBusy) return;
    this.levelBusy = true;
    try {
      const evaluate = (src) => evaluateHeadingLevelOp(src, op);
      const source = await this.readSource(file);
      const first = evaluate(source);
      if (!first.ok) {
        new obsidian.Notice(first.notice);
        return;
      }
      let message = first.message;
      let writtenNext = first.next;
      try {
        const result = await this.writeMarkdown(file, first.next, (data) => {
          const recalculated = evaluate(data);
          if (!recalculated.ok) return { applied: false, notice: recalculated.notice };
          return { applied: true, markdown: recalculated.next, message: recalculated.message };
        });
        if (result && result.applied === false) {
          new obsidian.Notice(result.notice || "\u6587\u4EF6\u5DF2\u53D8\u5316\uFF0C\u8BF7\u91CD\u8BD5", 6e3);
          return;
        }
        if (result && result.applied === true) {
          if (result.message) message = result.message;
          if (typeof result.markdown === "string") writtenNext = result.markdown;
        }
      } catch (err) {
        console.error("[color-format] \u6807\u9898\u7B49\u7EA7\u5199\u56DE\u5931\u8D25", err);
        let channel2 = "vault";
        try {
          if (this.findEditorView(file)) channel2 = "editor";
        } catch {
        }
        diag("palette: \u6807\u9898\u7B49\u7EA7\u5199\u56DE\u5931\u8D25", {
          op: op?.kind ?? "unknown",
          channel: channel2,
          path: file.path,
          error: errText(err)
        });
        new obsidian.Notice("\u5199\u5165\u5931\u8D25\uFF0C\u539F\u6587\u672A\u6539");
        return;
      }
      let channel = "vault";
      try {
        if (this.findEditorView(file)) channel = "editor";
      } catch {
      }
      diag("palette: \u6807\u9898\u7B49\u7EA7\u5199\u56DE\u5B8C\u6210", { op: op?.kind ?? "unknown", channel, message });
      new obsidian.Notice(message);
      await this.renderPreview();
      this.lastSourceText = writtenNext;
      this.renderSettings();
    } finally {
      this.levelBusy = false;
    }
  }
  /**
   * 写回正文：编辑器开着就走 `editor.transaction`（一步撤销），否则 `vault.process`。
   *
   * 为什么不用 `setValue`：它清空整个缓冲区、且**不进撤销栈**，
   * 用户改错只能去文件恢复里找。`process` 在「读到最新 → 写回」之间是原子的。
   */
  async writeMarkdown(file, markdown, recompute = null) {
    const view = this.findEditorView(file);
    if (view) return writeThroughEditor(this.app, view, file, markdown);
    return writeThroughVault(this.app, file, markdown, recompute);
  }
  /**
   * 小节：照参考项目 createSection —— `<label class="apple-setting-label">`
   * 后面接 `<div class="apple-setting-content">`。标签用 label 元素而不是 div，
   * 是为了和参考项目的 DOM 一致（无障碍上也更正确：它确实是一个分组的名字）。
   */
  section(parent, label, build) {
    const wrap = parent.createDiv({ cls: "cf-setting-section" });
    wrap.createEl("label", { cls: "cf-setting-label", text: label });
    const box = wrap.createDiv({ cls: "cf-setting-content" });
    build(box);
  }
  // ---------------- 保存 ----------------
  persist() {
    void this.plugin.savePaletteState();
  }
  /**
   * 把配色写进当前笔记。
   *
   * 有打开的编辑器时走 `writeMarkdown`：按编辑器缓冲区计算，事务前只读预检，
   * 通过 `editor.transaction` 提交，可 Ctrl+Z 撤销；无编辑器时走 `vault.process`，
   * 回调基于最新磁盘内容重算，外部写入不进撤销栈，故提示「可在文件恢复里找回」。
   * 两条路径都用完整文本替换，不调用 `setValue`；没有可写入变化时只提示，不写入。
   */
  async save() {
    const file = this.file ?? this.app.workspace.getActiveFile();
    if (!file || file.extension !== "md") {
      new obsidian.Notice("\u6CA1\u6709\u53EF\u4FDD\u5B58\u7684\u7B14\u8BB0");
      return;
    }
    const state = this.plugin.paletteState;
    const palette = resolveEffectivePalette(state[this.theme], state.switches);
    const options = {
      crossLine: state.crossLine !== false,
      headingStyle: state.headingStyle ?? "digit"
    };
    let changed = false;
    let applied = false;
    let fromEditor = false;
    try {
      const view = this.findEditorView(file);
      if (view) {
        fromEditor = true;
        const source = typeof view.editor.getValue === "function" ? view.editor.getValue() : "";
        const out = applyPaletteToMarkdown(source, palette, options);
        changed = out.changed && out.markdown !== source;
        if (!changed) {
          new obsidian.Notice("\u6CA1\u6709\u53EF\u5199\u5165\u7684\u5185\u5BB9\uFF08\u6574\u7BC7\u90FD\u5728\u4EE3\u7801\u5757\u6216\u5DF2\u662F\u6700\u65B0\uFF09");
          return;
        }
        const res = await this.writeMarkdown(file, out.markdown);
        applied = res?.applied !== false;
      } else {
        const res = await this.writeMarkdown(file, "", (data) => {
          const out = applyPaletteToMarkdown(data, palette, options);
          changed = out.changed && out.markdown !== data;
          return changed ? { applied: true, markdown: out.markdown } : { applied: false };
        });
        applied = res?.applied !== false;
      }
    } catch (e) {
      diag("palette: \u914D\u8272\u4FDD\u5B58\u5931\u8D25", { error: errText(e) });
      new obsidian.Notice(`\u5199\u5165\u5931\u8D25\uFF0C\u539F\u6587\u672A\u6539\uFF1A${e instanceof Error ? e.message : String(e)}`, 1e4);
      return;
    }
    if (!applied || !changed) {
      new obsidian.Notice("\u6CA1\u6709\u53EF\u5199\u5165\u7684\u5185\u5BB9\uFF08\u6574\u7BC7\u90FD\u5728\u4EE3\u7801\u5757\u6216\u5DF2\u662F\u6700\u65B0\uFF09");
      return;
    }
    if (fromEditor) {
      new obsidian.Notice("\u5DF2\u5199\u5165\u914D\u8272\uFF0CCtrl+Z \u53EF\u64A4\u9500\uFF08\u4E5F\u53EF\u5728\u6587\u4EF6\u6062\u590D\u91CC\u627E\u56DE\u65E7\u7248\u672C\uFF09");
    } else {
      new obsidian.Notice("\u5DF2\u5199\u5165\u914D\u8272\uFF08\u53EF\u5728\u6587\u4EF6\u6062\u590D\u91CC\u627E\u56DE\u65E7\u7248\u672C\uFF09");
    }
    await this.renderPreview();
  }
};
function clockText() {
  const now = /* @__PURE__ */ new Date();
  return `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

// src/commands/index.ts
var COMMAND_TABLE = [
  // ===== H01 预处理：HTML 残留 =====
  { id: "format-html", name: "\u6E05\u7406 HTML \u6B8B\u7559", icon: "code", group: "\u9884\u5904\u7406", category: "typeset", writes: true, stage: 1, handler: "format-html" },
  // ===== H02 结构：合并硬换行 =====
  { id: "format-lines", name: "\u5408\u5E76\u786C\u6362\u884C", icon: "unwrap-text", group: "\u7ED3\u6784", category: "typeset", writes: true, stage: 1, handler: "format-lines" },
  // ===== H09/H10 结构：空行与缩进（后置处理）=====
  { id: "format-blank-lines", name: "\u6574\u7406\u7A7A\u884C", icon: "list-minus", group: "\u7ED3\u6784", category: "typeset", writes: true, stage: 1, handler: "format-blank-lines" },
  { id: "format-indent", name: "\u884C\u9996\u5168\u89D2\u7F29\u8FDB", icon: "indent", group: "\u7ED3\u6784", category: "typeset", writes: true, stage: 1, handler: "format-indent" },
  // ===== H03/H04 标点 =====
  { id: "format-punctuation", name: "\u53EA\u8865\u6807\u70B9", icon: "pilcrow", group: "\u6807\u70B9", category: "typeset", writes: true, stage: 1, handler: "format-punctuation" },
  { id: "format-symbols", name: "\u89C4\u8303\u6807\u70B9\u7B26\u53F7", icon: "type", group: "\u6807\u70B9", category: "typeset", writes: true, stage: 1, handler: "format-symbols" },
  { id: "format-dialogue", name: "\u7EDF\u4E00\u5BF9\u8BDD\u7B26\u53F7", icon: "quote", group: "\u6807\u70B9", category: "typeset", writes: true, stage: 1, handler: "format-dialogue" },
  // ===== H05/H06/H07/H08 清洗（模型判断题）=====
  { id: "format-garble", name: "\u4FEE\u590D\u4E71\u7801", icon: "bug", group: "\u6E05\u6D17", category: "typeset", writes: true, stage: 1, handler: "format-garble" },
  { id: "format-masked", name: "\u8FD8\u539F\u5C4F\u853D\u5B57", icon: "asterisk", group: "\u6E05\u6D17", category: "typeset", writes: true, stage: 1, handler: "format-masked" },
  { id: "format-ads", name: "\u6E05\u9664\u5E7F\u544A\u4E0E\u6C34\u5370", icon: "eraser", group: "\u6E05\u6D17", category: "typeset", writes: true, stage: 1, handler: "format-ads" },
  // ===== H17 入口形态：选区 / 整篇 =====
  { id: "format-selection", name: "\u7F8E\u5316\u9009\u533A", icon: "wand-sparkles", group: "\u7EFC\u5408", category: "typeset", writes: true, stage: 1, handler: "format-selection" },
  { id: "format-document", name: "\u6392\u7248\u6574\u7BC7", icon: "sparkles", group: "\u7EFC\u5408", category: "typeset", writes: true, stage: 1, handler: "format-document" },
  // ===== 中性工具：诊断与界面 =====
  { id: "format-preflight", name: "\u7ED3\u6784\u9884\u68C0\uFF08\u4E0D\u53D1\u8BF7\u6C42\uFF09", icon: "scan-eye", group: "\u8BCA\u65AD", category: "tool", writes: false, stage: 0, handler: "preflight" },
  { id: "format-roundtrip", name: "\u5F80\u8FD4\u81EA\u68C0", icon: "repeat", group: "\u8BCA\u65AD", category: "tool", writes: false, stage: 0, handler: "roundtrip" },
  { id: "format-settings", name: "\u6253\u5F00\u8BBE\u7F6E", icon: "settings", group: "\u754C\u9762", category: "tool", writes: false, stage: 0, handler: "settings" }
];
var MAX_STAGE = 1;
function availableCommands(maxStage = 0, isEnabled) {
  return COMMAND_TABLE.filter(
    (c) => c.stage <= maxStage && c.handler !== "none" && (isEnabled ? isEnabled(c.id) : true)
  );
}

// src/settings/layout.ts
var DEFAULT_TAB = "overview";
var ABOUT_INTRO = "AI \u4E00\u952E\u6392\u7248\u4E0E\u4E0A\u8272\uFF1A\u667A\u80FD\u6574\u7406\u9009\u4E2D\u6BB5\u843D\u6216\u6574\u7BC7\uFF0C\u652F\u6301\u914D\u8272\u677F\u3001\u6B63\u6587\u4E0A\u8272\u3001\u6807\u9898\u7B49\u7EA7\uFF0C\u53E6\u542B\u6587\u6863\u6574\u7406\u5C0F\u52A9\u624B.";
var ABOUT_LINKS = [
  { id: "update", label: "\u68C0\u67E5\u66F4\u65B0", icon: "refresh-cw", url: "https://github.com/ozh3272674/obsidian-color-format/releases" },
  { id: "github", label: "GitHub \u4ED3\u5E93", icon: "git-branch", url: "https://github.com/ozh3272674/obsidian-color-format" },
  { id: "docs", label: "\u4F7F\u7528\u6587\u6863", icon: "book-open", url: "https://github.com/ozh3272674/obsidian-color-format#\u4F7F\u7528\u8BF4\u660E" },
  { id: "feedback", label: "\u95EE\u9898\u53CD\u9988", icon: "message-circle", url: "https://github.com/ozh3272674/obsidian-color-format/issues" }
];
var RISK_DETAIL = {
  dialogue: "\u6A21\u578B\u4F1A\u628A\u5BF9\u767D\u91CD\u65B0\u5F52\u4E00\u5230\u4E00\u79CD\u5F15\u53F7\u4F53\u7CFB\u3002\u591A\u5957\u5F15\u53F7\u6DF7\u7528\u7684\u7A3F\u5B50\u4F1A\u88AB\u7EDF\u4E00\uFF0C\u4F60\u539F\u6765\u7684\u5199\u6CD5\u4E0D\u4F1A\u4FDD\u7559\u3002",
  garble: "\u6A21\u578B\u6309\u4E0A\u4E0B\u6587\u731C\u539F\u672C\u7684\u5B57\u3002\u731C\u9519\u65F6\u5F97\u5230\u7684\u662F\u4E00\u53E5\u901A\u987A\u4F46\u610F\u601D\u4E0D\u5BF9\u7684\u8BDD\uFF0C\u4E14\u65E0\u6CD5\u4ECE\u7ED3\u679C\u53CD\u63A8\u539F\u5B57\u3002",
  maskedChars: "\u6309\u4E0A\u4E0B\u6587\u628A\u661F\u53F7\u731C\u56DE\u6C49\u5B57\u3002\u731C\u4E2D\u7684\u662F\u4E0E\u5426\u65E0\u6CD5\u5728\u7ED3\u679C\u91CC\u533A\u5206\uFF0C\u9700\u8981\u9010\u5904\u6838\u5BF9\u3002",
  watermark: "\u5220\u9664\u5939\u5728\u53E5\u5B50\u4E2D\u95F4\u7684\u9632\u76D7\u7248\u7B26\u53F7\u3002\u82E5\u7B26\u53F7\u672C\u8EAB\u6709\u610F\u4E49\uFF08\u5982\u4E66\u540D\u53F7\u5185\u7684\u88C5\u9970\uFF09\uFF0C\u4F1A\u4E00\u5E76\u88AB\u5220\u3002",
  ads: "\u5220\u9664\u6574\u884C\u7684\u7AD9\u70B9\u63A8\u5E7F\u4E0E\u5F15\u6D41\u6587\u6848\u3002\u884C\u5185\u6709\u6B63\u6587\u7684\u4F5C\u8005\u6309\u8BED\u4E5F\u53EF\u80FD\u88AB\u5224\u4E3A\u7AD9\u5BA3\u800C\u6574\u884C\u5220\u6389\u3002"
};
function riskOf(f) {
  if (!f.risky) return void 0;
  return { label: "\u4F1A\u6539\u539F\u6587", detail: RISK_DETAIL[f.key] ?? "\u8FD9\u4E00\u6B65\u7684\u6539\u52A8\u65E0\u6CD5\u4ECE\u7ED3\u679C\u53CD\u63A8\u539F\u6587\u3002" };
}
var FEATURE_STATES = [
  { value: "off", label: "\u5173\u95ED" },
  { value: "on", label: "\u542F\u7528\uFF08\u4E0D\u7EB3\u5165\u4E00\u952E\u7F8E\u5316\uFF09" },
  { value: "included", label: "\u542F\u7528\u5E76\u7EB3\u5165\u4E00\u952E\u7F8E\u5316" }
];
function featureStateOf(settings, key) {
  const on = settings?.features?.[key] === true;
  if (!on) return "off";
  const picks = Array.isArray(settings?.oneClickPicks) ? settings.oneClickPicks : [];
  if (picks.length === 0) return "included";
  return picks.includes(key) ? "included" : "on";
}
function applyFeatureState(settings, key, next) {
  const features = { ...settings?.features ?? {} };
  const curPicks = Array.isArray(settings?.oneClickPicks) ? [...settings.oneClickPicks] : [];
  let picks = curPicks;
  if (next === "off") {
    features[key] = false;
    if (curPicks.length > 0) picks = curPicks.filter((k) => k !== key);
  } else {
    features[key] = true;
    const base = curPicks.length === 0 ? FEATURE_META.filter((f) => features[f.key] === true).map((f) => f.key) : curPicks;
    picks = next === "included" ? [...base.filter((k) => k !== key), key] : base.filter((k) => k !== key);
  }
  return { features, oneClickPicks: picks };
}
function featureControl(f) {
  return {
    kind: "state",
    featureKey: f.key,
    path: `features.${f.key}`,
    name: f.name,
    desc: f.desc,
    risk: riskOf(f),
    after: "save"
  };
}
function featurePromptControl(f) {
  return {
    kind: "prompt",
    path: `taskPrompts.${f.key}`,
    promptKey: f.key,
    name: `${f.name} \xB7 \u63D0\u793A\u8BCD`,
    desc: `\u6A21\u578B\u6267\u884C\u300C${f.name}\u300D\u65F6\u4F1A\u770B\u5230\u8FD9\u6BB5\u4EFB\u52A1\u63CF\u8FF0\u3002\u9ED8\u8BA4\u53EA\u8BFB\uFF0C\u70B9\u53F3\u4FA7\u300C\u63D0\u793A\u8BCD\u300D\u53EF\u6539\u5199\u3002`,
    rows: 5,
    after: "save"
  };
}
function featureWithPrompt(f) {
  const head = featureControl(f);
  if (f.engine !== "ai") return [head];
  return [head, featurePromptControl(f)];
}
var RULE_FEATURES = FEATURE_META.filter((f) => f.engine === "rule");
var AI_FEATURES = FEATURE_META.filter((f) => f.engine === "ai");
var PALETTE_RULE_CONTROLS = [
  {
    kind: "toggle",
    path: "readerPalette.crossLine",
    name: "\u5F15\u53F7\u4E0E\u62EC\u53F7\u8DE8\u884C\u5339\u914D",
    desc: "\u5F00\u542F\u540E\uFF0C\u4E00\u5BF9\u5F15\u53F7\u6216\u62EC\u53F7\u5206\u5904\u4E24\u884C\u65F6\u4ECD\u6309\u4E00\u7EC4\u4E0A\u8272\u3002",
    after: "save"
  }
];
function autoNumberHeadingsControl() {
  return {
    kind: "toggle",
    path: "autoNumberHeadings",
    name: "\u81EA\u52A8\u6807\u6CE8\u6807\u9898",
    desc: "\u4E00\u952E\u7F8E\u5316\u65F6\u628A\u5E26\u7F16\u53F7\u7684\u884C\u8865\u6210\u6807\u9898\uFF1B\u4E0D\u8054\u7F51\u3001\u4E0D\u8017 token\u3002",
    risk: {
      label: "\u4F1A\u6539\u539F\u6587",
      detail: "\u7ED9\u5E26\u7F16\u53F7\u7684\u884C\u8865 `#`\uFF0C\u6807\u9898\u5C42\u7EA7\u4F1A\u53D8\uFF1B\u53EF\u7528 Ctrl+Z \u64A4\u9500\uFF0C\u6216\u7528\u53F3\u4FA7\u6807\u9898\u7B49\u7EA7\u6309\u94AE\u91CD\u7F6E\u3002"
    },
    after: "save"
  };
}
function buildLayout() {
  return [
    // ============================================================
    // 1. 概览（默认页，只读聚合 + 引导；不新增业务功能）
    // ============================================================
    {
      id: "overview",
      title: "\u6982\u89C8",
      icon: "gauge",
      lead: "\u5148\u770B\u8FD9\u91CC\uFF1A\u80FD\u4E0D\u80FD\u7528\u3001\u82B1\u4E86\u591A\u5C11\u3001\u4ECE\u54EA\u91CC\u5F00\u59CB\u3002",
      sections: [
        {
          id: "overview-guide",
          title: "\u4E09\u6B65\u5F00\u59CB\u7528",
          icon: "info",
          custom: "overview-guide",
          controls: [],
          info: []
        },
        {
          id: "overview-status",
          title: "\u5F53\u524D\u72B6\u6001",
          icon: "check",
          custom: "overview-status",
          controls: [],
          info: []
        },
        {
          id: "overview-cost",
          title: "\u82B1\u8D39\u4E0E\u4F59\u989D",
          icon: "wallet",
          custom: "overview-cost",
          controls: [],
          info: []
        },
        {
          id: "overview-shortcuts",
          title: "\u5FEB\u6377\u5165\u53E3",
          icon: "compass",
          custom: "overview-shortcuts",
          controls: [],
          info: []
        }
      ]
    },
    // ============================================================
    // 2. 排版（原「脏文本处理小助手」）
    // ============================================================
    {
      id: "typeset",
      title: "\u6392\u7248",
      icon: "align-left",
      lead: "\u5728\u6B63\u6587\u7F16\u8F91\u533A\u53F3\u952E\u300C\u4E00\u952E\u7F8E\u5316\u300D\uFF0C\u6216\u4ECE\u547D\u4EE4\u9762\u677F\u8FD0\u884C\u300C\u7F8E\u5316\u9009\u533A / \u6392\u7248\u6574\u7BC7\u300D\u3002\n\u4F1A\u6539\u5199\u539F\u6587\u5E76\u5199\u56DE .md\uFF1A\u505A\u89C4\u5219\u6E05\u7406\u4E0E AI \u6E05\u6D17\uFF1B\u53EA\u7ED9\u6587\u5B57\u52A0\u989C\u8272\u8BF7\u5230\u300C\u4E0A\u8272\u300D\u3002",
      sections: [
        {
          id: "typeset-rules",
          title: "\u89C4\u5219 \xB7 \u4E0D\u8017 token",
          icon: "check",
          desc: "\u56FA\u5B9A\u89C4\u5219\u5904\u7406\uFF0C\u4E0D\u8054\u7F51\u3001\u4E0D\u6D88\u8017 token\uFF0C\u540C\u4E00\u6BB5\u6587\u5B57\u591A\u6B21\u5904\u7406\u7ED3\u679C\u4E00\u81F4\u3002",
          controls: [...RULE_FEATURES.map(featureControl), autoNumberHeadingsControl()]
        },
        {
          id: "typeset-ai",
          title: "AI \u53C2\u4E0E \xB7 \u8017 token",
          icon: "zap",
          desc: "\u9700\u8981\u6A21\u578B\u7406\u89E3\u4E0A\u4E0B\u6587\uFF1B\u7ED3\u679C\u53D7\u6A21\u578B\u72B6\u6001\u5F71\u54CD\uFF0C\u53EF\u80FD\u8BEF\u5224\u3002\u5EFA\u8BAE\u4FDD\u6301\u300C\u5199\u56DE\u524D\u5BA1\u9605\u300D\u5F00\u542F\u3002",
          controls: AI_FEATURES.flatMap(featureWithPrompt)
        },
        {
          id: "typeset-review",
          title: "\u5199\u56DE\u524D\u5BA1\u9605",
          icon: "send",
          controls: [
            {
              kind: "toggle",
              path: "requireReview",
              name: "\u5199\u56DE\u524D\u5148\u5BA1\u9605",
              desc: "\u9ED8\u8BA4\u5F00\u542F\uFF1AAI \u5B8C\u6210\u540E\u5148\u6253\u5F00\u5BA1\u9605\u7A97\uFF0C\u786E\u8BA4\u540E\u624D\u5199\u56DE\u3002",
              after: "save"
            }
          ]
        },
        {
          id: "typeset-advanced-prompts",
          title: "\u9AD8\u7EA7 \xB7 \u63D0\u793A\u8BCD",
          icon: "pencil",
          collapsible: true,
          defaultCollapsed: true,
          summary: "\u6574\u7BC7\u6280\u80FD\u63D0\u793A\u8BCD",
          desc: "\u6574\u7BC7\u66FF\u6362\u6A21\u578B\u7684\u884C\u4E3A\u51C6\u5219\uFF08\u4E0A\u9650 32000 \u5B57\uFF09\uFF1B\u7559\u7A7A\u5373\u7528\u5185\u7F6E\u3002",
          controls: [
            {
              kind: "textarea",
              path: "skillSmartFormat",
              name: "\u81EA\u5B9A\u4E49\u6280\u80FD\u63D0\u793A\u8BCD",
              desc: "\u7559\u7A7A = \u4F7F\u7528\u5185\u7F6E\u6280\u80FD\u63D0\u793A\u8BCD\uFF1B\u586B\u5199\u540E\u6574\u7BC7\u66FF\u6362\u3002",
              placeholder: "\u7559\u7A7A\u4F7F\u7528\u5185\u7F6E\u63D0\u793A\u8BCD",
              rows: 8,
              after: "save"
            }
          ]
        }
      ]
    },
    // ============================================================
    // 3. 上色（原「深度美化小助手」）
    // ============================================================
    {
      id: "palette",
      title: "\u4E0A\u8272",
      icon: "palette",
      lead: "\u70B9\u51FB\u5DE6\u4FA7\u680F\u300C\u6DF1\u5EA6\u7F8E\u5316\u5C0F\u52A9\u624B\u300D\u56FE\u6807\uFF0C\u5728\u53F3\u680F\u9884\u89C8\u9876\u90E8\u7684\u8BBE\u7F6E\u91CC\u8C03\u914D\u8272\u3002\n\u53EA\u7ED9\u6587\u5B57\u52A0\u5F69\u8272\u6807\u8BB0\u3001\u4E0D\u6539\u6587\u5B57\uFF1B\u5177\u4F53\u914D\u8272\u3001\u6807\u9898\u7B49\u7EA7\u4E0E\u7AE0\u8282\u7F16\u53F7\u90FD\u5728\u53F3\u680F\u8C03\u3002",
      sections: [
        {
          id: "palette-rule",
          title: "\u4E0A\u8272\u89C4\u5219",
          icon: "palette",
          controls: [PALETTE_RULE_CONTROLS[0]]
        }
      ]
    },
    // ============================================================
    // 4. 文档整理（原「文档整理小助手」）
    // ============================================================
    {
      id: "organizer",
      title: "\u6587\u6863\u6574\u7406",
      icon: "folder-tree",
      lead: "\u5728\u5DE6\u4FA7\u6587\u4EF6\u680F\u53F3\u952E .md \u6587\u4EF6\u6216\u6587\u4EF6\u5939 \u2192\u300C\u4E00\u952E\u6574\u7406\u300D\uFF08\u4EC5\u684C\u9762\u7AEF\uFF09\u3002\n\u628A\u591A\u7AE0\u5408\u96C6\u6309\u7AE0\u8282\u62C6\u5206\u3001\u89C4\u8303\u5355\u7AE0\u6587\u4EF6\u540D\u5E76\u540C\u6B65 H1\uFF1B\u6267\u884C\u524D\u53EF\u9884\u89C8\uFF0C\u5220\u9664\u524D\u5148\u5907\u4EFD\u3002",
      sections: [
        {
          id: "organizer-options",
          title: "\u6267\u884C\u9009\u9879",
          icon: "folder-tree",
          controls: [
            {
              kind: "toggle",
              path: "docOrganizer.previewBeforeApply",
              name: "\u6267\u884C\u524D\u5148\u9884\u89C8",
              desc: "\u9ED8\u8BA4\u5F00\u542F\uFF1A\u5148\u5217\u51FA\u5C06\u62C6\u5206 / \u91CD\u547D\u540D\u7684\u6587\u6863\uFF0C\u786E\u8BA4\u540E\u624D\u5199\u5165\u3002",
              after: "save"
            },
            {
              kind: "toggle",
              path: "docOrganizer.recursive",
              name: "\u6587\u4EF6\u5939\u9012\u5F52\u5B50\u76EE\u5F55",
              desc: "\u53F3\u952E\u6587\u4EF6\u5939\u65F6\u9012\u5F52\u5904\u7406\u5176\u4E0B\u6240\u6709 Markdown\uFF1B\u5173\u95ED\u53EA\u5904\u7406\u7B2C\u4E00\u5C42\u3002",
              after: "save"
            },
            {
              kind: "text",
              path: "docOrganizer.backupDir",
              name: "\u5907\u4EFD\u76EE\u5F55",
              desc: "\u5220\u9664\u6216\u8986\u76D6\u524D\u628A\u6E90\u6587\u4EF6\u5907\u4EFD\u5230\u8BE5\u76EE\u5F55\uFF08\u76F8\u5BF9\u5E93\u6839\u7684\u8DEF\u5F84\uFF0C\u5982 _backups/doc-organizer\uFF09\u3002",
              placeholder: "_backups/doc-organizer",
              after: "save"
            }
          ]
        },
        {
          id: "organizer-rules",
          title: "\u6574\u7406\u89C4\u5219",
          icon: "info",
          collapsible: true,
          defaultCollapsed: true,
          summary: "3 \u6761\u53EA\u8BFB\u8BF4\u660E",
          controls: [],
          info: [
            {
              name: "\u9002\u7528\u8303\u56F4\u4E0E\u62C6\u5206",
              desc: "\u4EC5\u5904\u7406 .md \u4E0E\u6587\u4EF6\u5939\u3002\u591A\u7AE0\u5408\u96C6\u6309\u300C\u7B2CN\u7AE0 / Chapter N / \u5E8F\u7AE0\u300D\u7B49\u6807\u9898\u6807\u8BB0\u62C6\u5206\uFF1B\u5355\u7AE0\u6309\u6807\u9898\u89C4\u8303\u5316\u6587\u4EF6\u540D\u5E76\u540C\u6B65 H1\u3002"
            },
            {
              name: "\u547D\u540D\u4E0E\u4FDD\u62A4",
              desc: "\u6807\u9898\u89C4\u8303\u4E3A\u300C\u7B2CN\u7AE0 \u6807\u9898\u300D\u6216\u300C\u7B2C0\u7AE0 \u5E8F\u7AE0 XX\u300D\uFF1B\u6B63\u6587\u539F\u6837\u4FDD\u7559\uFF0C\u5220\u9664 / \u8986\u76D6\u524D\u5907\u4EFD\u5E76\u79FB\u5165\u56DE\u6536\u7AD9\uFF0C\u6821\u9A8C\u5931\u8D25\u6574\u4F53\u56DE\u6EDA\u3002"
            },
            {
              name: "AI \u8F85\u52A9\uFF08\u624B\u52A8\uFF09",
              desc: "\u9ED8\u8BA4\u5B8C\u5168\u672C\u5730\u6267\u884C\uFF1B\u4EC5\u5728\u9884\u89C8\u5F39\u7A97\u624B\u52A8\u52FE\u9009\u300CAI \u8F85\u52A9\u5224\u65AD\u300D\u65F6\uFF0C\u624D\u5BF9\u5C11\u91CF\u65E0\u6CD5\u786E\u5B9A\u7684\u7247\u6BB5\u8C03\u7528\u5DF2\u914D\u7F6E\u6A21\u578B\u3002"
            }
          ]
        }
      ]
    },
    // ============================================================
    // 5. 模型与费用（原「AI」；id 仍保留 "ai" 以兼容既有入口）
    // ============================================================
    {
      id: "ai",
      title: "\u6A21\u578B\u4E0E\u8D39\u7528",
      icon: "key-round",
      lead: "\u8FDE\u63A5 AI \u4E0E\u67E5\u770B\u82B1\u8D39\uFF1B\u7B2C\u4E00\u6B21\u7528\u6309 \u2460 \u2192 \u2461 \u586B\u5B8C\u5373\u53EF\u3002",
      sections: [
        {
          id: "ai-model",
          title: "\u2460 \u8FDE\u63A5",
          icon: "key-round",
          controls: [
            {
              kind: "text",
              path: "model.baseUrl",
              name: "\u63A5\u53E3\u5730\u5740",
              desc: "\u4F8B\u5982 https://api.deepseek.com",
              placeholder: "https://api.deepseek.com",
              after: "save"
            },
            {
              kind: "password",
              path: "model.apiKey",
              name: "API Key",
              desc: "\u4FDD\u5B58\u5728 Obsidian \u7CFB\u7EDF\u5BC6\u94A5\u5E93\uFF0C\u4E0D\u5199\u8FDB data.json\uFF1B\u586B\u5B8C\u70B9\u300C\u68C0\u6D4B\u300D\u3002",
              placeholder: "sk-...",
              readOnlyWhenVerified: true,
              actions: [
                { id: "test-key", label: "\u68C0\u6D4B", tooltip: "\u771F\u7684\u53D1\u4E00\u6B21\u8BF7\u6C42\u9A8C\u8BC1 Key \u662F\u5426\u53EF\u7528\uFF08\u4E0D\u6D88\u8017 token\uFF09" }
              ],
              after: "save"
            },
            {
              kind: "dropdown",
              path: "model.model",
              name: "\u6A21\u578B\u540D",
              desc: "\u5148\u586B\u597D Key\uFF0C\u70B9\u300C\u62C9\u53D6\u6A21\u578B\u300D\u83B7\u53D6\u5019\u9009\uFF1B\u4E5F\u53EF\u76F4\u63A5\u9009\u9ED8\u8BA4\u6A21\u578B\u3002",
              optionsFrom: "modelList",
              actions: [
                { id: "fetch-models", label: "\u62C9\u53D6\u6A21\u578B", tooltip: "\u4ECE\u63A5\u53E3\u5730\u5740\u53D6\u6A21\u578B\u6E05\u5355\uFF08GET /models\uFF09" }
              ],
              after: "save"
            }
          ]
        },
        {
          id: "ai-consent",
          title: "\u2461 \u53D1\u9001\u786E\u8BA4",
          icon: "send",
          desc: "\u52FE\u9009\u540E\u624D\u4F1A\u771F\u6B63\u53D1\u8BF7\u6C42\uFF1A\u5168\u6587\u5904\u7406\u4F1A\u628A\u6B63\u6587\u5206\u6210 N \u6BB5\u3001\u53D1 N \u6B21\u3002",
          controls: [
            {
              kind: "toggle",
              path: "consentAccepted",
              name: "\u5DF2\u9605\u8BFB\u53D1\u9001\u8303\u56F4\u8BF4\u660E",
              desc: "\u786E\u8BA4\u77E5\u6089\u5168\u6587\u5904\u7406\u4F1A\u5207\u6BB5\u53D1\u9001\u3002",
              after: "save"
            }
          ]
        },
        {
          id: "ai-price",
          title: "\u82B1\u8D39\u4E0E\u4F59\u989D",
          icon: "wallet",
          panels: ["cost-balance"],
          controls: []
        },
        {
          id: "ai-usage-log",
          title: "\u7528\u91CF\u8BB0\u5F55",
          icon: "history",
          collapsible: true,
          defaultCollapsed: true,
          summary: "\u6253\u5F00 / \u5173\u95ED / \u624B\u52A8\u5237\u65B0\u65F6\u8BB0\u5F55\u4F59\u989D",
          panels: ["balance-usage"],
          controls: [
            {
              kind: "toggle",
              path: "balanceRefreshOnStart",
              name: "\u542F\u52A8\u65F6\u67E5\u4E00\u6B21\u4F59\u989D",
              desc: "Obsidian \u542F\u52A8\u540E\u8BB0\u5F55\u4E00\u6B21\u4F59\u989D\u3002",
              after: "save"
            },
            {
              kind: "toggle",
              path: "balanceRefreshOnQuit",
              name: "\u5173\u95ED\u65F6\u67E5\u4E00\u6B21\u4F59\u989D",
              desc: "\u5173\u95ED Obsidian \u524D\u518D\u8BB0\u5F55\u4E00\u6B21\u4F59\u989D\uFF08\u9000\u51FA\u65F6\u5C3D\u529B\u6267\u884C\uFF09\u3002",
              after: "save"
            }
          ],
          info: [
            {
              name: "\u8BA1\u7B97\u539F\u7406",
              desc: "\u76F8\u90BB\u4E24\u6761\u4F59\u989D\u8BB0\u5F55\u76F8\u6BD4\uFF0C\u4F59\u989D\u51CF\u5C11\u7684\u5DEE\u989D\u8BA1\u4E3A\u7528\u91CF\uFF08\u589E\u52A0\u89C6\u4E3A\u5145\u503C\u6216\u8C03\u6574\uFF0C\u8BB0 0\uFF09\uFF1B\u6253\u5F00\u65F6\u3001\u5173\u95ED\u65F6\u3001\u624B\u52A8\u5237\u65B0\u540E\u7684\u4F59\u989D\u90FD\u4F1A\u8BB0\u5165\uFF0C\u5DEE\u989D\u5F52\u5230\u540E\u4E00\u6B21\u8BB0\u5F55\u6240\u5728\u65E5\u671F\u3002"
            },
            {
              name: "\u53EF\u80FD\u4E0D\u51C6\u786E",
              desc: "\u5145\u503C\u3001\u8D60\u9001\u989D\u5EA6\u53D8\u5316\u3001\u591A\u8BBE\u5907\u540C\u65F6\u4F7F\u7528\u3001\u8BA1\u8D39\u5EF6\u8FDF\u6216\u67E5\u8BE2\u5931\u8D25\u90FD\u4F1A\u8BA9\u5DEE\u989D\u504F\u79BB\u771F\u5B9E\u7528\u91CF\uFF0C\u7ED3\u679C\u4EC5\u4F9B\u53C2\u8003\u3002"
            }
          ]
        },
        {
          id: "ai-budget",
          title: "\u9AD8\u7EA7 \xB7 \u8BF7\u6C42\u89C4\u6A21",
          icon: "settings",
          collapsible: true,
          defaultCollapsed: true,
          summary: "\u5355\u6BB5\u8F93\u51FA\u4E0A\u9650",
          controls: [
            {
              kind: "number",
              path: "maxTokens",
              name: "\u5355\u6BB5\u8F93\u51FA\u4E0A\u9650",
              desc: "\u5355\u6BB5\u6700\u5927\u8F93\u51FA token \u6570\uFF08512\u201332768\uFF09\uFF1B\u8C03\u5C0F\u66F4\u5B89\u5168\uFF0C\u8C03\u5927\u66F4\u5FEB\u4F46\u6613\u88AB\u622A\u65AD\u3002",
              min: 512,
              max: 32768,
              step: 256,
              after: "save"
            }
          ]
        }
      ]
    },
    // ============================================================
    // 6. 关于（插件信息 + 致谢项目 + 关于作者）
    // ============================================================
    {
      id: "about",
      title: "\u5173\u4E8E",
      icon: "info",
      sections: [
        {
          id: "about-hero",
          title: "\u63D2\u4EF6\u4FE1\u606F",
          bare: true,
          custom: "about-hero",
          controls: [],
          info: []
        },
        {
          id: "about-credits",
          title: "\u81F4\u8C22\u9879\u76EE",
          icon: "heart-handshake",
          desc: "\u611F\u8C22\u4EE5\u4E0B\u5F00\u6E90\u9879\u76EE\u7684\u53C2\u8003\u4E0E\u542F\u53D1\uFF1A",
          controls: [],
          info: [
            {
              name: "ColorTxt\uFF08\u5F69\u8BFB\uFF09",
              desc: "\u53C2\u8003\u5176 AI \u667A\u80FD\u6392\u7248\u7684\u63D0\u793A\u8BCD\u7EC4\u7EC7\u3001\u5206\u6BB5\u9884\u7B97\u516C\u5F0F\u4E0E\u4FDD\u771F\u6821\u9A8C\u3002",
              icon: "book-open-text",
              badge: { label: "\u4E3B\u8981\u53C2\u8003", icon: "badge-check" },
              link: { label: "GitHub", url: "https://github.com/ssnangua/ColorTxt" }
            }
          ]
        },
        {
          id: "about-author",
          title: "\u5173\u4E8E\u4F5C\u8005",
          icon: "user-round",
          controls: [],
          info: [
            {
              name: "ozh3272674",
              desc: "GitHub\uFF1A@ozh3272674",
              icon: "circle-user-round",
              link: { label: "GitHub", url: "https://github.com/ozh3272674" }
            }
          ]
        }
      ]
    }
  ];
}
function getByPath(obj, path) {
  return path.split(".").reduce((acc, k) => {
    if (acc && typeof acc === "object" && k in acc) {
      return acc[k];
    }
    return void 0;
  }, obj);
}
function setByPath(obj, path, value) {
  const keys = path.split(".");
  const last = keys.pop();
  if (!last) return false;
  let cur;
  let node = obj;
  for (const k of keys) {
    if (!node || typeof node !== "object") return false;
    cur = node;
    node = cur[k];
  }
  if (!node || typeof node !== "object") return false;
  node[last] = value;
  return true;
}
function optionsFor(c, runtime = {}) {
  if (c.optionsFrom === "modelList") {
    const list = runtime.modelList ?? [];
    const base = list.length > 0 ? list : ["deepseek-chat", "deepseek-reasoner"];
    return base.map((m) => ({ value: m, label: m }));
  }
  return c.options ?? [];
}
var SETTINGS_TABS = buildLayout();
var PALETTE_PATHS = /* @__PURE__ */ new Set(["readerPalette.crossLine"]);

// src/pipeline/chunker.ts
var CUT_TOLERANCE = 0.05;
var PUNCT_TIERS = [
  { name: "\u53F9\u53F7", chars: "\uFF01!" },
  { name: "\u95EE\u53F7", chars: "\uFF1F?" },
  { name: "\u53E5\u53F7", chars: "\u3002" },
  { name: "\u7701\u7565\u53F7", chars: "\u2026" },
  { name: "\u53F3\u5F15\u53F7", chars: '\u201D\u300D\u300F"' },
  { name: "\u7A7A\u683C", chars: " 	\u3000" },
  { name: "\u6362\u884C", chars: "\n" },
  // 兜底档：英文句点，只在前七档全都没命中时启用
  { name: "\u82F1\u6587\u53E5\u70B9", chars: "." }
];
function findCutPoint(text, from, to, target) {
  const span = to - from;
  if (span <= 0) return null;
  const tol = Math.max(1, Math.round(span * CUT_TOLERANCE));
  const lo = Math.max(from + 1, target - tol);
  const hi = Math.min(to, target + tol);
  if (hi <= lo) return null;
  for (const tier of PUNCT_TIERS) {
    let best = null;
    let bestDist = Infinity;
    for (let i = lo; i <= hi; i++) {
      const ch = text[i - 1];
      if (ch === void 0 || !tier.chars.includes(ch)) continue;
      const dist = Math.abs(i - target);
      if (dist < bestDist) {
        bestDist = dist;
        best = i;
      }
    }
    if (best !== null) {
      return {
        at: best,
        tier: tier.name,
        offset: best - target,
        fallback: tier.name === "\u82F1\u6587\u53E5\u70B9"
      };
    }
  }
  return null;
}
function cutByBudget(text, from, to, maxChars) {
  const out = [];
  if (to <= from) return out;
  if (maxChars <= 0) return [{ from, to, hardBreak: false }];
  let cursor = from;
  while (cursor < to) {
    const remain = to - cursor;
    if (remain <= maxChars) {
      out.push({ from: cursor, to, hardBreak: false });
      break;
    }
    const target = cursor + maxChars;
    const cut = findCutPoint(text, cursor, to, target);
    if (cut) {
      out.push({ from: cursor, to: cut.at, hardBreak: false });
      cursor = cut.at;
    } else {
      let end = safeCut(text, Math.max(target, cursor + 1), to);
      if (end <= cursor) end = safeCut(text, cursor + 2, to);
      if (end <= cursor) end = cursor + 1;
      out.push({ from: cursor, to: end, hardBreak: true });
      cursor = end;
    }
  }
  return out;
}
function safeCut(text, end, limit = text.length) {
  if (end <= 0 || end >= limit) return end;
  const prev = text.charCodeAt(end - 1);
  const cur = text.charCodeAt(end);
  const highPrev = prev >= 55296 && prev <= 56319;
  const lowCur = cur >= 56320 && cur <= 57343;
  return highPrev && lowCur ? end - 1 : end;
}

// src/ai/holidays.ts
function range(from, to = from) {
  const out = [];
  const start = Date.UTC(Number(from.slice(0, 4)), Number(from.slice(5, 7)) - 1, Number(from.slice(8, 10)));
  const end = Date.UTC(Number(to.slice(0, 4)), Number(to.slice(5, 7)) - 1, Number(to.slice(8, 10)));
  for (let t = start; t <= end; t += 864e5) {
    const d = new Date(t);
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    const day = String(d.getUTCDate()).padStart(2, "0");
    out.push(`${d.getUTCFullYear()}-${m}-${day}`);
  }
  return out;
}
var HOLIDAYS = {
  2026: {
    issuer: "\u56FD\u52A1\u9662\u529E\u516C\u5385",
    source: "\u5173\u4E8E 2026 \u5E74\u90E8\u5206\u8282\u5047\u65E5\u5B89\u6392\u7684\u901A\u77E5\uFF082025-11-04\uFF09",
    off: [
      // 元旦：1月1日（周四）至3日（周六）放假调休，共3天
      ...range("2026-01-01", "2026-01-03"),
      // 春节：2月15日（农历腊月二十八、周日）至23日（农历正月初七、周一），共9天
      ...range("2026-02-15", "2026-02-23"),
      // 清明节：4月4日（周六）至6日（周一），共3天
      ...range("2026-04-04", "2026-04-06"),
      // 劳动节：5月1日（周五）至5日（周二），共5天
      ...range("2026-05-01", "2026-05-05"),
      // 端午节：6月19日（周五）至21日（周日），共3天
      ...range("2026-06-19", "2026-06-21"),
      // 中秋节：9月25日（周五）至27日（周日），共3天
      ...range("2026-09-25", "2026-09-27"),
      // 国庆节：10月1日（周四）至7日（周三），共7天
      ...range("2026-10-01", "2026-10-07")
    ]
  },
  2027: {
    issuer: "\u56FD\u52A1\u9662\u529E\u516C\u5385",
    source: "\u5173\u4E8E 2027 \u5E74\u90E8\u5206\u8282\u5047\u65E5\u5B89\u6392\u7684\u901A\u77E5\uFF082026-11-05\uFF09",
    off: [
      // 元旦：1月1日（周五）至3日（周日），共3天
      ...range("2027-01-01", "2027-01-03"),
      // 春节：2月5日（农历除夕、周五）至13日（农历正月初八、周六），共9天
      ...range("2027-02-05", "2027-02-13"),
      // 清明节：4月3日（周六）至5日（周一），共3天
      ...range("2027-04-03", "2027-04-05"),
      // 劳动节：5月1日（周六）至5日（周三），共5天
      ...range("2027-05-01", "2027-05-05"),
      // 端午节：6月9日（周三），共1天
      ...range("2027-06-09"),
      // 中秋节：9月15日（周三），共1天
      ...range("2027-09-15"),
      // 国庆节：10月1日（周五）至7日（周四），共7天
      ...range("2027-10-01", "2027-10-07")
    ]
  }
};
var OFF_SET = new Set(Object.values(HOLIDAYS).flatMap((y) => y.off));
function isHoliday(day) {
  return OFF_SET.has(day);
}

// src/pipeline/segment.ts
var CHAPTER_SPLIT_THRESHOLD = 8e3;
var SELECTION_SPLIT_THRESHOLD = 6e3;
var SEGMENT_TARGET_CHARS = 8e3;
function segmentText(input) {
  const { text } = input;
  if (text.length === 0) return [];
  const builtin = input.scope === "selection" ? SELECTION_SPLIT_THRESHOLD : SEGMENT_TARGET_CHARS;
  const threshold = Math.max(1, Math.min(CHAPTER_SPLIT_THRESHOLD * 10, input.targetChars ?? builtin));
  const chapters = (input.chapters ?? []).filter((c) => c.from >= 0 && c.to <= text.length && c.to > c.from);
  if (chapters.length === 0) {
    return text.length <= threshold ? [{ index: 0, from: 0, to: text.length }] : splitByLength(text, 0, text.length, 0, threshold);
  }
  const ranges = [];
  if (chapters[0].from > 0) {
    ranges.push({ from: 0, to: chapters[0].from, title: "" });
  }
  for (let i = 0; i < chapters.length; i++) {
    const start = chapters[i].from;
    const end = i + 1 < chapters.length ? chapters[i + 1].from : text.length;
    ranges.push({ from: start, to: end, title: chapters[i].title });
  }
  const out = [];
  for (const r of ranges) {
    const len = r.to - r.from;
    if (len <= threshold) {
      out.push({ index: out.length, from: r.from, to: r.to, chapterTitle: r.title || void 0 });
    } else {
      for (const seg of splitByLength(text, r.from, r.to, out.length, threshold)) {
        out.push({ ...seg, chapterTitle: r.title || void 0 });
      }
    }
  }
  return out.map((s, i) => ({ ...s, index: i }));
}
function splitByLength(text, from, to, startIndex, target = SEGMENT_TARGET_CHARS) {
  return cutByBudget(text, from, to, target).map((c, i) => ({
    index: startIndex + i,
    from: c.from,
    to: c.to
  }));
}
function chapterSpansOf(text, titles) {
  if (titles.length === 0) return void 0;
  const out = [];
  let cursor = 0;
  for (const title of titles) {
    const at = text.indexOf(title, cursor);
    if (at < 0) continue;
    out.push({ from: at, to: at + title.length, title });
    cursor = at + title.length;
  }
  return out.length > 0 ? out : void 0;
}
var EMPTY_USAGE = { input: 0, cachedInput: 0, output: 0 };
var NO_PRICE = { inputMiss: 0, inputHit: 0, output: 0 };
var PEAK_WINDOWS = [
  [9, 12],
  [14, 18]
];
var BEIJING_OFFSET_MIN = 8 * 60;
function beijingParts(at) {
  const shifted = new Date(at.getTime() + BEIJING_OFFSET_MIN * 6e4);
  const y = shifted.getUTCFullYear();
  const m = String(shifted.getUTCMonth() + 1).padStart(2, "0");
  const d = String(shifted.getUTCDate()).padStart(2, "0");
  return {
    year: y,
    day: `${y}-${m}-${d}`,
    weekday: shifted.getUTCDay(),
    minutes: shifted.getUTCHours() * 60 + shifted.getUTCMinutes()
  };
}
function bandAt(at = /* @__PURE__ */ new Date(), holiday = isHoliday) {
  const p = beijingParts(at);
  if (p.weekday === 0 || p.weekday === 6) return "offPeak";
  if (holiday(p.day)) return "offPeak";
  for (const [from, to] of PEAK_WINDOWS) {
    if (p.minutes >= from * 60 && p.minutes < to * 60) return "peak";
  }
  return "offPeak";
}
function estimateCost(usage, price) {
  const hasOutput = price.output > 0;
  const hasInput = price.inputMiss > 0 || price.inputHit > 0;
  if (!hasOutput || !hasInput) return null;
  const missRate = price.inputMiss > 0 ? price.inputMiss : price.inputHit;
  const hitRate = price.inputHit > 0 ? price.inputHit : price.inputMiss;
  return (usage.input * missRate + usage.cachedInput * hitRate + usage.output * price.output) / 1e6;
}
function estimateTimedCost(usage, priceAt, atMs) {
  const price = priceAt(atMs);
  if (!price) return null;
  return estimateCost(usage, price);
}
function costSymbol(currency) {
  if (currency === "CNY") return "\xA5";
  if (currency === "USD") return "$";
  return `${currency} `;
}
function formatCost(cost, currency = "CNY") {
  if (!Number.isFinite(cost)) return "\u2014";
  const sym = costSymbol(currency);
  if (cost === 0) return `${sym}0`;
  const fixed = cost >= 0.01 ? cost.toFixed(2) : cost.toFixed(4);
  return `${sym}${fixed.replace(/\.?0+$/, "")}`;
}
function describeUsage(usage, price = NO_PRICE) {
  const parts = [`\u8F93\u5165 ${usage.input + usage.cachedInput}`];
  if (usage.cachedInput > 0) parts[0] += `\uFF08\u7F13\u5B58\u547D\u4E2D ${usage.cachedInput}\uFF09`;
  parts.push(`\u8F93\u51FA ${usage.output}`);
  const cost = estimateCost(usage, price);
  if (cost !== null) parts.push(`\u603B\u82B1\u8D39\u7EA6\uFF1A${formatCost(cost)}`);
  return parts.join(" \xB7 ");
}

// src/ai/pricingTable.ts
var BUILTIN_PRICE_TABLE = {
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
var LEGACY_ALIASES = {
  "deepseek-v4-flash": "deepseek-flash",
  "deepseek-v4-flash-vision-exp": "deepseek-flash"
};
function normalizeModelId(model) {
  const s = model.trim().toLowerCase();
  if (!s) return "";
  const slash = s.lastIndexOf("/");
  return slash >= 0 ? s.slice(slash + 1) : s;
}
function findModelPrice(model, table = BUILTIN_PRICE_TABLE) {
  const id = normalizeModelId(model);
  if (!id) return null;
  const resolved = LEGACY_ALIASES[id] ?? id;
  const price = table.models[resolved];
  if (!price) return null;
  return { modelId: resolved, price };
}
function describeTier(tier, currency = "CNY") {
  const sym = costSymbol(currency);
  return `\u672A\u547D\u4E2D ${sym}${tier.inputMiss} \xB7 \u547D\u4E2D ${sym}${tier.inputHit} \xB7 \u8F93\u51FA ${sym}${tier.output}\uFF08\u5143/\u767E\u4E07 tokens\uFF09`;
}

// src/pipeline/usageLedger.ts
var MAX_LEDGER_DAYS = 180;
var MAX_LEDGER_ENTRIES_PER_DAY = 200;
function localDay(d = /* @__PURE__ */ new Date()) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}
function localMonth(d = /* @__PURE__ */ new Date()) {
  return localDay(d).slice(0, 7);
}
function addToLedger(ledger, usage, at = /* @__PURE__ */ new Date()) {
  if (usage.input <= 0 && usage.cachedInput <= 0 && usage.output <= 0) return ledger;
  const key = localDay(at);
  const prev = ledger[key] ?? EMPTY_USAGE;
  const entry = {
    input: usage.input,
    cachedInput: usage.cachedInput,
    output: usage.output,
    at: at.getTime()
  };
  const entries = [...prev.entries ?? [], entry].slice(-MAX_LEDGER_ENTRIES_PER_DAY);
  const next = {
    ...ledger,
    [key]: {
      input: prev.input + usage.input,
      cachedInput: prev.cachedInput + usage.cachedInput,
      output: prev.output + usage.output,
      entries
    }
  };
  const days = Object.keys(next).sort();
  while (days.length > MAX_LEDGER_DAYS) delete next[days.shift()];
  return next;
}
function ledgerEntries(ledger) {
  const out = [];
  for (const [day, u] of Object.entries(ledger)) {
    if (u.entries && u.entries.length > 0) {
      for (const e of u.entries) out.push({ ...e, day, estimated: false });
      continue;
    }
    const [y, m, d] = day.split("-").map(Number);
    out.push({
      at: new Date(y, m - 1, d, 0, 0, 0).getTime(),
      input: u.input,
      cachedInput: u.cachedInput,
      output: u.output,
      day,
      estimated: true
    });
  }
  return out;
}
function untimedUsage(ledger) {
  let acc = { ...EMPTY_USAGE };
  for (const u of Object.values(ledger)) {
    if (hasAnyEntry(u)) continue;
    acc = {
      input: acc.input + u.input,
      cachedInput: acc.cachedInput + u.cachedInput,
      output: acc.output + u.output
    };
  }
  return acc;
}
function hasAnyEntry(u) {
  return Array.isArray(u.entries) && u.entries.length > 0;
}
function sanitizeLedger(raw) {
  const out = {};
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return out;
  const validDays = Object.keys(raw).filter((k) => /^\d{4}-\d{2}-\d{2}$/.test(k) && isRealDay(k)).sort().slice(-MAX_LEDGER_DAYS);
  const validSet = new Set(validDays);
  for (const [dayKey, v] of Object.entries(raw)) {
    if (!validSet.has(dayKey)) continue;
    if (!v || typeof v !== "object") continue;
    const o = v;
    const day = {
      input: nonNeg(o.input),
      cachedInput: nonNeg(o.cachedInput),
      output: nonNeg(o.output)
    };
    const entries = sanitizeEntries(o.entries).slice(-MAX_LEDGER_ENTRIES_PER_DAY);
    if (entries.length > 0) day.entries = entries;
    out[dayKey] = day;
  }
  return out;
}
function sanitizeEntries(raw) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item;
    const at = nonNeg(o.at);
    if (at <= 0) continue;
    const entry = {
      at,
      input: nonNeg(o.input),
      cachedInput: nonNeg(o.cachedInput),
      output: nonNeg(o.output)
    };
    if (entry.input + entry.cachedInput + entry.output === 0) continue;
    out.push(entry);
  }
  return out.sort((a, b) => a.at - b.at);
}
function isRealDay(day) {
  const [y, m, d] = day.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}
function nonNeg(v) {
  return typeof v === "number" && Number.isFinite(v) && v > 0 ? Math.floor(v) : 0;
}

// src/ai/cost.ts
function isManualPriceSet(p) {
  return p.output > 0 && (p.inputMiss > 0 || p.inputHit > 0);
}
function toTokenPrice(m) {
  return {
    peak: { ...m.peak },
    offPeak: { ...m.offPeak }
  };
}
function resolvePrice(opts) {
  const manual = opts.manual;
  if (manual && isManualPriceSet(manual)) {
    return { source: "manual", peak: { ...manual }, offPeak: { ...manual } };
  }
  const table = opts.table ?? BUILTIN_PRICE_TABLE;
  const hit = findModelPrice(opts.model, table);
  if (hit) {
    const { peak, offPeak } = toTokenPrice(hit.price);
    return { source: "auto", modelId: hit.modelId, peak, offPeak, checkedAt: table.checkedAt };
  }
  return {
    source: "none",
    peak: { inputMiss: 0, inputHit: 0, output: 0 },
    offPeak: { inputMiss: 0, inputHit: 0, output: 0 }
  };
}
function priceInBand(price, band) {
  if (price.source === "none") return null;
  return band === "peak" ? price.peak : price.offPeak;
}
function bandOf(at) {
  return bandAt(at, isHoliday);
}
function summarizeCost(ledger, price, opts = {}) {
  const at = opts.at ?? /* @__PURE__ */ new Date();
  const todayKey = localDay(at);
  const monthKey = localMonth(at);
  let today = 0;
  let month = 0;
  let total = 0;
  let tokens = { ...EMPTY_USAGE };
  let entries = 0;
  let priced = 0;
  let unpriced = 0;
  for (const e of ledgerEntries(ledger)) {
    const usage = { input: e.input, cachedInput: e.cachedInput, output: e.output };
    const cost = estimateTimedCost(usage, (ms) => priceInBand(price, bandOf(new Date(ms))), e.at);
    if (cost === null) {
      unpriced += 1;
    } else {
      priced += 1;
      total += cost;
      if (e.day === todayKey) today += cost;
      if (e.day.startsWith(monthKey)) month += cost;
    }
    tokens = {
      input: tokens.input + usage.input,
      cachedInput: tokens.cachedInput + usage.cachedInput,
      output: tokens.output + usage.output
    };
    if (!e.estimated) entries += 1;
  }
  const round = (v) => priced > 0 ? v : null;
  return {
    today: round(today),
    month: round(month),
    total: round(total),
    tokens,
    entries,
    unpriced,
    untimed: untimedUsage(ledger)
  };
}
function currentBand(price, at = /* @__PURE__ */ new Date()) {
  const band = bandOf(at);
  return {
    band,
    label: band === "peak" ? "\u9AD8\u5CF0" : "\u7A7A\u95F2",
    price: priceInBand(price, band)
  };
}
function describePricing(price, at = /* @__PURE__ */ new Date()) {
  const b = currentBand(price, at);
  if (price.source === "none") return "\u672A\u5339\u914D\u5230\u4EF7\u683C\u8868\u91CC\u7684\u6A21\u578B\uFF0C\u4E5F\u672A\u624B\u586B\u5355\u4EF7 \u2014\u2014 \u7B97\u4E0D\u51FA\u91D1\u989D";
  const bandText = `${b.label}\u65F6\u6BB5`;
  if (price.source === "manual") {
    return `\u6309\u624B\u586B\u5355\u4EF7\u8BA1\u65F6\uFF08${bandText}\u4E5F\u7528\u624B\u586B\u4EF7\uFF0C\u4E0D\u533A\u5206\u5CF0\u8C37\uFF09`;
  }
  const p = b.price ?? { inputMiss: 0, inputHit: 0, output: 0 };
  return `\u6309\u5B98\u65B9\u4EF7\u683C\u8868\u81EA\u52A8\u8BA1\u4EF7 \xB7 ${bandText}\uFF1A\u672A\u547D\u4E2D \xA5${p.inputMiss} / \u547D\u4E2D \xA5${p.inputHit} / \u8F93\u51FA \xA5${p.output}\uFF08\u6BCF\u767E\u4E07 Token\uFF09`;
}

// src/settings/keyActions.ts
function redactKey(text, key) {
  const k = key.trim();
  return k.length >= 8 ? text.split(k).join("***") : text;
}
async function checkApiKey(opts) {
  const key = opts.apiKey.trim();
  if (!key) return { ok: false, message: "\u8BF7\u5148\u586B\u5165 API Key" };
  if (!opts.baseUrl.trim()) return { ok: false, message: "\u8BF7\u5148\u586B\u63A5\u53E3\u5730\u5740" };
  let res;
  try {
    res = await opts.fetcher(modelsUrl(opts.baseUrl), {
      method: "GET",
      headers: { Authorization: `Bearer ${key}` },
      body: ""
    });
  } catch (e) {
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
async function fetchModels(opts) {
  const key = opts.apiKey.trim();
  if (!key) return { ok: false, models: [], message: "\u8BF7\u5148\u586B\u5165 API Key \u5E76\u901A\u8FC7\u68C0\u6D4B" };
  let res;
  try {
    res = await opts.fetcher(modelsUrl(opts.baseUrl), {
      method: "GET",
      headers: { Authorization: `Bearer ${key}` },
      body: ""
    });
  } catch (e) {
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
  let payload;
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
function parseModels(payload) {
  const rows = extractRows(payload);
  const ids = rows.map((row) => {
    if (typeof row === "string") return row;
    if (row && typeof row === "object") {
      const o = row;
      for (const field of ["id", "name", "model"]) {
        if (typeof o[field] === "string") return o[field];
      }
    }
    return "";
  }).map((s) => s.trim()).filter((s) => s.length > 0);
  return [...new Set(ids)].sort((a, b) => a.localeCompare(b));
}
function extractRows(payload) {
  if (Array.isArray(payload)) return payload;
  if (!payload || typeof payload !== "object") return [];
  const o = payload;
  for (const field of ["data", "models", "result"]) {
    if (Array.isArray(o[field])) return o[field];
  }
  return [];
}
function modelsUrl(baseUrl) {
  const base = baseUrl.trim().replace(/\/+$/, "");
  if (/\/models$/.test(base)) return base;
  return `${base}/models`;
}

// src/settings/balance.ts
var MAX_BALANCE_HISTORY = 300;
var BALANCE_SOURCE_LABELS = {
  start: "\u6253\u5F00\u65F6",
  quit: "\u5173\u95ED\u65F6",
  manual: "\u624B\u52A8\u5237\u65B0",
  auto: "\u81EA\u52A8\u5237\u65B0"
};
function balanceSourceLabel(source) {
  return BALANCE_SOURCE_LABELS[String(source)] ?? "\u67E5\u8BE2";
}
function roundMoney(v) {
  return Math.round(Number(v) * 100) / 100;
}
function sanitizeBalanceHistory(raw, max = MAX_BALANCE_HISTORY) {
  if (!Array.isArray(raw)) return [];
  const out = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const o = item;
    const atMs = Date.parse(String(o.at ?? ""));
    if (!Number.isFinite(atMs)) continue;
    const source = typeof o.source === "string" && o.source ? o.source : "auto";
    const totalsRaw = o.totals && typeof o.totals === "object" ? o.totals : {};
    const totals = {};
    for (const [cur, v] of Object.entries(totalsRaw)) {
      const curKey = String(cur).trim().toUpperCase();
      if (!curKey) continue;
      const n = typeof v === "number" ? v : Number(v);
      if (!Number.isFinite(n)) continue;
      totals[curKey] = roundMoney(n);
    }
    if (Object.keys(totals).length === 0) continue;
    out.push({ at: new Date(atMs).toISOString(), source, totals });
  }
  out.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  return out.slice(-max);
}
function balanceRecordOf(snapshot, source, atOverride) {
  const at = String(atOverride || snapshot?.updatedAt || (/* @__PURE__ */ new Date()).toISOString());
  const totals = {};
  for (const info of snapshot?.infos ?? []) {
    if (!info || typeof info.currency !== "string" || !info.currency) continue;
    const n = Number(info.total);
    if (!Number.isFinite(n)) continue;
    totals[info.currency.toUpperCase()] = roundMoney(n);
  }
  return { at, source: typeof source === "string" && source ? source : "auto", totals };
}
function appendBalanceRecord(history, snapshot, source, max = MAX_BALANCE_HISTORY) {
  const clean = sanitizeBalanceHistory(history, max);
  const rec = balanceRecordOf(snapshot, source);
  if (Object.keys(rec.totals).length === 0) return clean;
  return [...clean, rec].slice(-max);
}
function computeBalanceUsage(history, now = /* @__PURE__ */ new Date()) {
  const list = sanitizeBalanceHistory(history);
  const today = localDay(now);
  const month = today.slice(0, 7);
  const seen = /* @__PURE__ */ new Set();
  for (const r of list) for (const c of Object.keys(r.totals)) seen.add(c);
  const agg = /* @__PURE__ */ new Map();
  for (const c of seen) agg.set(c, { currency: c, today: 0, month: 0, total: 0 });
  const intervals = [];
  for (let i = 1; i < list.length; i++) {
    const prev = list[i - 1];
    const cur = list[i];
    for (const c of Object.keys(cur.totals)) {
      if (!(c in prev.totals)) continue;
      const a = prev.totals[c];
      const b = cur.totals[c];
      if (!(a > b)) continue;
      const amount = roundMoney(a - b);
      if (!(amount > 0)) continue;
      const day = localDay(new Date(cur.at));
      const x = agg.get(c);
      x.total = roundMoney(x.total + amount);
      if (day === today) x.today = roundMoney(x.today + amount);
      if (day.slice(0, 7) === month) x.month = roundMoney(x.month + amount);
      intervals.push({ currency: c, at: cur.at, day, from: a, to: b, amount });
    }
  }
  return {
    currencies: [...agg.values()],
    intervals,
    records: list.length,
    lastAt: list.length ? list[list.length - 1].at : ""
  };
}
function balanceUrl(baseUrl) {
  let base = baseUrl.trim().replace(/\/+$/, "");
  if (/\/user\/balance$/.test(base)) return base;
  base = base.replace(/\/chat\/completions$/, "");
  base = base.replace(/\/models$/, "");
  base = base.replace(/\/v\d+$/, "");
  return `${base}/user/balance`;
}
async function fetchBalance(opts) {
  const key = opts.apiKey.trim();
  if (!key) return { ok: false, message: "\u8BF7\u5148\u586B\u5165 API Key" };
  if (!opts.baseUrl.trim()) return { ok: false, message: "\u8BF7\u5148\u586B\u63A5\u53E3\u5730\u5740" };
  let res;
  try {
    res = await opts.fetcher(balanceUrl(opts.baseUrl), {
      method: "GET",
      headers: { Authorization: `Bearer ${key}` },
      body: ""
    });
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    return { ok: false, message: `\u4F59\u989D\u67E5\u8BE2\u5931\u8D25\uFF1A${redactKey(msg, key)}` };
  }
  if (res.status === 401 || res.status === 403) {
    return { ok: false, message: `\u5BC6\u94A5\u65E0\u6548\uFF0C\u67E5\u4E0D\u5230\u4F59\u989D\uFF08HTTP ${res.status}\uFF09` };
  }
  if (res.status === 404) {
    return { ok: false, message: "\u8BE5\u5730\u5740\u6CA1\u6709 /user/balance \u63A5\u53E3\uFF0C\u53EA\u6709 DeepSeek \u5B98\u65B9\u63A5\u53E3\u652F\u6301\u4F59\u989D\u67E5\u8BE2" };
  }
  if (res.status < 200 || res.status >= 300) {
    const detail = redactKey((res.text || "").slice(0, 160), key);
    return { ok: false, message: `\u4F59\u989D\u67E5\u8BE2\u5931\u8D25\uFF08HTTP ${res.status}\uFF09${detail ? `\uFF1A${detail}` : ""}` };
  }
  let payload;
  try {
    payload = res.json ? await res.json() : JSON.parse(res.text);
  } catch {
    return { ok: false, message: "\u4F59\u989D\u63A5\u53E3\u8FD4\u56DE\u7684\u4E0D\u662F\u5408\u6CD5 JSON" };
  }
  const parsed = parseBalance(payload, (opts.now ?? /* @__PURE__ */ new Date()).toISOString());
  if (!parsed) return { ok: false, message: "\u4F59\u989D\u63A5\u53E3\u8FD4\u56DE\u91CC\u6CA1\u6709 balance_infos" };
  return { ok: true, snapshot: parsed };
}
function parseBalance(payload, updatedAt) {
  if (!payload || typeof payload !== "object") return null;
  const o = payload;
  const rows = Array.isArray(o.balance_infos) ? o.balance_infos : null;
  if (!rows || rows.length === 0) return null;
  const infos = [];
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const r = row;
    const currency = typeof r.currency === "string" && r.currency ? r.currency.toUpperCase() : "CNY";
    infos.push({
      currency,
      total: numOr02(r.total_balance),
      granted: numOr02(r.granted_balance),
      toppedUp: numOr02(r.topped_up_balance)
    });
  }
  return {
    available: o.is_available !== false,
    infos,
    updatedAt
  };
}
function numOr02(v) {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  if (typeof v === "string") {
    const n = Number(v.trim());
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}
function currencySymbol(currency) {
  if (currency === "CNY") return "\xA5";
  if (currency === "USD") return "$";
  return `${currency} `;
}
function formatBalance(v, currency) {
  if (!Number.isFinite(v)) return "\u2014";
  return `${currencySymbol(currency)}${v.toFixed(2)}`;
}
function formatUpdatedAt(iso) {
  if (!iso) return "\u672A\u5237\u65B0";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "\u672A\u5237\u65B0";
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
}

// src/settings/tab.ts
var obsidian2 = __toESM(require("obsidian"));
function refreshTab(tab) {
  tab.display();
}
var INPUT_DEBOUNCE_MS = 400;
var FormatSettingTab = class extends obsidian2.PluginSettingTab {
  plugin;
  activeTab = DEFAULT_TAB;
  /** 本次 display() 里成功画出的控件数 / 失败的块数，页脚与测试都读它 */
  stats = { controls: 0, failures: 0 };
  /** 正在编辑哪个功能的提示词（null = 没有）；重绘时据此出「编辑中」形态 */
  editingPrompt = null;
  /** 编辑中的草稿（切 tab / 重绘都不丢） */
  editingPromptDraft = null;
  /** 「刷新余额」进行中：按钮置灰 + 文案变「刷新中…」，防止连点打爆接口 */
  balanceBusy = false;
  /** 当前展开着提示词抽屉的功能 key（会话级，不落盘；见 renderPromptDrawer） */
  openPrompts = /* @__PURE__ */ new Set();
  /** 用户显式点过折叠头的分节（只在内存里：描述"动过没有"，不是配置） */
  sectionExplicit = /* @__PURE__ */ new Set();
  /** B-36：文本/密码/文本域输入防抖（避免逐字符整份写盘）。 */
  commitTimers = /* @__PURE__ */ new Map();
  /** 本次 display() 画出的 tab 按钮与面板；「切换到某 tab」时直接复用（不重绘） */
  navEls = [];
  panelEls = [];
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  /**
   * 从工具条跳进来时指定落在哪个 tab。
   *
   * 只记状态、不在这里重绘：调用方紧接着会 openTabById，那一步会跑 display()，
   * 用这里记下的 activeTab 出图。在这里也绘一次等于白绘一遍再被覆盖。
   */
  focusTab(id) {
    this.activeTab = id;
  }
  /**
   * 渲染入口：无条件走 display()。
   *
   * 为什么必须自己接管这一步：
   * Obsidian 1.13+ 的 SettingTab 里，`renderTab()` 是这样判定的——
   *
   *     this.settingItems.length > 0 ? 声明式渲染(this) : refreshTab(this)
   *
   * 也就是说，只要宿主那边把 `settingItems` 变成非空（新框架通过
   * `update()` 从 `getSettingDefinitions()` 取），就会**绕过 display()**，
   * 改去渲染一份我们根本没提供的 definition 列表 → 画出 0 个节点，
   * 页面全白、没有报错、连错误卡都不会有（因为 display() 压根没跑）。
   *
   * 我们这套界面是命令式搭的（大量 createDiv + new Setting），
   * 没有也不打算维护一份等价的声明式定义。所以这里直接把入口钉死：
   * 不管宿主的 `settingItems` 是什么状态，渲染都走 display()。
   *
   * 这个方法在 1.4 的老版本上不存在于基类，定义为普通方法即可——
   * 老版本不会调用它，新版本会覆盖基类同名方法，两边都安全。
   */
  renderTab() {
    const items = this.settingItems;
    diag("tab: renderTab \u88AB\u8C03\u7528", { settingItems: items?.length ?? "n/a" });
    refreshTab(this);
  }
  /**
   * 声明式设置框架的取值口。
   *
   * 返回空数组有两个作用：
   *   1. 明确告诉宿主「本 tab 不用声明式渲染」，配合 renderTab() 的硬接管；
   *   2. 顺手留一条面包屑——它被调用说明宿主确实在走新框架（这是关键分界）。
   */
  getSettingDefinitions() {
    diag("tab: getSettingDefinitions \u88AB\u5F81\u8BE2", {});
    return [];
  }
  display() {
    const { containerEl } = this;
    diag("tab: display \u5F00\u59CB", {
      connected: containerEl.isConnected,
      cls: containerEl.className,
      children: containerEl.children.length
    });
    containerEl.empty();
    containerEl.addClass("cf-settings");
    this.stats = { controls: 0, failures: 0 };
    const tabs = SETTINGS_TABS;
    let nav = [];
    let panels = [];
    this.safe(containerEl, "\u5206\u7C7B\u9009\u9879\u5361", () => {
      const built = this.renderTabs(containerEl, tabs);
      nav = built.nav;
      panels = built.panels;
    });
    this.navEls = nav;
    this.panelEls = panels;
    for (let i = 0; i < panels.length; i++) {
      const panel = panels[i];
      const tab = tabs[i];
      this.safe(panel, `\u300C${tab.title}\u300D\u9875`, () => this.renderPanel(panel, tab));
    }
    this.safe(containerEl, "\u9009\u9879\u5361\u5207\u6362", () => this.activate(nav, panels, this.activeTab));
    this.safe(containerEl, "\u9875\u811A", () => this.renderFoot(containerEl));
    const view = typeof window !== "undefined" && typeof window.getComputedStyle === "function" ? window.getComputedStyle(containerEl) : null;
    diag("tab: display \u7ED3\u675F", {
      children: containerEl.children.length,
      controls: this.stats.controls,
      failures: this.stats.failures,
      h: containerEl.offsetHeight,
      w: containerEl.offsetWidth,
      display: view?.display ?? "n/a",
      visibility: view?.visibility ?? "n/a"
    });
  }
  // ---------------- 护栏 ----------------
  /**
   * 跑一段渲染，出错就画错误卡。
   *
   * 单独抽出来的原因：错误卡自己有出错的可能（比如父元素已经被拆掉），
   * 所以它内部再套一层 try，兜底写成纯文本节点，绝不让护栏本身变成新的崩溃点。
   */
  safe(parent, label, fn) {
    try {
      fn();
      return true;
    } catch (e) {
      this.stats.failures++;
      diag("tab: \u5206\u5757\u6E32\u67D3\u5931\u8D25", { label, error: errText(e) });
      try {
        this.renderError(parent, label, e);
      } catch {
        try {
          parent.createEl("p", { text: `\u3010${label}\u3011\u6E32\u67D3\u5931\u8D25\uFF1A${describe(e)}` });
        } catch {
        }
      }
      return false;
    }
  }
  renderError(parent, label, e) {
    const box = parent.createDiv({ cls: "cf-settings__error" });
    box.createEl("strong", { text: `\u6CA1\u80FD\u753B\u51FA\u6765\uFF1A${label}` });
    box.createEl("p", { cls: "cf-settings__error-msg", text: describe(e) });
    const stack = e instanceof Error ? e.stack ?? "" : "";
    const lines = stack.split("\n").slice(1, 4).join("\n");
    if (lines) box.createEl("pre", { cls: "cf-settings__error-stack", text: lines });
    box.createEl("p", {
      cls: "cf-settings__error-hint",
      text: "\u5176\u4F59\u8BBE\u7F6E\u9879\u4E0D\u53D7\u5F71\u54CD\u3002\u82E5\u8FD9\u4E00\u5757\u53CD\u590D\u51FA\u73B0\uFF0C\u8BF7\u628A\u4E0A\u9762\u51E0\u884C\u8FDE\u540C Obsidian \u7248\u672C\u4E00\u8D77\u56DE\u62A5\u3002"
    });
  }
  // ---------------- tab 条 ----------------
  renderTabs(parent, tabs) {
    const shell = parent.createDiv({ cls: "cf-settings__shell" });
    const bar = shell.createDiv({ cls: "cf-settings__tabs" });
    bar.setAttribute("role", "tablist");
    const body = shell.createDiv({ cls: "cf-settings__body" });
    const nav = [];
    const panels = [];
    for (const tab of tabs) {
      const btn = bar.createEl("button", { cls: "cf-settings__tab" });
      btn.setAttribute("role", "tab");
      btn.setAttribute("id", `cf-tab-${tab.id}`);
      btn.setAttribute("data-tab", tab.id);
      btn.setAttribute("aria-controls", `cf-panel-${tab.id}`);
      btn.setAttribute("tabindex", "-1");
      if (tab.icon) this.iconInto(btn, tab.icon, "cf-icon cf-settings__tab-icon");
      btn.createSpan({ cls: "cf-settings__tab-label", text: tab.title });
      btn.addEventListener("click", () => this.activate(nav, panels, tab.id));
      btn.addEventListener("keydown", (ev) => {
        let next = nav.indexOf(btn);
        if (ev.key === "ArrowRight") next = (next + 1) % nav.length;
        else if (ev.key === "ArrowLeft") next = (next - 1 + nav.length) % nav.length;
        else if (ev.key === "Home") next = 0;
        else if (ev.key === "End") next = nav.length - 1;
        else return;
        ev.preventDefault?.();
        const target = nav[next];
        this.activate(nav, panels, target.getAttribute("data-tab"));
        target.focus?.();
      });
      nav.push(btn);
      const panel = body.createDiv({ cls: "cf-settings__panel" });
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("data-tab", tab.id);
      panel.setAttribute("id", `cf-panel-${tab.id}`);
      panel.setAttribute("aria-labelledby", `cf-tab-${tab.id}`);
      panels.push(panel);
    }
    return { nav, panels };
  }
  activate(nav, panels, id) {
    this.activeTab = id;
    nav.forEach((btn, i) => {
      const isActive = btn.getAttribute("data-tab") === id;
      btn.toggleClass("is-active", isActive);
      btn.setAttribute("aria-selected", isActive ? "true" : "false");
      btn.setAttribute("tabindex", isActive ? "0" : "-1");
      const panel = panels[i];
      if (!panel) return;
      if (isActive) panel.removeAttribute("hidden");
      else panel.setAttribute("hidden", "");
    });
  }
  // ---------------- 图标 / 状态小工具 ----------------
  /** 统一图标入口：只用 Obsidian 导出的 setIcon() + 内置 Lucide 图标；不内联 SVG、不调 addIcon */
  iconInto(parent, icon, cls) {
    let el = parent;
    try {
      el = parent.createSpan({ cls: cls ?? "cf-icon", attr: { "aria-hidden": "true" } });
    } catch {
      el = parent;
    }
    try {
      obsidian2.setIcon(el, icon);
    } catch {
    }
    return el;
  }
  /** 模型连接已就绪：Key 已验证 且 已同意发送范围 */
  isReady() {
    let verified = false;
    try {
      verified = typeof this.plugin.isKeyVerified === "function" ? this.plugin.isKeyVerified() === true : false;
    } catch {
      verified = false;
    }
    return Boolean(verified && this.plugin.settings?.consentAccepted);
  }
  /** 在已画出的 tab 之间切换（不重绘，保留输入焦点与抽屉状态） */
  switchTab(id) {
    if (!id) return;
    if (!this.navEls.some((b) => b.getAttribute("data-tab") === id)) return;
    this.activate(this.navEls, this.panelEls, id);
  }
  // ---------------- 内容 ----------------
  // 原名 renderTab，与基类 1.13+ 的渲染入口同名会互相遮蔽，改名 renderPanel
  renderPanel(panel, tab) {
    if (tab.lead) panel.createEl("p", { cls: "cf-settings__lead", text: tab.lead });
    for (const section of tab.sections) {
      if (section.id === "overview-guide" && this.isReady()) continue;
      this.safe(panel, `\u5206\u8282\u300C${section.title}\u300D`, () => this.renderSection(panel, section));
    }
  }
  renderSection(parent, section) {
    const collapsed = section.collapsible === true && this.isCollapsed(section);
    const bare = section.bare === true;
    const classes = ["cf-group"];
    if (bare) classes.push("cf-group--bare");
    if (collapsed) classes.push("cf-group--collapsed");
    if (section.id === "overview-status" && this.isReady()) classes.push("cf-group--ok");
    const card = parent.createDiv({ cls: classes.join(" "), attr: { "data-section": section.id } });
    if (!bare) {
      if (section.collapsible) this.renderSectionHead(card, section);
      else this.renderHeading(card, section);
    }
    if (collapsed) return;
    const bodyEl = card.createDiv({ cls: "cf-group__body" });
    if (section.desc) bodyEl.createEl("p", { cls: "cf-group__desc", text: section.desc });
    if (section.custom) {
      this.safe(bodyEl, `\u533A\u5757\u300C${section.title}\u300D`, () => this.renderCustom(bodyEl, section.custom));
      return;
    }
    for (const panel2 of section.panels ?? []) {
      this.safe(bodyEl, `\u9762\u677F\u300C${panel2}\u300D`, () => {
        if (panel2 === "cost-balance") this.renderCostPanel(bodyEl);
        else if (panel2 === "balance-usage") this.renderBalanceUsage(bodyEl);
      });
    }
    const controls = section.controls ?? [];
    const hasInfo = (section.info ?? []).length > 0 || Boolean(section.pending && section.pending.length > 0);
    if (controls.length === 0 && (section.panels ?? []).length > 0 && !hasInfo) return;
    const list = bodyEl.createDiv({ cls: "cf-group__controls" });
    for (let i = 0; i < controls.length; i++) {
      const control = controls[i];
      if (control.kind === "prompt") continue;
      this.safe(list, `\u8BBE\u7F6E\u9879\u300C${control.name}\u300D`, () => this.renderControl(list, control, controls[i + 1]));
    }
    for (const row of section.info ?? []) {
      this.safe(list, `\u5C55\u793A\u9879\u300C${row.name}\u300D`, () => this.renderInfoRow(list, row));
    }
    if (section.pending && section.pending.length > 0) {
      bodyEl.createEl("p", {
        cls: "cf-group__pending",
        text: `\u5DF2\u5F52\u5165\u672C\u7C7B\u3001\u5C1A\u672A\u63A5\u7EBF\uFF1A${section.pending.join("\u3001")}\u3002\u5B83\u4EEC\u4E0D\u4F1A\u51FA\u73B0\u5728\u5DE5\u5177\u6761\u4E0A\uFF0C\u7B49\u63A5\u7EBF\u540E\u81EA\u52A8\u51FA\u73B0\u3002`
      });
    }
  }
  /** 非折叠分节标题：用 Obsidian 原生 Setting.setHeading()（官方 Settings 文档写法） */
  renderHeading(card, section) {
    const heading = new obsidian2.Setting(card).setName(section.title).setHeading();
    heading?.settingEl?.addClass?.("cf-group__heading");
    const host = heading?.nameEl ?? heading?.settingEl;
    if (section.icon && host) {
      const ic = this.iconInto(host, section.icon, "cf-icon cf-group__icon");
      try {
        if (ic && typeof host.prepend === "function") host.prepend(ic);
      } catch {
      }
    }
  }
  /**
   * 可折叠分节的标题行：整行是一个按钮；chevron 用 setIcon() 注入 Obsidian 内置 Lucide 图标。
   * aria-expanded 同步写在按钮上，键盘与读屏才知道当前是开是合。
   */
  renderSectionHead(card, section) {
    const collapsed = this.isCollapsed(section);
    const head = card.createEl("button", { cls: "cf-group__head" });
    head.setAttribute("type", "button");
    head.setAttribute("aria-expanded", collapsed ? "false" : "true");
    this.iconInto(head, collapsed ? "chevron-right" : "chevron-down", "cf-icon cf-group__chevron");
    if (section.icon) this.iconInto(head, section.icon, "cf-icon");
    const title = head.createSpan({ cls: "cf-group__title" });
    title.setText(section.title);
    if (collapsed && section.summary) {
      head.createSpan({ cls: "cf-group__summary", text: section.summary });
    }
    head.addEventListener("click", () => this.toggleSection(section, this.isCollapsed(section)));
  }
  /**
   * 分节 id 是否处于收起态。
   *
   * 判据：**用户有没有显式选过**。
   *   选过 → 以 `sectionCollapsed` 里的记录为准（在数组里 = 收起）；
   *   没选过 → 用分节的 `defaultCollapsed`（AI 组默认收起）。
   * 「选过哪些分节」记在内存 `chosen`（`sectionExplicit`）：它描述
   * "用户动过没有"，不是配置，所以不落盘。
   *
   * 不能用「数组为空 = 全展开」：用户把默认收起的 AI 组手动展开后，
   * 数组也是空，重开设置页又会被默认值收回去；反过来，「选了收起」
   * 与「没选过」在空数组上也无从区分。故显式列表单独记。
   */
  isCollapsed(section) {
    if (!this.sectionExplicit.has(section.id)) return section.defaultCollapsed === true;
    return (this.plugin.settings.sectionCollapsed ?? []).includes(section.id);
  }
  /**
   * 收起 / 展开一个分节：以当前显示状态取反，并落盘记住。
   * `collapsed` 由调用方给（点击时用 `isCollapsed` 的当前值）；
   * 判「点过没有」看的是 `sectionExplicit`，重算不会把两种语义混为一谈。
   */
  toggleSection(section, collapsed) {
    const cur = this.plugin.settings.sectionCollapsed ?? [];
    const next = collapsed ? cur.filter((x) => x !== section.id) : [...cur, section.id];
    this.sectionExplicit.add(section.id);
    if (!collapsed) {
      for (const control of section.controls) {
        if (control.kind === "prompt" && control.promptKey) this.openPrompts.delete(control.promptKey);
      }
    }
    this.plugin.settings.sectionCollapsed = next;
    refreshTab(this);
    void this.plugin.saveSettings().catch((e) => {
      new obsidian2.Notice(`\u6298\u53E0\u72B6\u6001\u672A\u80FD\u4FDD\u5B58\uFF1A${errText(e)}`);
      diag(`\u8BB0\u4F4F\u5206\u7EC4\u300C${section.id}\u300D\u6298\u53E0\u72B6\u6001\u5931\u8D25\uFF1A${errText(e)}`);
    });
  }
  // ---------------- 概览页区块 ----------------
  renderCustom(parent, name) {
    switch (name) {
      case "overview-guide":
        this.renderOverviewGuide(parent);
        return;
      case "overview-status":
        this.renderOverviewStatus(parent);
        return;
      case "overview-cost":
        this.renderOverviewCost(parent);
        return;
      case "overview-shortcuts":
        this.renderOverviewShortcuts(parent);
        return;
      case "about-hero":
        this.renderAboutHero(parent);
        return;
      default:
        return;
    }
  }
  /**
   * 「关于」页顶部（参考图片排版规律）：
   *   第一行：插件名 + 版本号徽标；
   *   第二行：一句插件介绍；
   *   第三行：快捷入口（检查更新 / GitHub 仓库 / 使用文档 / 问题反馈）；
   * 链接未填时保留元素并标注「待补充」，点击给出提示，不留死链。
   */
  renderAboutHero(parent) {
    const version = readVersion(this.plugin);
    const wrap = parent.createDiv({ cls: "cf-about" });
    const head = wrap.createDiv({ cls: "cf-about__head" });
    head.createDiv({ cls: "cf-about__name", text: "color-format" });
    head.createSpan({ cls: "cf-about__version", text: `v${version}` });
    const intro = String(this.plugin.manifest?.description ?? "").trim() || ABOUT_INTRO;
    wrap.createEl("p", { cls: "cf-about__intro", text: intro });
    const links = wrap.createDiv({ cls: "cf-about__links" });
    const pending = [];
    for (const item of ABOUT_LINKS) {
      const url = String(item.url ?? "").trim();
      const hasUrl = url !== "";
      if (!hasUrl) pending.push(item.label);
      const btn = links.createEl("button", {
        cls: `cf-about__link${hasUrl ? "" : " is-pending"}`,
        attr: { type: "button", ...hasUrl ? {} : { "aria-disabled": "true" } }
      });
      this.iconInto(btn, item.icon, "cf-icon");
      btn.createSpan({ text: item.label });
      btn.title = hasUrl ? url : "\u94FE\u63A5\u5F85\u8865\u5145";
      btn.addEventListener("click", () => {
        if (!hasUrl) {
          new obsidian2.Notice(`\u300C${item.label}\u300D\u94FE\u63A5\u5F85\u8865\u5145`);
          return;
        }
        try {
          window.open(url, "_blank", "noopener,noreferrer");
        } catch {
        }
      });
    }
    if (pending.length > 0) {
      const hint = wrap.createDiv({ cls: "cf-about__hint" });
      this.iconInto(hint, "circle-help", "cf-icon");
      hint.createSpan({ text: `\u5F85\u8865\u5145\u94FE\u63A5\uFF1A${pending.join("\u3001")}\uFF08\u586B\u5199\u540E\u70B9\u51FB\u5373\u53EF\u6253\u5F00\uFF09\u3002` });
    }
  }
  renderOverviewGuide(parent) {
    const wrap = parent.createDiv({ cls: "cf-guide" });
    const steps = [
      { icon: "key-round", text: "\u586B\u5199\u63A5\u53E3\u5730\u5740\u3001API Key \u4E0E\u6A21\u578B\u540D", btn: "\u53BB\u586B\u5199", tab: "ai" },
      { icon: "send", text: "\u52FE\u9009\u300C\u2461 \u53D1\u9001\u786E\u8BA4\u300D", btn: "\u53BB\u786E\u8BA4", tab: "ai" },
      { icon: "align-left", text: "\u53BB\u300C\u6392\u7248\u300D\u6216\u300C\u4E0A\u8272\u300D\u4F7F\u7528", btn: "\u53BB\u6392\u7248", tab: "typeset" }
    ];
    steps.forEach((s, i) => {
      const row = wrap.createDiv({ cls: "cf-guide__row" });
      row.createSpan({ cls: "cf-guide__num", text: String(i + 1) });
      this.iconInto(row, s.icon, "cf-icon");
      row.createSpan({ cls: "cf-guide__text", text: s.text });
      const btn = row.createEl("button", { cls: "cf-guide__btn", attr: { type: "button" } });
      btn.setText ? btn.setText(s.btn) : btn.textContent = s.btn;
      btn.addEventListener("click", () => this.switchTab(s.tab));
    });
  }
  renderOverviewStatus(parent) {
    const verified = typeof this.plugin.isKeyVerified === "function" && this.plugin.isKeyVerified() === true;
    const consent = this.plugin.settings?.consentAccepted === true;
    const modelName = String(this.plugin.settings?.model?.model ?? "");
    const wrap = parent.createDiv({ cls: "cf-status" });
    const items = [
      { ok: verified, label: "\u6A21\u578B\u8FDE\u63A5", value: verified ? `\u5DF2\u8FDE\u63A5 \xB7 ${modelName}` : "\u672A\u914D\u7F6E" },
      { ok: verified, label: "API Key", value: verified ? "\u5DF2\u4FDD\u5B58" : "\u672A\u4FDD\u5B58" },
      { ok: consent, label: "\u53D1\u9001\u786E\u8BA4", value: consent ? "\u5DF2\u540C\u610F" : "\u672A\u786E\u8BA4" }
    ];
    for (const it of items) {
      const box = wrap.createDiv({ cls: "cf-status__item" + (it.ok ? " is-ok" : "") });
      this.iconInto(box, it.ok ? "check" : "info", "cf-icon");
      box.createSpan({ cls: "cf-status__label", text: it.label });
      box.createSpan({ cls: "cf-status__value", text: it.value });
    }
  }
  renderOverviewCost(parent) {
    const settings = this.plugin.settings;
    const price = resolvePrice({ model: settings.model.model, manual: settings.tokenPrice });
    const summary = summarizeCost(this.plugin.usageLedger ?? {}, price);
    const wrap = parent.createDiv({ cls: "cf-cost cf-cost--summary" });
    const row = wrap.createDiv({ cls: "cf-cost__row" });
    const cells = [
      { label: "\u4ECA\u65E5\u82B1\u8D39", cost: summary.today },
      { label: "\u672C\u6708\u82B1\u8D39", cost: summary.month }
    ];
    for (const cell of cells) {
      const box = row.createDiv({ cls: "cf-cost__cell" });
      box.createDiv({ cls: "cf-cost__label", text: cell.label });
      box.createDiv({
        cls: "cf-cost__value",
        text: cell.cost === null ? summary.tokens.input + summary.tokens.cachedInput + summary.tokens.output > 0 ? "\u7B97\u4E0D\u51FA" : "\xA50" : formatCost(cell.cost)
      });
    }
    const snap = this.plugin.lastBalance;
    const bal = wrap.createDiv({ cls: "cf-cost__summary-balance" });
    const head = bal.createDiv({ cls: "cf-cost__balance-head" });
    head.createSpan({ text: "\u5B98\u65B9\u8D26\u6237\u4F59\u989D" });
    head.createSpan({ cls: "cf-cost__updated", text: `\u66F4\u65B0\u65F6\u95F4\uFF1A${formatUpdatedAt(snap?.updatedAt ?? "")}` });
    const valText = snap && snap.infos && snap.infos.length > 0 ? snap.infos.map((info) => formatBalance(info.total, info.currency)).join(" \xB7 ") : "\u672A\u67E5\u8BE2";
    bal.createDiv({ cls: "cf-cost__value", text: valText });
    const refresh = bal.createEl("button", { cls: "cf-cost__refresh", attr: { type: "button" } });
    this.iconInto(refresh, "refresh-cw", "cf-icon");
    refresh.createSpan({ text: this.balanceBusy ? "\u5237\u65B0\u4E2D\u2026" : "\u5237\u65B0\u4F59\u989D" });
    refresh.setAttribute("aria-label", "\u5411\u5B98\u65B9\u63A5\u53E3\u67E5\u8BE2\u4E00\u6B21\u8D26\u6237\u4F59\u989D");
    refresh.title = "\u5411\u5B98\u65B9\u63A5\u53E3\u67E5\u8BE2\u4E00\u6B21\u8D26\u6237\u4F59\u989D";
    if (this.balanceBusy) refresh.disabled = true;
    else refresh.addEventListener("click", () => void this.onRefreshBalance());
    const usage = computeBalanceUsage(this.plugin.balanceHistory ?? [], /* @__PURE__ */ new Date());
    if (usage.currencies.length > 0) {
      const line = wrap.createDiv({ cls: "cf-cost__usage" });
      line.createSpan({ cls: "cf-cost__label", text: "\u4F59\u989D\u63A8\u7B97\u7528\u91CF\uFF08\u4EC5\u4F9B\u53C2\u8003\uFF09" });
      for (const cur of usage.currencies) {
        line.createSpan({
          cls: "cf-cost__usage-item",
          text: `${cur.currency} \u4ECA\u65E5 ${formatBalance(cur.today, cur.currency)} \xB7 \u672C\u6708 ${formatBalance(cur.month, cur.currency)}`
        });
      }
    }
  }
  /** 「模型与费用 › 用量记录」里的动态区块：余额推算用量 + 最近余额记录 */
  renderBalanceUsage(parent) {
    const history = this.plugin.balanceHistory ?? [];
    const usage = computeBalanceUsage(history, /* @__PURE__ */ new Date());
    const wrap = parent.createDiv({ cls: "cf-usage" });
    if (!history.length) {
      wrap.createDiv({
        cls: "cf-usage__empty",
        text: "\u8FD8\u6CA1\u6709\u4F59\u989D\u8BB0\u5F55\u3002\u5F00\u542F\u542F\u52A8 / \u5173\u95ED\u65F6\u67E5\u8BE2\uFF0C\u6216\u70B9\u300C\u5237\u65B0\u4F59\u989D\u300D\u540E\u4F1A\u81EA\u52A8\u8BB0\u5F55\u3002"
      });
      return;
    }
    if (usage.currencies.length === 0) {
      wrap.createDiv({ cls: "cf-usage__empty", text: "\u8BB0\u5F55\u91CC\u6CA1\u6709\u53EF\u7528\u7684\u4F59\u989D\u6570\u5B57\u3002" });
      return;
    }
    const stats = wrap.createDiv({ cls: "cf-usage__stats" });
    for (const cur of usage.currencies) {
      const box = stats.createDiv({ cls: "cf-usage__cell" });
      box.createDiv({ cls: "cf-cost__label", text: `${cur.currency} \xB7 \u4F59\u989D\u63A8\u7B97\u7528\u91CF` });
      const vals = box.createDiv({ cls: "cf-usage__values" });
      vals.createSpan({ text: `\u4ECA\u65E5 ${formatBalance(cur.today, cur.currency)}` });
      vals.createSpan({ text: `\u672C\u6708 ${formatBalance(cur.month, cur.currency)}` });
      vals.createSpan({ text: `\u7D2F\u8BA1 ${formatBalance(cur.total, cur.currency)}` });
    }
    const recent = history.slice(-6).reverse();
    const list = wrap.createDiv({ cls: "cf-usage__records" });
    list.createDiv({ cls: "cf-usage__records-title", text: `\u6700\u8FD1\u4F59\u989D\u8BB0\u5F55\uFF08\u5171 ${history.length} \u6761\uFF09` });
    for (const rec of recent) {
      const row = list.createDiv({ cls: "cf-usage__record" });
      row.createSpan({ cls: "cf-usage__time", text: formatUpdatedAt(rec.at) });
      row.createSpan({ cls: "cf-usage__source", text: balanceSourceLabel(rec.source) });
      const totals = Object.keys(rec.totals ?? {}).map((c) => formatBalance(rec.totals[c], c)).join(" \xB7 ");
      row.createSpan({ cls: "cf-usage__totals", text: totals });
    }
  }
  renderOverviewShortcuts(parent) {
    const row = parent.createDiv({ cls: "cf-shortcuts" });
    const add = (label, icon, fn) => {
      const b = row.createEl("button", { cls: "cf-shortcut", attr: { type: "button" } });
      this.iconInto(b, icon, "cf-icon");
      b.createSpan({ text: label });
      b.addEventListener("click", fn);
    };
    add("\u7F16\u8F91\u6392\u7248\u8BBE\u7F6E", "align-left", () => this.switchTab("typeset"));
    add("\u6253\u5F00\u4E0A\u8272\u9762\u677F", "palette", () => {
      try {
        this.app?.setting?.close?.();
      } catch {
      }
      try {
        void this.plugin.openPreview?.();
      } catch {
      }
    });
    add("\u6A21\u578B\u4E0E\u8D39\u7528", "key-round", () => this.switchTab("ai"));
  }
  /**
   * 花费与余额面板（模型与费用页）。
   *
   * 数据三来源，各自的「可信度」不同，界面上必须分开说：
   *   1. 今日 / 本月 / 累计花费 —— 本地账本按天累加，**按单价估算**，
   *      单价没填就算不出金额（显示「未设置单价」而不是 0）；
   *   2. 余额 —— 官方接口返回的真实数字，带上次成功刷新的时间；
   *   3. 余额里的「剩余 / 赠送 / 充值」—— 官方口径 total = granted + toppedUp。
   *
   * 从不编数据：账本为空显示 0 花费（真实），余额从没查过显示「未查询」而不是 ¥0。
   */
  renderCostPanel(parent) {
    const settings = this.plugin.settings;
    const price = resolvePrice({ model: settings.model.model, manual: settings.tokenPrice });
    const summary = summarizeCost(this.plugin.usageLedger ?? {}, price);
    const card = parent.createDiv({ cls: "cf-cost" });
    const row = card.createDiv({ cls: "cf-cost__row" });
    const cells = [
      { label: "\u4ECA\u65E5\u82B1\u8D39", cost: summary.today, usage: summary.tokens },
      { label: "\u672C\u6708\u82B1\u8D39", cost: summary.month, usage: summary.tokens },
      {
        label: "\u603B\u5171\u82B1\u8D39",
        cost: summary.total,
        usage: summary.tokens,
        hint: summary.entries > 0 ? `\u5171 ${summary.entries} \u6B21\u8BB0\u5F55` : "\u8FD8\u6CA1\u6709\u8BB0\u5F55"
      }
    ];
    for (const cell of cells) {
      const box = row.createDiv({ cls: "cf-cost__cell" });
      box.createDiv({ cls: "cf-cost__label", text: cell.label });
      box.createDiv({
        cls: "cf-cost__value",
        text: cell.cost === null ? summary.tokens.input + summary.tokens.cachedInput + summary.tokens.output > 0 ? "\u7B97\u4E0D\u51FA" : "\xA50" : formatCost(cell.cost)
      });
      box.createDiv({
        cls: "cf-cost__hint",
        text: `\u8F93\u5165 ${cell.usage.input}\uFF08\u547D\u4E2D ${cell.usage.cachedInput}\uFF09 \xB7 \u8F93\u51FA ${cell.usage.output}`
      });
      if (cell.hint) box.createDiv({ cls: "cf-cost__hint", text: cell.hint });
    }
    if (summary.unpriced && summary.unpriced > 0) {
      card.createDiv({
        cls: "cf-cost__warn",
        text: `${summary.unpriced} \u6761\u8BB0\u5F55\u6CA1\u6709\u53EF\u7528\u5355\u4EF7\uFF0C\u672A\u8BA1\u5165\u91D1\u989D\uFF08\u89C1\u4E0B\u65B9\u300C\u5355\u4EF7\u6765\u6E90\u300D\uFF09\u3002`
      });
    }
    if (summary.untimed && summary.untimed.input + summary.untimed.cachedInput + summary.untimed.output > 0) {
      card.createDiv({
        cls: "cf-cost__warn",
        text: "\u90E8\u5206\u65E9\u671F\u8BB0\u5F55\u6CA1\u6709\u65F6\u523B\uFF0C\u6309\u5F53\u5929 0 \u70B9\uFF08\u7A7A\u95F2\u4EF7\uFF09\u4F30\u7B97\uFF0C\u91D1\u989D\u53EF\u80FD\u504F\u4F4E\u3002"
      });
    }
    const priceBox = card.createDiv({ cls: "cf-cost__price" });
    const priceHead = priceBox.createDiv({ cls: "cf-cost__price-head" });
    priceHead.createSpan({ text: "\u5355\u4EF7\u6765\u6E90" });
    priceHead.createSpan({
      cls: `cf-cost__source cf-cost__source--${price.source}`,
      text: price.source === "auto" ? "\u81EA\u52A8\u5339\u914D" : price.source === "manual" ? "\u624B\u5DE5\u8986\u76D6" : "\u672A\u5339\u914D"
    });
    const b = currentBand(price);
    priceBox.createDiv({ cls: "cf-cost__price-line", text: describePricing(price) });
    const tierHost = priceBox.createDiv({ cls: "cf-cost__tiers" });
    if (price.source !== "none") {
      const rows = [
        { label: "\u9AD8\u5CF0", tier: price.peak, on: b.band === "peak" && price.source === "auto" },
        { label: "\u7A7A\u95F2", tier: price.offPeak, on: b.band === "offPeak" && price.source === "auto" }
      ];
      for (const row2 of rows) {
        const line = tierHost.createDiv({ cls: "cf-cost__tier" + (row2.on ? " cf-cost__tier--now" : "") });
        line.createSpan({ cls: "cf-cost__tier-name", text: row2.label });
        line.createSpan({ cls: "cf-cost__tier-price", text: describeTier(row2.tier) });
        if (row2.on) line.createSpan({ cls: "cf-cost__tier-now", text: "\u5F53\u524D" });
      }
    }
    priceBox.createDiv({
      cls: "cf-cost__price-note",
      text: price.source === "auto" && price.checkedAt ? `\u4EF7\u683C\u8868\u6838\u5BF9\u4E8E ${price.checkedAt} \xB7 \u5B98\u65B9\u89C4\u5219\uFF1A\u5DE5\u4F5C\u65E5 9\u201312\u300114\u201318 \u70B9\u4E3A\u9AD8\u5CF0\uFF0C\u5468\u672B\u4E0E\u6CD5\u5B9A\u8282\u5047\u65E5\u5168\u5929\u7A7A\u95F2` : price.source === "manual" ? "\u624B\u5DE5\u586B\u5199\u7684\u5355\u4EF7\u4E0D\u533A\u5206\u5CF0\u8C37\uFF1B\u6E05\u7A7A\u4E3A 0 \u5373\u56DE\u5230\u81EA\u52A8\u5339\u914D" : `\u5F53\u524D\u6A21\u578B\u300C${settings.model.model}\u300D\u4E0D\u5728\u5185\u7F6E\u4EF7\u683C\u8868\u91CC\u3002\u53EF\u5728\u4E0B\u65B9\u586B\u5199\u5355\u4EF7\uFF0C\u6216\u6539\u7528\u5B98\u65B9\u6A21\u578B\u540D`
    });
    const bal = card.createDiv({ cls: "cf-cost__balance" });
    const head = bal.createDiv({ cls: "cf-cost__balance-head" });
    head.createSpan({ text: "\u5B98\u65B9\u8D26\u6237\u4F59\u989D" });
    head.createSpan({
      cls: "cf-cost__updated",
      text: `\u66F4\u65B0\u65F6\u95F4\uFF1A${formatUpdatedAt(this.plugin.lastBalance?.updatedAt ?? "")}`
    });
    const refresh = bal.createEl("button", { cls: "cf-cost__refresh", attr: { type: "button" } });
    this.iconInto(refresh, "refresh-cw", "cf-icon");
    refresh.createSpan({ text: this.balanceBusy ? "\u5237\u65B0\u4E2D\u2026" : "\u5237\u65B0\u4F59\u989D" });
    refresh.setAttribute("aria-label", "\u5411\u5B98\u65B9\u63A5\u53E3\u67E5\u8BE2\u4E00\u6B21\u8D26\u6237\u4F59\u989D");
    refresh.title = "\u5411\u5B98\u65B9\u63A5\u53E3\u67E5\u8BE2\u4E00\u6B21\u8D26\u6237\u4F59\u989D";
    if (this.balanceBusy) {
      refresh.disabled = true;
    } else {
      refresh.addEventListener("click", () => {
        void this.onRefreshBalance();
      });
    }
    const snap = this.plugin.lastBalance;
    if (!snap) {
      bal.createDiv({ cls: "cf-cost__empty", text: "\u8FD8\u6CA1\u67E5\u8BE2\u8FC7\u3002\u70B9\u4E0A\u9762\u300C\u5237\u65B0\u4F59\u989D\u300D\u5411\u5B98\u65B9\u63A5\u53E3\u53D6\u4E00\u6B21\u3002" });
    } else if (snap.infos.length === 0) {
      bal.createDiv({ cls: "cf-cost__empty", text: "\u63A5\u53E3\u8FD4\u56DE\u91CC\u6CA1\u6709\u4F59\u989D\u660E\u7EC6\u3002" });
    } else {
      const grid = bal.createDiv({ cls: "cf-cost__row" });
      for (const info of snap.infos) {
        const box = grid.createDiv({ cls: "cf-cost__cell" });
        box.createDiv({ cls: "cf-cost__label", text: `\u5269\u4F59\uFF08${info.currency}\uFF09` });
        box.createDiv({ cls: "cf-cost__value", text: formatBalance(info.total, info.currency) });
        box.createDiv({
          cls: "cf-cost__hint",
          text: `\u8D60\u9001 ${formatBalance(info.granted, info.currency)} \xB7 \u5145\u503C ${formatBalance(info.toppedUp, info.currency)}`
        });
      }
      if (!snap.available) {
        bal.createDiv({ cls: "cf-cost__warn", text: "\u8D26\u6237\u5F53\u524D\u4E0D\u53EF\u7528\u4E8E API \u8C03\u7528\uFF08\u4F59\u989D\u4E0D\u8DB3\u6216\u88AB\u9650\u5236\uFF09\u3002" });
      }
    }
  }
  /**
   * 点击「刷新余额」。
   *
   * 三件事必须做对：
   *   1. 置忙、出提示、重绘——用户点了必须立刻看到「在转」；
   *   2. 无论成功失败都要收尾（finally 清 busy），否则按钮永久禁用；
   *   3. 失败也重绘——「更新时间」必须保持真实的旧时间，不能因为失败就抹掉。
   */
  async onRefreshBalance() {
    if (this.balanceBusy) return;
    this.balanceBusy = true;
    refreshTab(this);
    try {
      const res = await this.plugin.refreshBalance();
      new obsidian2.Notice(res.message);
    } catch (e) {
      diag("\u8BBE\u7F6E\u9875\u5237\u65B0\u4F59\u989D\u5931\u8D25", { err: errText(e) });
      new obsidian2.Notice(`\u5237\u65B0\u4F59\u989D\u5931\u8D25\uFF1A${errText(e)}`);
    } finally {
      this.balanceBusy = false;
      refreshTab(this);
    }
  }
  /**
   * 渲染一条只读展示行（关于页用）。
   *
   * 用原生 Setting 而不是手搓 DOM：这样它与其他设置行**同一套间距与对齐**，
   * 「关于」页不会看起来像另一个插件的界面。
   * 有 link 时在右侧放按钮；url 为空表示占位（渲染成禁用态，样式完整但点不动）。
   */
  renderInfoRow(parent, row) {
    const setting = new obsidian2.Setting(parent).setName(row.name);
    if (row.desc) setting.setDesc(String(row.desc).replace("{version}", readVersion(this.plugin)));
    if (row.icon || row.badge) {
      setting.settingEl?.addClass?.("cf-info-row");
      const host = setting.nameEl;
      if (host) {
        if (row.icon) {
          const ic = this.iconInto(host, row.icon, "cf-icon cf-info-row__icon");
          try {
            if (ic && typeof host.prepend === "function") host.prepend(ic);
          } catch {
          }
        }
        if (row.badge) {
          const badge = host.createSpan({ cls: "cf-info-badge" });
          if (row.badge.icon) this.iconInto(badge, row.badge.icon, "cf-icon");
          badge.createSpan({ text: row.badge.label });
        }
      }
    }
    if (!row.link) return;
    const { label, url } = row.link;
    if (!url) return;
    setting.addButton((b) => {
      b.setButtonText(label);
      if (typeof b.setIcon === "function") b.setIcon("external-link");
      b.setTooltip(url);
      b.onClick(() => window.open(url, "_blank", "noopener,noreferrer"));
    });
  }
  renderControl(parent, spec, prompt) {
    const current = this.valueOf(spec.path);
    const block = prompt ? parent.createDiv({ cls: "cf-prompt-block" }) : null;
    const row = new obsidian2.Setting(block ?? parent).setName(spec.name);
    if (block) row.settingEl.addClass("cf-prompt-block__head");
    if (spec.kind === "textarea" || spec.kind === "prompt") row.settingEl.addClass("cf-setting--stacked");
    if (spec.risk && row.nameEl) this.renderRiskBadge(row.nameEl, spec.risk);
    if (spec.desc) row.setDesc(spec.desc);
    const locked = spec.readOnlyWhenVerified === true && this.plugin.isKeyVerified();
    switch (spec.kind) {
      case "toggle": {
        row.addToggle((t) => {
          t.setValue(Boolean(current));
          t.onChange(async (v) => {
            await this.commit(spec, v);
          });
        });
        break;
      }
      case "dropdown":
        row.addDropdown(
          (d) => d.addOptions(
            Object.fromEntries(
              optionsFor(spec, { modelList: this.plugin.settings.model.modelList }).map((o) => [o.value, o.label])
            )
          ).setValue(String(current)).onChange(async (v) => {
            await this.commit(spec, v);
          })
        );
        break;
      case "state": {
        const featureKey = spec.featureKey;
        const curState = featureStateOf(this.plugin.settings, featureKey);
        row.addDropdown((d) => {
          d.addOptions(Object.fromEntries(FEATURE_STATES.map((o) => [o.value, o.label])));
          d.setValue(curState);
          d.onChange(async (v) => {
            const next = applyFeatureState(this.plugin.settings, featureKey, String(v));
            this.plugin.settings.features = next.features;
            this.plugin.settings.oneClickPicks = next.oneClickPicks;
            await this.plugin.saveSettings();
            this.applyAfter(spec);
          });
        });
        break;
      }
      case "number":
        row.addText((t) => {
          t.inputEl.type = "number";
          if (spec.min !== void 0) t.inputEl.min = String(spec.min);
          if (spec.max !== void 0) t.inputEl.max = String(spec.max);
          if (spec.step !== void 0) t.inputEl.step = String(spec.step);
          t.setValue(String(current)).onChange(async (v) => {
            const n = normalizeNumberInput(spec, v);
            if (n === null) return;
            await this.commit(spec, n);
          });
        });
        break;
      case "prompt": {
        this.renderPromptControl(row, spec);
        break;
      }
      case "textarea": {
        row.addTextArea((t) => {
          if (spec.placeholder) t.setPlaceholder(spec.placeholder);
          t.inputEl.rows = spec.rows ?? 6;
          t.setValue(String(current ?? "")).onChange((v) => {
            this.scheduleCommit(spec, v.slice(0, MAX_SKILL_CHARS));
          });
        });
        break;
      }
      default: {
        row.addText((t) => {
          if (spec.kind === "password") t.inputEl.type = "password";
          if (spec.placeholder) t.setPlaceholder(spec.placeholder);
          if (locked) {
            t.inputEl.readOnly = true;
            t.inputEl.addClass("cf-input--locked");
            row.nameEl?.addClass("is-locked");
          }
          t.setValue(String(current)).onChange((v) => {
            this.scheduleCommit(spec, v.trim());
          });
        });
      }
    }
    if (block && prompt) this.renderPromptDrawer(block, row, prompt, spec);
    this.renderActions(row, spec);
    this.stats.controls++;
  }
  /**
   * 风险角标：一句「会改原文」，悬停给出具体后果。
   *
   * 不做成红色警示条：9 行里有 5 行会挂角标，满屏红条反而让人麻木。
   * 用主题的 warning 色做一个小尺寸标签，需要细节时鼠标停上去就有——
   * 不占版面、不打断纵向扫读，符合这一版「克制原生」的取向。
   *
   * `title` 之外再写 `aria-label`：读屏不念 title，只念可访问名。
   */
  renderRiskBadge(parent, risk) {
    const badge = parent.createSpan({
      cls: "cf-risk-badge",
      attr: { title: risk.detail, "aria-label": `${risk.label}\uFF1A${risk.detail}`, tabindex: "0" }
    });
    this.iconInto(badge, "alert-triangle", "cf-icon cf-risk-badge__icon");
    badge.createSpan({ cls: "cf-risk-badge__label", text: risk.label });
  }
  /**
   * 提示词抽屉：行尾按钮开关，展开后在开关行下方画只读框与编辑按钮。
   *
   * 展开状态不落盘、只存内存（`openPrompts`）：它描述的是「我正在看哪一段」，
   * 是会话级意图，不是配置。下次打开设置页默认全收着，页面保持短。
   * 例外：正在编辑的那一段强制展开——否则「编辑中」的框会随按钮收起而消失，
   * 草稿还在内存里却看不见，用户会以为丢了。
   */
  renderPromptDrawer(block, row, prompt, head) {
    const key = prompt.promptKey;
    if (!key) return;
    const settings = this.plugin.settings;
    const edited = Boolean((settings.taskPrompts ?? {})[key]);
    const editing = this.editingPrompt === key;
    const groupOpen = !block.closest(".cf-group--collapsed");
    const open = editing || groupOpen && this.openPrompts.has(key);
    row.addButton((cb) => {
      cb.buttonEl.addClass("cf-prompt-toggle");
      if (edited) cb.buttonEl.addClass("cf-prompt-toggle--edited");
      cb.buttonEl.setAttribute("aria-expanded", open ? "true" : "false");
      if (typeof cb.setIcon === "function") cb.setIcon("file-text");
      cb.setButtonText(open ? "\u6536\u8D77\u63D0\u793A\u8BCD" : "\u63D0\u793A\u8BCD").setTooltip(edited ? "\u67E5\u770B\u6216\u4FEE\u6539\u8FD9\u6BB5\u63D0\u793A\u8BCD\uFF08\u5DF2\u81EA\u5B9A\u4E49\uFF09" : "\u67E5\u770B\u6216\u4FEE\u6539\u8FD9\u6BB5\u63D0\u793A\u8BCD").onClick(() => {
        if (open) this.openPrompts.delete(key);
        else this.openPrompts.add(key);
        refreshTab(this);
      });
    });
    if (!open) return;
    const slot = block.createDiv({ cls: "cf-prompt-drawer" });
    this.safe(
      slot,
      `\u8BBE\u7F6E\u9879\u300C${head.name} \xB7 \u63D0\u793A\u8BCD\u300D`,
      () => (
        // 行名去掉了「· 提示词」前缀：它就在功能开关正下方，重复只会多占一列宽度
        this.renderControl(slot, { ...prompt, name: "\u4EFB\u52A1\u63CF\u8FF0" })
      )
    );
  }
  /**
   * 提示词行：只读展示 → 点「编辑」解锁 → 保存或取消。
   *
   * 三个状态（只读 / 编辑中 / 已改过）靠**重绘整页**切换，而不是就地改 DOM：
   * 「编辑按钮的文字」「框能不能改」「是否显示恢复默认」全由同一个状态推导，
   * 就地改等于把推导规则再写一遍，迟早与重绘路径不一致。
   *
   * 提示词很长，所以文本框是 textarea 而不是单行输入框；
   * 只读态用 `readOnly` 而不是 `disabled`——disabled 会让文字变灰发虚，
   * 而这里恰恰要用户看清里面的内容。
   */
  renderPromptControl(setting, spec) {
    const key = spec.promptKey;
    if (!key) {
      setting.setDesc("\uFF08\u672A\u914D\u7F6E promptKey\uFF0C\u65E0\u6CD5\u5C55\u793A\u63D0\u793A\u8BCD\uFF09");
      return;
    }
    const settings = this.plugin.settings;
    const edited = Boolean((settings.taskPrompts ?? {})[key]);
    const editing = this.editingPrompt === key;
    const effective = edited ? settings.taskPrompts[key] : resolveTaskSection(key, settings.taskPrompts ?? {}, settings.skillSmartFormat ?? "");
    const wrap = setting.controlEl.createDiv({ cls: "cf-prompt" });
    const area = wrap.createEl("textarea", { cls: "cf-prompt__box cf-prompt__area" });
    area.rows = spec.rows ?? 5;
    area.value = editing ? this.editingPromptDraft ?? effective : effective;
    area.readOnly = !editing;
    area.addClass(editing ? "cf-prompt__box--editing" : "cf-prompt__box--readonly");
    if (!editing) {
      area.setAttribute("title", edited ? "\u5DF2\u81EA\u5B9A\u4E49\uFF08\u70B9\u51FB\u53F3\u4FA7\u300C\u7F16\u8F91\u300D\u4FEE\u6539\uFF09" : "\u5185\u7F6E\u9ED8\u8BA4\uFF08\u70B9\u51FB\u53F3\u4FA7\u300C\u7F16\u8F91\u300D\u4FEE\u6539\uFF09");
      area.style.height = `${(spec.rows ?? 5) * 1.45}em`;
    }
    const label = wrap.createDiv({ cls: "cf-prompt__meta" });
    label.setText(
      editing ? `\u7F16\u8F91\u4E2D \xB7 ${area.value.length} / ${MAX_SKILL_CHARS} \u5B57` : edited ? "\u5F53\u524D\uFF1A\u81EA\u5B9A\u4E49" : "\u5F53\u524D\uFF1A\u5185\u7F6E\u9ED8\u8BA4\uFF08\u53EA\u8BFB\uFF09"
    );
    if (editing) {
      area.addEventListener("input", () => {
        this.editingPromptDraft = area.value;
        label.setText(`\u7F16\u8F91\u4E2D \xB7 ${area.value.length} / ${MAX_SKILL_CHARS} \u5B57`);
      });
      this.renderPromptEditActions(wrap, key);
      return;
    }
    setting.addButton((b) => {
      b.buttonEl.addClass("cf-prompt-edit");
      if (typeof b.setIcon === "function") b.setIcon("pencil");
      return b.setButtonText("\u7F16\u8F91").setTooltip("\u89E3\u9501\u8FD9\u6BB5\u63D0\u793A\u8BCD\u4EE5\u4FBF\u4FEE\u6539").onClick(() => {
        this.editingPrompt = key;
        this.editingPromptDraft = edited ? settings.taskPrompts[key] : TASK_SECTIONS[key];
        refreshTab(this);
      });
    });
    if (edited) {
      setting.addButton((b) => {
        b.buttonEl.addClass("cf-prompt-restore");
        if (typeof b.setIcon === "function") b.setIcon("rotate-ccw");
        return b.setButtonText("\u6062\u590D\u9ED8\u8BA4").setTooltip("\u5220\u9664\u81EA\u5B9A\u4E49\u5185\u5BB9\uFF0C\u6539\u56DE\u5185\u7F6E\u63D0\u793A\u8BCD").onClick(async () => {
          delete settings.taskPrompts[key];
          await this.plugin.saveSettings();
          refreshTab(this);
        });
      });
    }
  }
  /**
   * 编辑中的两个动作：保存 / 取消。
   *
   * 单独挂按钮而不是在 textarea 里就地渲染，因为 Setting 的按钮区是
   * addButton 独占的——同一个 Setting 里既放「编辑」又放「保存」会让
   * 两个状态共用一行，用户分不清现在按哪个。
   */
  renderPromptEditActions(parent, key) {
    const bar = parent.createDiv({ cls: "cf-prompt__actions" });
    const save = bar.createEl("button", { text: "\u4FDD\u5B58", cls: "mod-cta" });
    const cancel = bar.createEl("button", { text: "\u53D6\u6D88" });
    save.addEventListener("click", async () => {
      const text = (this.editingPromptDraft ?? "").trim().slice(0, MAX_SKILL_CHARS);
      if (text) this.plugin.settings.taskPrompts[key] = text;
      else delete this.plugin.settings.taskPrompts[key];
      await this.plugin.saveSettings();
      this.editingPrompt = null;
      this.editingPromptDraft = null;
      refreshTab(this);
    });
    cancel.addEventListener("click", () => {
      this.editingPrompt = null;
      this.editingPromptDraft = null;
      refreshTab(this);
    });
  }
  /**
   * 设置行右侧的动作按钮（检测 Key / 拉取模型）。
   *
   * 每个动作执行完都 `display()` 整页重绘：按钮文字、输入框只读态、
   * 下拉框选项三者的可见状态都由「当前设置 + isKeyVerified()」推导，
   * 就地改 DOM 等于把这些推导规则再写一遍，两处必然漂移。
   */
  renderActions(setting, spec) {
    const actions = spec.actions;
    if (!actions || actions.length === 0) return;
    const verified = this.plugin.isKeyVerified();
    for (const action of actions) {
      const shown = action.id === "test-key" && verified ? { id: "clear-key", label: "\u5220\u9664", tooltip: "\u6E05\u9664\u5DF2\u68C0\u6D4B\u901A\u8FC7\u7684 Key\uFF0C\u6E05\u7A7A\u540E\u53EF\u4EE5\u91CD\u65B0\u586B\u5199" } : action;
      setting.addButton((b) => {
        b.setButtonText(shown.label);
        const icon = shown.id === "clear-key" ? "rotate-ccw" : shown.id === "fetch-models" ? "download" : shown.id === "test-key" ? "check" : null;
        if (icon && typeof b.setIcon === "function") b.setIcon(icon);
        if (shown.tooltip) b.setTooltip(shown.tooltip);
        b.onClick(async () => {
          await this.runAction(shown.id);
        });
      });
    }
  }
  /** 执行一个行内动作：调用插件 → 提示结果 → 重绘 */
  async runAction(id) {
    try {
      if (id === "test-key") {
        const res2 = await this.plugin.checkKey();
        new obsidian2.Notice(res2.message);
        if (res2.ok) refreshTab(this);
        return;
      }
      if (id === "clear-key") {
        this.plugin.clearKey();
        await this.plugin.saveSettings();
        new obsidian2.Notice("\u5DF2\u6E05\u9664 Key\uFF0C\u53EF\u91CD\u65B0\u586B\u5199");
        refreshTab(this);
        return;
      }
      if (id === "refresh-balance") {
        const res2 = await this.plugin.refreshBalance();
        new obsidian2.Notice(res2.message);
        refreshTab(this);
        return;
      }
      const res = await this.plugin.loadModels();
      new obsidian2.Notice(res.message);
      if (res.ok) refreshTab(this);
    } catch (e) {
      diag("\u8BBE\u7F6E\u9875\u52A8\u4F5C\u5931\u8D25", { id, err: errText(e) });
      new obsidian2.Notice(`\u64CD\u4F5C\u5931\u8D25\uFF1A${errText(e)}`);
    }
  }
  /**
   * 读一条控件的当前值。
   *
   * 绝大多数控件读 `settings`；`readerPalette.*` 那一组住在 paletteState 里，
   * 单独分流。两处都返回「界面该显示的值」，渲染器不必知道值从哪来。
   */
  scheduleCommit(spec, value) {
    const key = String(spec.path ?? spec.name ?? "");
    const prev = this.commitTimers.get(key);
    if (prev !== void 0) window.clearTimeout(prev);
    const timer = window.setTimeout(() => {
      this.commitTimers.delete(key);
      void this.commit(spec, value);
    }, INPUT_DEBOUNCE_MS);
    this.commitTimers.set(key, timer);
  }
  valueOf(path) {
    if (PALETTE_PATHS.has(path)) {
      if (path === "readerPalette.crossLine") return this.plugin.paletteState.crossLine !== false;
      return void 0;
    }
    return getByPath(this.plugin.settings, path);
  }
  /** 写值 → 保存 → 触发该控件声明的副作用 */
  async commit(spec, value) {
    if (PALETTE_PATHS.has(spec.path)) {
      this.commitPalette(spec.path, value);
      await this.plugin.savePaletteState();
      this.applyAfter(spec);
      return;
    }
    setByPath(this.plugin.settings, spec.path, value);
    await this.plugin.saveSettings();
    this.applyAfter(spec);
  }
  /**
   * 按 readerPalette 路径写 paletteState。
   *
   * 逐个列而不是用 setByPath：paletteState 的键有归一化规则
   * （crossLine 缺省 true，只有显式 false 才关），通用写值会绕过它。
   * 新增项时这里会因穷尽检查报错，不会静默漏写。
   */
  commitPalette(path, value) {
    if (path === "readerPalette.crossLine") {
      this.plugin.paletteState.crossLine = value !== false;
    }
  }
  /**
   * 保存之后的副作用。
   *
   * 目前只有两件：改了自动刷新间隔要重排定时器；改了模型或新填了 API Key
   * 要允许「启动时自动刷新」在下一次启动生效——后者不需要动作，读设置即可。
   */
  applyAfter(spec) {
    if (spec.path === "balanceRefreshMinutes") {
      this.plugin.applyBalanceTimer?.();
      return;
    }
  }
  // ---------------- 页脚 ----------------
  /**
   * 页脚是排障入口，不是装饰：
   * 它能区分「没渲染」（没有页脚）与「渲染了但内容空」（页脚在、控件数 0），
   * 也能确认在跑的到底是哪一版构建。
   */
  renderFoot(parent) {
    const version = readVersion(this.plugin);
    const foot = parent.createDiv({ cls: "cf-settings__foot" });
    foot.createSpan({ cls: "cf-settings__version", text: `v${version}` });
    if (this.stats.failures > 0) {
      foot.createSpan({ cls: "cf-settings__foot-error", text: `\u6709 ${this.stats.failures} \u5757\u672A\u6E32\u67D3\uFF0C\u8BE6\u89C1\u8BCA\u65AD\u65E5\u5FD7` });
      const btn = foot.createEl("button", { cls: "cf-settings__copy", attr: { type: "button" } });
      btn.setText ? btn.setText("\u590D\u5236\u8BCA\u65AD\u4FE1\u606F") : btn.textContent = "\u590D\u5236\u8BCA\u65AD\u4FE1\u606F";
      btn.addEventListener("click", () => {
        const payload = JSON.stringify({ version, failures: this.stats.failures, controls: this.stats.controls, tabs: SETTINGS_TABS.length });
        try {
          void navigator.clipboard?.writeText?.(payload);
          new obsidian2.Notice("\u5DF2\u590D\u5236\u8BCA\u65AD\u4FE1\u606F");
        } catch {
          new obsidian2.Notice("\u65E0\u6CD5\u8BBF\u95EE\u526A\u8D34\u677F");
        }
      });
    }
  }
};
function describe(e) {
  if (e instanceof Error) return `${e.name}: ${e.message}`;
  return String(e);
}
function readVersion(plugin) {
  const manifest = plugin?.manifest;
  return manifest?.version ?? "dev";
}
function normalizeNumberInput(spec, value) {
  const n = Number(value);
  const min = typeof spec?.min === "number" ? spec.min : Number.NEGATIVE_INFINITY;
  const max = typeof spec?.max === "number" ? spec.max : Number.POSITIVE_INFINITY;
  if (!Number.isFinite(n) || n < min || n > max) return null;
  const step = Number(spec?.step);
  if (!Number.isFinite(step) || step <= 0 || step >= 1) return Math.round(n);
  const decimals = Math.min(10, Math.max(0, Math.ceil(-Math.log10(step))));
  return Number(n.toFixed(decimals));
}

// src/ui/statusProgress.ts
var StatusProgress = class {
  el = null;
  opts;
  running = false;
  stopped = false;
  done = 0;
  total = 0;
  usage = { input: 0, cachedInput: 0, output: 0 };
  /** 当前阶段的说明（render 会保留它，不再被覆盖） */
  currentLabel = null;
  /** 进度文本节点与停止按钮 */
  labelEl = null;
  barEl = null;
  fillEl = null;
  stopEl = null;
  constructor(opts) {
    this.opts = opts;
  }
  /** 在 onload 里调用一次；传入 addStatusBarItem() 返回的元素 */
  mount(el) {
    this.el = el;
    el.addClass("cf-status");
    el.addClass("cf-progress");
    el.setAttribute("aria-label", "AI \u4E00\u952E\u7F8E\u5316 \xB7 \u8FDB\u5EA6");
    this.labelEl = el.createSpan({ cls: "cf-status__label" });
    this.barEl = el.createSpan({ cls: "cf-status__bar" });
    this.fillEl = this.barEl.createSpan({ cls: "cf-status__fill" });
    this.stopEl = el.createSpan({ cls: "cf-status__stop", text: "\u505C\u6B62" });
    this.stopEl.setAttribute("role", "button");
    this.stopEl.setAttribute("aria-label", "\u505C\u6B62\u7F8E\u5316");
    this.stopEl.addEventListener("click", (e) => {
      e.stopPropagation();
      this.requestStop();
    });
    el.addEventListener("click", () => {
      if (this.running) this.requestStop();
    });
  }
  /** 当前是否有任务在跑（供 main 判断「重复点击」要不要拦） */
  isRunning() {
    return this.running;
  }
  /** 是否已被用户请求停止 */
  shouldAbort() {
    return this.stopped;
  }
  /** 开始一次任务 */
  begin(total) {
    this.running = true;
    this.stopped = false;
    this.done = 0;
    this.total = Math.max(1, total);
    this.currentLabel = null;
    this.usage = { input: 0, cachedInput: 0, output: 0 };
    if (this.el) this.el.addClass("is-running");
    this.render();
  }
  /** 修正总段数（runPipeline 内部按实际块算出，可能与预估值不同） */
  setTotal(total) {
    if (total > 0) this.total = total;
    this.render();
  }
  /**
   * 报告「正在进行的动作」，但不推进进度计数。
   *
   * 用途：请求发出前调用。失败重试时 `done` 不动，光看数字像卡死；
   * 这里显示「块#0 第2/11段（第1次尝试）」，用户能确认程序还在工作。
   */
  note(info) {
    if (!this.running) return;
    const { blockIndex, chunkIndex, chunkCount, attempt, retryReason } = info;
    const part = chunkCount > 1 ? `${chunkIndex + 1}/${chunkCount}\u6BB5` : "";
    const retry = attempt > 1 ? `\uFF08\u91CD\u8BD5 ${attempt - 1}${retryReason ? `\uFF1A${retryReason}` : ""}\uFF09` : "";
    this.currentLabel = `\u5757#${blockIndex}${part ? ` ${part}` : ""}${retry}`;
    this.render();
  }
  /** 推进一段 */
  step(label, usageDelta) {
    this.done++;
    if (usageDelta) {
      this.usage = {
        input: this.usage.input + usageDelta.input,
        cachedInput: this.usage.cachedInput + usageDelta.cachedInput,
        output: this.usage.output + usageDelta.output
      };
    }
    if (label) this.currentLabel = label;
    this.render();
  }
  /** 结束：收起进度条。不弹提示——结论由调用方统一给 */
  finish() {
    this.running = false;
    this.stopped = false;
    if (this.el) this.el.removeClass("is-running");
    if (this.fillEl) this.fillEl.setCssProps({ "--cf-fill": "0%" });
  }
  /** 用户请求停止 */
  requestStop() {
    if (!this.running || this.stopped) return;
    this.stopped = true;
    if (this.labelEl) this.labelEl.setText("\u6B63\u5728\u505C\u6B62\u2026");
    if (this.stopEl) {
      this.stopEl.setText("\u505C\u6B62\u4E2D");
      this.stopEl.setAttribute("aria-disabled", "true");
    }
    this.opts.onStop();
  }
  render() {
    if (!this.running) return;
    const pct2 = this.total > 0 ? Math.min(100, Math.round(this.done / this.total * 100)) : 0;
    if (this.fillEl) this.fillEl.setCssProps({ "--cf-fill": `${pct2}%` });
    if (this.labelEl) {
      const usageText = this.describeUsageShort();
      const base = `\u7F8E\u5316 ${this.done}/${this.total}`;
      const stage = this.currentLabel ? `${this.currentLabel} \xB7 ` : "";
      this.labelEl.setText(`${stage}${base}${usageText ? ` \xB7 ${usageText}` : ""}`);
      this.el?.setAttribute(
        "aria-label",
        `${stage}${base}${usageText ? `\uFF0C${usageText}` : ""}\uFF0C\u70B9\u51FB\u505C\u6B62`
      );
    }
  }
  describeUsageShort() {
    const u = this.usage;
    if (u.input + u.cachedInput + u.output === 0) return "";
    const price = typeof this.opts.price === "function" ? this.opts.price() : this.opts.price;
    return describeUsage(u, price);
  }
};

// src/settings/secretStore.ts
var API_KEY_SECRET_ID = "color-format-api-key";
function readStoredKey(store) {
  if (!store) return "";
  try {
    const v = store.getSecret(API_KEY_SECRET_ID);
    return typeof v === "string" ? v.trim() : "";
  } catch {
    return "";
  }
}
function writeStoredKey(store, key) {
  if (!store) return false;
  try {
    store.setSecret(API_KEY_SECRET_ID, key);
    if (typeof store.getSecret === "function") {
      const back = store.getSecret(API_KEY_SECRET_ID);
      if (typeof back !== "string" || back !== key) return false;
    }
    return true;
  } catch {
    return false;
  }
}

// src/ai/obsidianFetcher.ts
var obsidian3 = __toESM(require("obsidian"));
var REQUEST_TIMEOUT_MS = 45e3;
var obsidianFetcher = async (url, init) => {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = window.setTimeout(
      () => reject(new Error(`\u8BF7\u6C42\u8D85\u65F6\uFF08>${REQUEST_TIMEOUT_MS / 1e3}s \u65E0\u54CD\u5E94\uFF09`)),
      REQUEST_TIMEOUT_MS
    );
  });
  try {
    const res = await Promise.race([
      (0, obsidian3.requestUrl)({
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

// src/struct/protect.ts
var RE_HEADING = /^ {0,3}#{1,6}(?:[ \t]|$)/;
var RE_HR = /^ {0,3}(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/;
var RE_FENCE = /^ {0,3}(`{3,}|~{3,})/;
var RE_FENCE_CLOSE = /^ {0,3}(`{3,}|~{3,})[ \t]*$/;
var RE_MATH_START = /^ {0,3}\$\$/;
var RE_COMMENT_START = /^ {0,3}%%/;
var RE_CALLOUT = /^ {0,3}(?:>[ \t]*)+\[![^\]]+\]/;
var RE_QUOTE_PREFIX = /^ {0,3}(?:>[ \t]?)+/;
var RE_LIST_PREFIX = /^( {0,3})([-*+]|\d{1,9}[.)])([ \t]+)/;
var RE_TASK_PREFIX = /^\[[ xX]\][ \t]+/;
var RE_LINK_REF = /^ {0,3}\[(?!\^)[^\]]+\]:[ \t]*\S+/;
var RE_FOOTNOTE_DEF = /^ {0,3}\[\^[^\]]+\]:/;
var RE_HTML_OPEN = /^ {0,3}<([a-zA-Z][\w:-]*)(?:[ \t>]|\/>)/;
var RE_BLOCK_ID = /^ {0,3}\^[\w-]+[ \t]*$/;
var CHAPTER_NUMERALS = "\u96F6\u4E00\u4E8C\u4E09\u56DB\u4E94\u516D\u4E03\u516B\u4E5D\u5341\u767E\u5343\u4E07\u4E24\u3007\u58F9\u8D30\u53C1\u8086\u4F0D\u9646\u67D2\u634C\u7396\u62FE\u5EFF\u5345\u534C\u4F70\u7695\u4EDF\u842C0-9\uFF10-\uFF19";
var CHAPTER_UNITS = "\u7AE0\u56DE\u5377\u8282\u96C6\u90E8\u7BC7";
var RE_LEAD_INDENT = /^[\u3000]+/;
var RE_CHAPTER_MAIN = new RegExp(`^\u7B2C[${CHAPTER_NUMERALS}]{1,12}[${CHAPTER_UNITS}](.*)$`);
var RE_CHAPTER_ALT = /^(目录|序章|楔子|引子|尾声|后记|番外|完结感言)(.*)$/;
var RE_SENTENCE_PUNCT = /[。！？；：…，、,.!?;:]/;
var RE_DELIM = /^[ \t\u3000:：、·•—–|（(《「『〔]/;
function isChapterTitle(text) {
  const s = text.trim();
  if (s.length === 0 || s.length > 50) return false;
  const lead = /^[\u3000]*/.exec(s)?.[0] ?? "";
  const body = s.replace(RE_LEAD_INDENT, "");
  if (body.length === 0) return false;
  const main = RE_CHAPTER_MAIN.exec(body);
  const alt = main ? null : RE_CHAPTER_ALT.exec(body);
  if (!main && !alt) return false;
  if (main && lead.length + s.indexOf("\u7B2C") !== s.length - body.length) return false;
  const m = main ?? alt;
  if (!m) return false;
  const rest = (main ? m[1] : m[2]) ?? "";
  const restTrimmed = rest.replace(RE_DELIM, "").trimStart();
  if (restTrimmed.length > 40) return false;
  if (RE_SENTENCE_PUNCT.test(restTrimmed)) return false;
  return true;
}
var RE_INDENTED = /^(?: {4}|\t)/;
var RE_TABLE_LINE = /(?:^|[^\\])\|/;
var HTML_VOID_TAGS = /* @__PURE__ */ new Set(["area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "param", "source", "track", "wbr"]);
function splitLines(text) {
  if (text.length === 0) return [];
  const out = [];
  let start = 0;
  while (start < text.length) {
    const nl = text.indexOf("\n", start);
    if (nl === -1) {
      out.push({ start, end: text.length, endWithNewline: text.length, text: text.slice(start) });
      break;
    }
    out.push({ start, end: nl, endWithNewline: nl + 1, text: text.slice(start, nl) });
    start = nl + 1;
  }
  return out;
}
function classifyLines(text, opts = {}) {
  const chapterTitles = opts.chapterTitles ?? true;
  const raws = splitLines(text);
  const lines = raws.map((r) => ({ ...r, kind: "text", peelEnd: r.start }));
  let inFront = false;
  if (lines.length > 0 && /^---[ \t]*$/.test(lines[0].text)) {
    const limit = Math.min(lines.length - 1, 200);
    for (let k = 1; k <= limit; k += 1) {
      if (/^(?:---|\.\.\.)[ \t]*$/.test(lines[k].text)) {
        inFront = true;
        break;
      }
    }
  }
  let fence = null;
  let inComment = false;
  let inMath = false;
  let inHtmlTag = null;
  let inIndented = false;
  let prevBlank = true;
  for (let i = 0; i < lines.length; i++) {
    const ln = lines[i];
    const t = ln.text;
    const trimmed = t.trim();
    const blank = trimmed === "";
    let kind = "text";
    let reason;
    let peelLen = 0;
    if (inFront) {
      kind = "frontmatter";
      reason = "frontmatter";
      if (i > 0 && /^(?:---|\.\.\.)[ \t]*$/.test(t)) inFront = false;
    } else if (fence) {
      kind = "fence";
      reason = "fence";
      const m = RE_FENCE_CLOSE.exec(t);
      if (m && m[1][0] === fence.ch && m[1].length >= fence.len) fence = null;
    } else if (inComment) {
      kind = "comment";
      reason = "comment";
      if (t.includes("%%")) inComment = false;
    } else if (inMath) {
      kind = "math-block";
      reason = "math-block";
      if (/\$\$[ \t]*$/.test(t)) inMath = false;
    } else if (inHtmlTag) {
      kind = "html-block";
      reason = "html-block";
      if (new RegExp(`</${inHtmlTag}\\s*>`, "i").test(t) || t.includes("/>")) inHtmlTag = null;
    } else if (blank) {
      kind = "blank";
      reason = "blank";
      inIndented = false;
    } else {
      const fenceOpen = RE_FENCE.exec(t);
      const mathStart = RE_MATH_START.test(t);
      const commentStart = RE_COMMENT_START.test(t);
      const indented = RE_INDENTED.test(t);
      if (fenceOpen) {
        fence = { ch: fenceOpen[1][0], len: fenceOpen[1].length };
        kind = "fence";
        reason = "fence";
      } else if (mathStart) {
        kind = "math-block";
        reason = "math-block";
        if (!(trimmed.length > 4 && trimmed.endsWith("$$"))) inMath = true;
      } else if (commentStart) {
        kind = "comment";
        reason = "comment";
        if (t.indexOf("%%", t.search(/%%/) + 2) === -1) inComment = true;
      } else if (indented && (inIndented || prevBlank)) {
        inIndented = true;
        kind = "indented-code";
        reason = "indented-code";
      } else if (RE_HR.test(t)) {
        kind = "hr";
        reason = "hr";
      } else if (RE_HEADING.test(t)) {
        kind = "heading";
        reason = "heading";
      } else if (chapterTitles && isChapterTitle(t)) {
        kind = "chapter-title";
        reason = "chapter-title";
      } else if (RE_CALLOUT.test(t)) {
        kind = "callout-head";
        reason = "callout-head";
      } else if (RE_TABLE_LINE.test(t)) {
        kind = "table";
        reason = "table";
      } else if (RE_LINK_REF.test(t)) {
        kind = "link-ref";
        reason = "link-ref";
      } else if (RE_FOOTNOTE_DEF.test(t)) {
        kind = "footnote-def";
        reason = "footnote-def";
      } else if (RE_BLOCK_ID.test(t)) {
        kind = "block-id";
        reason = "block-id";
      } else {
        const html = RE_HTML_OPEN.exec(t);
        if (html && !/^ {0,3}<https?:/i.test(t)) {
          kind = "html-block";
          reason = "html-block";
          const tag = html[1].toLowerCase();
          if (!HTML_VOID_TAGS.has(tag) && !new RegExp(`</${tag}\\s*>`, "i").test(t) && !t.includes("/>")) inHtmlTag = tag;
        } else if (RE_QUOTE_PREFIX.test(t)) {
          kind = "quote";
          reason = "quote-marker";
          peelLen = RE_QUOTE_PREFIX.exec(t)[0].length;
        } else {
          const list = RE_LIST_PREFIX.exec(t);
          if (list) {
            kind = "list";
            reason = "list-marker";
            peelLen = list[0].length;
            const task = RE_TASK_PREFIX.exec(t.slice(peelLen));
            if (task) peelLen += task[0].length;
          } else {
            kind = "text";
          }
        }
      }
    }
    ln.kind = kind;
    ln.reason = reason;
    ln.peelEnd = ln.start + peelLen;
    prevBlank = kind === "blank";
  }
  return lines;
}

// src/struct/slicer.ts
var MAX_BLOCK_CHARS = 8e3;
function slice(text, opts = {}) {
  const lines = classifyLines(text, opts);
  const spans = [];
  const blocks = [];
  const pushProtected = (from, to, reason) => {
    if (to <= from) return;
    const last = spans[spans.length - 1];
    if (last && last.kind === "protected" && last.to === from && last.reason === reason) {
      last.to = to;
      return;
    }
    spans.push({ kind: "protected", from, to, reason });
  };
  const pushBody = (from, to, lineStart, lineEnd) => {
    if (to <= from) return;
    const index = blocks.length;
    blocks.push({ index, spanIndex: spans.length, from, to, lineStart, lineEnd });
    spans.push({ kind: "body", from, to, blockIndex: index });
  };
  let i = 0;
  while (i < lines.length) {
    const ln = lines[i];
    if (ln.kind === "text") {
      let j = i;
      let acc = lines[i].end - ln.start;
      while (j + 1 < lines.length) {
        const next = lines[j + 1];
        if (next.kind === "text") {
          const nextLen = next.end - next.start + 1;
          if (acc + nextLen > MAX_BLOCK_CHARS) break;
          acc += nextLen;
          j += 1;
          continue;
        }
        if (next.kind === "blank") {
          let k = j + 1;
          let gapLen = 0;
          while (k < lines.length && lines[k].kind === "blank") {
            gapLen += lines[k].end - lines[k].start + 1;
            k += 1;
          }
          if (k >= lines.length || lines[k].kind !== "text") break;
          const textLen = lines[k].end - lines[k].start + 1;
          if (acc + gapLen + textLen > MAX_BLOCK_CHARS) break;
          acc += gapLen + textLen;
          j = k;
          continue;
        }
        break;
      }
      pushBody(ln.start, lines[j].end, i, j);
      pushProtected(lines[j].end, lines[j].endWithNewline, "gap");
      i = j + 1;
      continue;
    }
    if (ln.kind === "quote" || ln.kind === "list") {
      let j = i;
      const protectedRanges = [{ from: ln.start, to: ln.peelEnd, reason: ln.reason }];
      while (j + 1 < lines.length) {
        const next = lines[j + 1];
        if (next.kind !== "quote" && next.kind !== "list") break;
        if (next.end - ln.start > MAX_BLOCK_CHARS) break;
        j += 1;
        protectedRanges.push({ from: next.start, to: next.peelEnd, reason: next.reason });
      }
      if (j > i) {
        const last = lines[j];
        const index = blocks.length;
        blocks.push({ index, spanIndex: spans.length, from: ln.start, to: last.end, lineStart: i, lineEnd: j, protectedRanges });
        spans.push({ kind: "body", from: ln.start, to: last.end, blockIndex: index });
        pushProtected(last.end, last.endWithNewline, "gap");
        i = j + 1;
        continue;
      }
      pushProtected(ln.start, ln.peelEnd, ln.reason);
      pushBody(ln.peelEnd, ln.end, i, i);
      pushProtected(ln.end, ln.endWithNewline, "gap");
      i++;
      continue;
    }
    pushProtected(ln.start, ln.endWithNewline, ln.reason);
    i++;
  }
  assertTiling(text, spans);
  return { source: text, spans, blocks };
}
function assertTiling(source, spans) {
  let cursor = 0;
  for (let i = 0; i < spans.length; i++) {
    const s = spans[i];
    if (s.from !== cursor) {
      throw new Error(`\u5207\u7247\u4E0D\u8FDE\u7EED\uFF1Aspan#${i} from=${s.from}\uFF0C\u671F\u671B ${cursor}`);
    }
    if (s.to < s.from) {
      throw new Error(`\u5207\u7247\u533A\u95F4\u975E\u6CD5\uFF1Aspan#${i} [${s.from}, ${s.to})`);
    }
    cursor = s.to;
  }
  if (cursor !== source.length) {
    throw new Error(`\u5207\u7247\u672A\u8986\u76D6\u5168\u6587\uFF1Acursor=${cursor}\uFF0Clength=${source.length}`);
  }
}
function sliceStats(plan) {
  const reasons = {};
  const chapterTitleLines = [];
  let bodyChars = 0;
  for (const s of plan.spans) {
    if (s.kind === "body") {
      bodyChars += s.to - s.from;
      continue;
    }
    const key = s.reason ?? "unknown";
    reasons[key] = (reasons[key] ?? 0) + (s.to - s.from);
    if (s.reason === "chapter-title") {
      for (const raw of plan.source.slice(s.from, s.to).split("\n")) {
        const t = raw.trim();
        if (t !== "") chapterTitleLines.push(t);
      }
    }
  }
  return {
    spanCount: plan.spans.length,
    blockCount: plan.blocks.length,
    bodyChars,
    totalChars: plan.source.length,
    protectedReasons: reasons,
    chapterTitleLines
  };
}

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

// src/struct/mask.ts
var PUA_START = 57344;
var PUA_END = 63743;
var MAX_TOKENS_PER_BLOCK = PUA_END - PUA_START + 1;
var RULES = [
  // 行内注释
  { kind: "comment", re: /%%[^\n]*?%%/g },
  // 代码（不跨行）
  { kind: "code", re: /(`+)([^\n]*?[^`])\1(?!`)/g },
  // 行内公式
  { kind: "math", re: /\$(?!\$)([^$\n]+?)\$(?!\$)/g },
  // 图片 / 嵌入 / 链接 / 双链
  { kind: "image", re: /!\[[^\]\n]*\]\([^)\n]*\)/g },
  { kind: "embed", re: /!\[\[[^\]\n]+\]\]/g },
  { kind: "link", re: /\[[^\]\n]*\]\([^)\n]*\)/g },
  { kind: "wikilink", re: /\[\[[^\]\n]+\]\]/g },
  { kind: "footnote-ref", re: /\[\^[^\]\n]+\]/g },
  // 自动链接 / HTML 标签 / 裸 URL
  { kind: "autolink", re: /<https?:\/\/[^>\s]+>/g },
  { kind: "html", re: /<\/?[a-zA-Z][^>\n]*>/g },
  { kind: "url", re: /https?:\/\/[^\s<>"'）】」》，。；：！？、]+/g },
  // 强调类：优先成对的强语法，再单星/单下划线
  { kind: "emphasis", re: /\*\*(?!\s)(?:[^*\n]|\*(?!\*))+?(?<!\s)\*\*/g },
  { kind: "emphasis", re: /__(?!\s)(?:[^_\n]|_(?!_))+?(?<!\s)__/g },
  { kind: "emphasis", re: /~~(?!\s)[^~\n]+?(?<!\s)~~/g },
  { kind: "emphasis", re: /==(?!\s)[^=\n]+?(?<!\s)==/g },
  { kind: "emphasis", re: /\*(?!\s)[^*\n]+?(?<!\s)\*/g },
  { kind: "emphasis", re: /(?<![\p{L}\p{N}])_(?!\s)[^_\n]+?(?<!\s)_/gu },
  // 标签
  { kind: "tag", re: /(?<![\p{L}\p{N}_#])#[\p{L}\p{N}_/-]+/gu }
];
function maskInline(text, protectedRanges = []) {
  const taken = new Uint8Array(text.length);
  const found = [];
  const claim = (from, to, kind) => {
    if (to <= from) return;
    for (let i = from; i < to; i++) if (taken[i]) return;
    taken.fill(1, from, to);
    found.push({ from, to, kind });
  };
  for (const range2 of protectedRanges) {
    const from = Math.max(0, Number(range2?.from) || 0);
    const to = Math.min(text.length, Number(range2?.to) || 0);
    claim(from, to, range2?.kind ?? "prefix");
  }
  for (const m of text.matchAll(/(?:^|\s)(\^[\w-]+)[ \t]*$/gm)) {
    const raw = m[1];
    claim((m.index ?? 0) + m[0].lastIndexOf(raw), (m.index ?? 0) + m[0].lastIndexOf(raw) + raw.length, "block-id");
  }
  for (const rule of RULES) {
    rule.re.lastIndex = 0;
    let m;
    while ((m = rule.re.exec(text)) !== null) {
      if (m[0].length === 0) {
        rule.re.lastIndex++;
        continue;
      }
      claim(m.index, m.index + m[0].length, rule.kind);
    }
  }
  if (found.length > MAX_TOKENS_PER_BLOCK) {
    return {
      ok: false,
      masked: text,
      tokens: [],
      reason: `\u884C\u5185 token \u6570 ${found.length} \u8D85\u8FC7\u5360\u4F4D\u7B26\u4E0A\u9650 ${MAX_TOKENS_PER_BLOCK}\uFF0C\u8BE5\u5757\u4E0D\u53D1\u9001`
    };
  }
  found.sort((a, b) => a.from - b.from);
  const tokens = [];
  let masked = "";
  let cursor = 0;
  for (let i = 0; i < found.length; i++) {
    const f = found[i];
    masked += text.slice(cursor, f.from);
    tokens.push({ index: i, kind: f.kind, raw: text.slice(f.from, f.to), from: f.from, to: f.to });
    masked += String.fromCharCode(PUA_START + i);
    cursor = f.to;
  }
  masked += text.slice(cursor);
  return { ok: true, masked, tokens };
}
function unmask(masked, tokens) {
  let out = "";
  for (const ch of masked) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= PUA_START && code <= PUA_END) {
      const token = tokens[code - PUA_START];
      out += token ? token.raw : ch;
    } else {
      out += ch;
    }
  }
  return out;
}
function checkPlaceholders(maskedOutput, tokens, inputMasked = "") {
  const codes = [];
  const limit = PUA_START + tokens.length;
  let extrasInOutput = 0;
  for (const ch of maskedOutput) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= PUA_START && code < limit) codes.push(code - PUA_START);
    else if (code > PUA_END) continue;
    else if (code >= limit && code <= PUA_END) extrasInOutput++;
  }
  let extrasInInput = 0;
  for (const ch of inputMasked) {
    const code = ch.codePointAt(0) ?? 0;
    if (code >= limit && code <= PUA_END) extrasInInput++;
  }
  if (extrasInOutput > extrasInInput) {
    return { ok: false, reason: `\u8F93\u51FA\u91CC\u51FA\u73B0\u4E86 ${extrasInOutput - extrasInInput} \u4E2A\u8F93\u5165\u4E2D\u6CA1\u6709\u7684\u79C1\u7528\u533A\u5B57\u7B26` };
  }
  if (codes.length !== tokens.length) {
    return { ok: false, reason: `\u5360\u4F4D\u7B26\u6570\u91CF\u4E0D\u7B26\uFF1A\u671F\u671B ${tokens.length}\uFF0C\u5B9E\u5F97 ${codes.length}` };
  }
  for (let i = 0; i < codes.length; i++) {
    if (codes[i] !== i) {
      return { ok: false, reason: `\u5360\u4F4D\u7B26\u5E8F\u53F7\u9519\u4E71\uFF1A\u7B2C ${i} \u4E2A\u5E94\u4E3A #${i}\uFF0C\u5B9E\u4E3A #${codes[i]}` };
    }
  }
  return { ok: true };
}

// src/validate/deind.ts
var PARTICLES = /* @__PURE__ */ new Set(["\u7684", "\u5730", "\u5F97"]);
var isParticle = (ch) => PARTICLES.has(ch);
function particlePositions(s) {
  const out = [];
  for (let i = 0; i < s.length; i++) if (isParticle(s[i])) out.push(i);
  return out;
}
function coreAfter(s, from, count2) {
  let out = "";
  for (let i = from; i < s.length && out.length < count2; i++) {
    if (/[\p{P}\p{S}\p{Z}\s]/u.test(s[i])) continue;
    out += s[i];
  }
  return out;
}
function revertParticleSubstitutions(orig, next) {
  const po = particlePositions(orig);
  const pn = particlePositions(next);
  if (po.length === 0 || po.length !== pn.length) {
    return { text: next, fixed: 0, aligned: false };
  }
  const arr = next.split("");
  let fixed = 0;
  for (let k = 0; k < po.length; k++) {
    const i = po[k];
    const j = pn[k];
    if (arr[j] === orig[i]) continue;
    if (!isParticle(arr[j])) continue;
    if (coreAfter(orig, i + 1, 4) !== coreAfter(next, j + 1, 4)) continue;
    arr[j] = orig[i];
    fixed++;
  }
  return { text: arr.join(""), fixed, aligned: true };
}

// src/validate/core.ts
function extractCoreChars(text) {
  return text.replace(/[\p{P}\p{S}\p{Z}\s]/gu, "");
}
function isSubsequence(b, a) {
  let j = 0;
  for (let i = 0; i < a.length && j < b.length; i++) {
    if (a[i] === b[j]) j++;
  }
  return j === b.length;
}
function similarity(a, b) {
  if (a === b) return 1;
  if (a.length === 0 || b.length === 0) return 0;
  const m = a.length;
  const n = b.length;
  let prev = new Array(n + 1);
  let curr = new Array(n + 1);
  for (let j = 0; j <= n; j++) prev[j] = j;
  for (let i = 1; i <= m; i++) {
    curr[0] = i;
    const ca = a.charCodeAt(i - 1);
    for (let j = 1; j <= n; j++) {
      const cost = ca === b.charCodeAt(j - 1) ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }
  const dist = prev[n];
  return 1 - dist / Math.max(m, n);
}
function validatePreserved(orig, next, opts = {}) {
  const maxGrow = opts.maxGrow ?? 0.15;
  const maxShrink = opts.maxShrink ?? 0.15;
  const minSimilarity = opts.minSimilarity ?? 1;
  const a = extractCoreChars(orig);
  const b = extractCoreChars(next);
  const growRatio = a.length === 0 ? b.length === 0 ? 0 : 1 : (b.length - a.length) / a.length;
  const coreEqual = a === b;
  const base = { ok: false, coreEqual, similarity: coreEqual ? 1 : -1, growRatio };
  if (a.length >= 20 && growRatio > maxGrow) {
    return { ...base, ok: false, reason: `\u957F\u5EA6\u589E\u5E45 ${(growRatio * 100).toFixed(1)}% \u8D85\u8FC7\u4E0A\u9650 ${(maxGrow * 100).toFixed(0)}%` };
  }
  if (-growRatio > maxShrink) {
    return { ...base, ok: false, reason: `\u957F\u5EA6\u51CF\u5E45 ${(-growRatio * 100).toFixed(1)}% \u8D85\u8FC7\u4E0A\u9650 ${(maxShrink * 100).toFixed(0)}%` };
  }
  if (a === b) return { ...base, ok: true, similarity: 1 };
  if (opts.allowSubsequence && isSubsequence(b, a)) {
    return { ...base, ok: true, similarity: 1 - Math.abs(a.length - b.length) / Math.max(a.length, b.length) };
  }
  if (minSimilarity >= 1) {
    return { ...base, ok: false, reason: "\u6838\u5FC3\u5B57\u5E8F\u88AB\u6539\u52A8" };
  }
  const maxLen = Math.max(a.length, b.length);
  const skew = maxLen === 0 ? 0 : Math.abs(a.length - b.length) / maxLen;
  if (skew > 1 - minSimilarity) {
    return {
      ...base,
      ok: false,
      similarity: 1 - skew,
      reason: `\u6838\u5FC3\u5B57\u5E8F\u76F8\u4F3C\u5EA6\uFF08\u957F\u5EA6\u5DEE\u5F02 ${(skew * 100).toFixed(1)}%\uFF09\u4F4E\u4E8E\u9608\u503C ${minSimilarity}`
    };
  }
  const sim = similarity(a, b);
  if (sim < minSimilarity) {
    return { ...base, ok: false, similarity: sim, reason: `\u6838\u5FC3\u5B57\u5E8F\u76F8\u4F3C\u5EA6 ${sim.toFixed(3)} \u4F4E\u4E8E\u9608\u503C ${minSimilarity}` };
  }
  return { ...base, ok: true, similarity: sim };
}

// src/validate/structure.ts
function stripFencedBlocks(text) {
  const lines = splitLines(text);
  let fence = null;
  let out = "";
  for (const ln of lines) {
    const t = ln.text;
    if (fence) {
      const close = /^ {0,3}(`{3,}|~{3,})[ \t]*$/.exec(t);
      if (close && close[1][0] === fence.ch && close[1].length >= fence.len) fence = null;
      out += "\n";
      continue;
    }
    const open = /^ {0,3}(`{3,}|~{3,})/.exec(t);
    if (open) {
      fence = { ch: open[1][0], len: open[1].length };
      out += "\n";
      continue;
    }
    out += t + "\n";
  }
  return out;
}
var COUNT_RULES = [
  { key: "hr", re: /^ {0,3}(?:(?:\*[ \t]*){3,}|(?:-[ \t]*){3,}|(?:_[ \t]*){3,})$/gm },
  // ─────────────── 已移除：hardBreak ───────────────
  //
  // 原本这里数「行尾两个及以上空格」（Markdown 硬换行，等价 <br>）。
  // 2026-12-02 按 ColorTxt 的做法移除，理由：
  //
  //   ColorTxt 的保真校验（shared/formatOutputValidation.ts）**只比核心字序**，
  //   全文没有任何结构 token 概念，更不数行尾空格。它已经服务两千万级用户量，
  //   说明「只保字序」在实际使用中是够安全的。
  //
  //   而多这一道带来的误拒是**系统性**的：
  //   「合并硬换行」这个功能的本质就是删掉行尾的强行换行，
  //   所以每用一次，hardBreak 必然大幅下降 —— 闸门必然拦下它。
  //   实测连续四版判别式（换行比较 / +1 / 仅全并 / 行数比较）都无法覆盖
  //   「合并后顺手多插一个空行」这种真实输出，因为模型本来就可能带一点噪音。
  //
  //   误拒的代价：用户看到「美化失败」，功能完全不可用。
  //   漏放的代价：行尾两个空格被抹掉，渲染上少一个 <br> —— 属排版噪音级别。
  //   两害相权，移除。
  /**
   * Setext 标题底线（`标题\n=====` / `标题\n-----`）。
   * 不数它的话，模型删掉底线时标题会静默降级成正文，而字序没变、其它 token 也没少。
   * 注意 `---` 同时是 hr 与 frontmatter 分隔符，会被一并计入；
   * 两侧计数因此同增同减，不影响判定。表格分隔行 `| --- |` 不匹配（要求整行）。
   */
  { key: "setext", re: /^ {0,3}(?:={2,}|-{2,})[ \t]*$/gm },
  { key: "listItem", re: /^ {0,3}(?:[-*+]|\d{1,9}[.)])[ \t]+\S/gm },
  { key: "quoteLine", re: /^ {0,3}>/gm },
  { key: "callout", re: /^ {0,3}(?:>[ \t]*)+\[![^\]]+\]/gm },
  { key: "tableRow", re: /^.*\|.*$/gm },
  { key: "wikilink", re: /\[\[[^[\]\n]+\]\]/g },
  { key: "embed", re: /!\[\[[^[\]\n]+\]\]/g },
  { key: "image", re: /!\[[^\]\n]*\]\([^)\n]*\)/g },
  { key: "mdlink", re: /(?<!!)\[[^\]\n]*\]\([^)\n]*\)/g },
  { key: "emphasis", re: /\*\*[^*\n]+\*\*|__[^_\n]+__|~~[^~\n]+~~|==[^=\n]+==/g },
  { key: "inlineCode", re: /(`+)[^\n]*?\1/g },
  { key: "mathInline", re: /\$[^$\n]+\$/g },
  { key: "mathBlock", re: /^ {0,3}\$\$/gm },
  { key: "tag", re: /(?<![\p{L}\p{N}_#])#[\p{L}\p{N}_/-]+/gu },
  { key: "footnoteDef", re: /^ {0,3}\[\^[^\]]+\]:/gm },
  { key: "footnoteRef", re: /\[\^[^\]]+\]/g },
  { key: "blockId", re: /(?:^|\s)\^[\w-]+[ \t]*$/gm },
  { key: "htmlTag", re: /<\/?[a-zA-Z][^>\n]*>/g },
  { key: "commentMarker", re: /%%/g },
  { key: "frontmatter", re: /^---[ \t]*$/gm },
  { key: "linkRef", re: /^ {0,3}\[[^\]]+\]:[ \t]*\S+/gm }
];
var count = (text, re) => {
  re.lastIndex = 0;
  let n = 0;
  while (re.exec(text) !== null) {
    n++;
    if (re.lastIndex === 0) break;
  }
  return n;
};
function countParagraphBreaks(text) {
  const lines = text.split("\n");
  let count2 = 0;
  let inBlank = false;
  for (const line of lines) {
    const blank = line.trim() === "";
    if (blank) {
      if (!inBlank) count2 += 1;
      inBlank = true;
    } else {
      inBlank = false;
    }
  }
  return count2;
}
function countStructure(text) {
  const counts = {};
  const src = stripFencedBlocks(text);
  counts.fence = count(text, /^ {0,3}(?:`{3,}|~{3,})/gm);
  counts.paragraphBreak = countParagraphBreaks(src);
  for (const m of src.matchAll(/^ {0,3}(#{1,6})(?=[ \t]|$)/gm)) {
    const key = `heading${m[1].length}`;
    counts[key] = (counts[key] ?? 0) + 1;
  }
  for (const rule of COUNT_RULES) {
    counts[rule.key] = count(src, rule.re);
  }
  return counts;
}
function diffStructure(before, after, ignoreKeys = [], beforeCounts = null) {
  const skip = new Set(ignoreKeys);
  const a = beforeCounts ?? countStructure(before);
  const b = countStructure(after);
  const keys = /* @__PURE__ */ new Set([...Object.keys(a), ...Object.keys(b)]);
  const diffs = [];
  for (const key of keys) {
    if (skip.has(key)) continue;
    const av = a[key] ?? 0;
    const bv = b[key] ?? 0;
    if (av === bv) continue;
    if (key === "paragraphBreak" && bv > av) continue;
    diffs.push({ key, before: av, after: bv, delta: bv - av });
  }
  return diffs;
}
function validateStructure(before, after, ignoreKeys = [], beforeCounts = null) {
  const diffs = diffStructure(before, after, ignoreKeys, beforeCounts);
  return { ok: diffs.length === 0, diffs };
}
function describeDiffs(diffs) {
  return diffs.map((d) => `${d.key} ${d.before}\u2192${d.after}`).join("\uFF0C");
}

// src/struct/reflow.ts
function reflow(plan, replacements = /* @__PURE__ */ new Map()) {
  assertTiling(plan.source, plan.spans);
  const parts = [];
  const applied = [];
  const blockRanges = [];
  let cursor = 0;
  for (const span of plan.spans) {
    const isReplacement = span.kind === "body" && replacements.has(span.blockIndex);
    const piece = isReplacement ? replacements.get(span.blockIndex) : plan.source.slice(span.from, span.to);
    const from = cursor;
    parts.push(piece);
    cursor += piece.length;
    if (span.kind === "body") {
      const index = span.blockIndex;
      if (replacements.has(index)) applied.push(index);
      blockRanges.push({ index, from, to: cursor });
    }
  }
  return { text: parts.join(""), applied, blockRanges };
}

// src/pipeline/controller.ts
function prepare(text, opts = {}) {
  const plan = slice(text, { chapterTitles: opts.chapterTitles });
  const maxChars = chunkMaxChars(opts.maxTokens);
  const jobs = [];
  const skipped = [];
  for (const b of plan.blocks) {
    const raw = text.slice(b.from, b.to);
    const prefixRanges = (b.protectedRanges ?? []).map((r) => ({
      from: r.from - b.from,
      to: r.to - b.from,
      kind: r.reason === "list-marker" ? "list-prefix" : "quote-prefix"
    }));
    const m = maskInline(raw, prefixRanges);
    if (!m.ok) {
      skipped.push({ blockIndex: b.index, reason: m.reason ?? "\u906E\u7F69\u5931\u8D25" });
      continue;
    }
    jobs.push({
      blockIndex: b.index,
      lineStart: b.lineStart,
      lineEnd: b.lineEnd,
      raw,
      masked: m.masked,
      tokens: m.tokens,
      chunkCount: splitBlock(m.masked, maxChars).length,
      chars: raw.length
    });
  }
  return { plan, jobs, skipped, stats: sliceStats(plan) };
}
function acceptModelOutput(job, output, opts = {}) {
  const ph = checkPlaceholders(output, job.tokens, job.masked);
  if (!ph.ok) {
    return { ok: false, text: job.raw, reason: ph.reason, particleFixes: 0 };
  }
  const unmasked = unmask(output, job.tokens);
  const particles = revertParticleSubstitutions(job.raw, unmasked);
  const preserved = validatePreserved(job.raw, particles.text, opts);
  if (!preserved.ok) {
    return { ok: false, text: job.raw, reason: preserved.reason ?? "\u6821\u9A8C\u672A\u901A\u8FC7", particleFixes: particles.fixed };
  }
  const struct = validateStructure(
    job.raw,
    particles.text,
    opts.ignoreStructureKeys ?? []
  );
  if (!struct.ok) {
    return {
      ok: false,
      text: job.raw,
      reason: `\u7ED3\u6784 token \u53D8\u5316\uFF1A${describeDiffs(struct.diffs)}`,
      particleFixes: particles.fixed
    };
  }
  return { ok: true, text: particles.text, particleFixes: particles.fixed };
}
function finalize(prepared, results, opts = {}) {
  const byIndex = new Map(prepared.jobs.map((j) => [j.blockIndex, j]));
  const replacements = /* @__PURE__ */ new Map();
  const accepted = [];
  const rejected = [];
  const uniqueResults = /* @__PURE__ */ new Map();
  for (const r of results) uniqueResults.set(r.blockIndex, r);
  for (const r of uniqueResults.values()) {
    const job = byIndex.get(r.blockIndex);
    if (!job) {
      rejected.push({ blockIndex: r.blockIndex, reason: "\u65E0\u5BF9\u5E94\u6B63\u6587\u5757" });
      continue;
    }
    const res = acceptModelOutput(job, r.output, opts);
    if (res.ok) {
      replacements.set(r.blockIndex, res.text);
      accepted.push(r.blockIndex);
    } else {
      rejected.push({ blockIndex: r.blockIndex, reason: res.reason ?? "\u6821\u9A8C\u672A\u901A\u8FC7" });
    }
  }
  const out = reflow(prepared.plan, replacements);
  const docCheck = validateStructure(prepared.plan.source, out.text, [
    ...opts.ignoreStructureKeys ?? [],
    "hardBreak"
  ]);
  if (docCheck.ok) {
    return { text: out.text, accepted, rejected, structureOk: true, replacements };
  }
  const attribution = attributeDocDiffs(prepared, accepted, replacements, docCheck.diffs);
  if (attribution) {
    const kept = new Set(accepted.filter((i) => !attribution.drop.includes(i)));
    const isolated = /* @__PURE__ */ new Map();
    for (const i of kept) {
      const t = replacements.get(i);
      if (t !== void 0) isolated.set(i, t);
    }
    const isolatedOut = reflow(prepared.plan, isolated);
    const recheck = validateStructure(prepared.plan.source, isolatedOut.text, [
      ...opts.ignoreStructureKeys ?? [],
      "hardBreak"
    ]);
    if (recheck.ok) {
      return {
        text: isolatedOut.text,
        accepted: [...kept],
        rejected: [
          ...rejected,
          ...attribution.drop.map((blockIndex) => ({
            blockIndex,
            reason: `\u6587\u6863\u7EA7\u7ED3\u6784\u6821\u9A8C\u88AB\u5757#${blockIndex}\u7834\u574F\uFF08${attribution.detail}\uFF09\uFF0C\u5DF2\u5355\u72EC\u56DE\u9000\u8BE5\u5757\uFF0C\u5176\u4F59\u7167\u5E38\u5199\u56DE`
          }))
        ],
        structureOk: true,
        replacements: isolated
      };
    }
  }
  return {
    text: prepared.plan.source,
    accepted: [],
    rejected: prepared.jobs.map((j) => ({
      blockIndex: j.blockIndex,
      reason: `\u6587\u6863\u7EA7\u7ED3\u6784\u6821\u9A8C\u672A\u901A\u8FC7\uFF08${describeDiffs(docCheck.diffs)}\uFF09\uFF0C\u65E0\u6CD5\u5F52\u56E0\u5230\u5355\u5757\uFF0C\u5DF2\u6574\u4F53\u653E\u5F03`
    })),
    structureOk: false,
    replacements: /* @__PURE__ */ new Map()
  };
}
function attributeDocDiffs(prepared, accepted, replacements, diffs) {
  if (diffs.length === 0 || accepted.length === 0) return null;
  const keys = new Set(diffs.map((d) => d.key));
  const suspects = /* @__PURE__ */ new Map();
  const sourceCounts = countStructure(prepared.plan.source);
  for (const blockIndex of accepted) {
    const text = replacements.get(blockIndex);
    if (text === void 0) continue;
    const single = reflow(prepared.plan, /* @__PURE__ */ new Map([[blockIndex, text]]));
    const check = validateStructure(prepared.plan.source, single.text, [], sourceCounts);
    const hit = check.diffs.filter((d) => keys.has(d.key)).map((d) => d.key);
    if (hit.length > 0) suspects.set(blockIndex, hit);
  }
  if (suspects.size === 0) return null;
  const drop = [...suspects.keys()];
  const detail = [...new Set([...suspects.values()].flat())].join("\u3001");
  return { drop, detail };
}
function preflightReport(prepared) {
  const { stats, jobs, skipped } = prepared;
  const lines = [];
  lines.push(`\u6B63\u6587\u5757 ${stats.blockCount} \u4E2A\uFF0C\u5176\u4E2D\u53EF\u53D1\u9001 ${jobs.length} \u4E2A\u3001\u8DF3\u8FC7 ${skipped.length} \u4E2A`);
  lines.push(`\u5B57\u7B26\uFF1A\u5171 ${stats.totalChars}\uFF0C\u5176\u4E2D\u6B63\u6587 ${stats.bodyChars}\uFF08${pct(stats.bodyChars, stats.totalChars)}\uFF09`);
  lines.push(`\u5207\u7247 ${stats.spanCount} \u6BB5`);
  const reasons = Object.entries(stats.protectedReasons).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
  if (reasons.length > 0) {
    lines.push("");
    lines.push("\u4FDD\u62A4\u533A\u5B57\u7B26\u5206\u5E03\uFF1A");
    for (const [k, n] of reasons) lines.push(`  ${String(k).padEnd(14, " ")} ${String(n)}`);
  }
  if (stats.chapterTitleLines.length > 0) {
    const total = stats.chapterTitleLines.length;
    lines.push("");
    lines.push(`\u8BC6\u522B\u4E3A\u7AE0\u8282\u540D\uFF08\u6574\u884C\u4FDD\u62A4\uFF0C\u4E0D\u53D1\u9001\u3001\u4E0D\u6392\u7248\uFF09\u5171 ${total} \u884C\uFF1A`);
    for (const t of stats.chapterTitleLines.slice(0, 8)) {
      lines.push(`  ${t.length > 30 ? `${t.slice(0, 30)}\u2026` : t}`);
    }
    if (total > 8) lines.push(`  \u2026\u53E6\u6709 ${total - 8} \u884C`);
    lines.push("  \u5982\u679C\u4F60\u4E0D\u5E0C\u671B\u8FD9\u4E9B\u884C\u88AB\u8DF3\u8FC7\uFF0C\u8BF7\u5728\u8BBE\u7F6E\u91CC\u5173\u95ED\u300C\u8BC6\u522B\u5E76\u4FDD\u62A4\u7AE0\u8282\u6807\u9898\u300D\u3002");
  }
  const multi = jobs.filter((j) => j.chunkCount > 1);
  if (multi.length > 0) {
    lines.push("");
    lines.push(`\u6709 ${multi.length} \u4E2A\u5757\u8D85\u8FC7\u5355\u6BB5\u4E0A\u9650\uFF0C\u5C06\u88AB\u7EE7\u7EED\u5207\u5757\uFF1A`);
    for (const j of multi.slice(0, 8)) lines.push(`  \u5757#${j.blockIndex}\uFF08${j.chars} \u5B57 \u2192 ${j.chunkCount} \u6BB5\uFF09`);
  }
  if (skipped.length > 0) {
    lines.push("");
    lines.push("\u8DF3\u8FC7\uFF1A");
    for (const s of skipped) lines.push(`  \u5757#${s.blockIndex}\uFF1A${s.reason}`);
  }
  const tokenTotal = jobs.reduce((n, j) => n + j.tokens.length, 0);
  lines.push("");
  lines.push(`\u884C\u5185 token \u5171 ${tokenTotal} \u4E2A\uFF0C\u5DF2\u88AB\u906E\u7F69\uFF08\u6A21\u578B\u770B\u4E0D\u5230\u5176\u539F\u6587\uFF09`);
  return lines.join("\n");
}
function selfCheck(text) {
  const prepared = prepare(text);
  const out = reflow(prepared.plan, /* @__PURE__ */ new Map()).text;
  if (out === text) {
    return { ok: true, message: `\u5F80\u8FD4\u4E00\u81F4\uFF1A${text.length} \u5B57\uFF0C${prepared.stats.blockCount} \u4E2A\u6B63\u6587\u5757` };
  }
  let i = 0;
  while (i < Math.min(out.length, text.length) && out[i] === text[i]) i++;
  return {
    ok: false,
    message: `\u5F80\u8FD4\u4E0D\u4E00\u81F4\uFF1A\u9996\u4E2A\u5DEE\u5F02\u5728\u7B2C ${i} \u5B57\u7B26\u9644\u8FD1
\u539F\u6587\uFF1A${JSON.stringify(text.slice(Math.max(0, i - 20), i + 20))}
\u8F93\u51FA\uFF1A${JSON.stringify(out.slice(Math.max(0, i - 20), i + 20))}`
  };
}
function pct(a, b) {
  if (b === 0) return "0%";
  return `${Math.round(a / b * 100)}%`;
}

// src/ui/reportModal.ts
var obsidian4 = __toESM(require("obsidian"));
var ReportModal = class extends obsidian4.Modal {
  body;
  heading;
  constructor(app, heading, body) {
    super(app);
    this.heading = heading;
    this.body = body;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.addClass("cf-report");
    contentEl.createEl("h3", { text: this.heading });
    contentEl.createEl("pre", { text: this.body, cls: "cf-report__body" });
    new obsidian4.Setting(contentEl).addButton(
      (b) => b.setButtonText("\u590D\u5236").onClick(async () => {
        try {
          if (typeof navigator === "undefined" || !navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
            throw new Error("\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u526A\u8D34\u677F");
          }
          await navigator.clipboard.writeText(this.body);
          new obsidian4.Notice("\u5DF2\u590D\u5236\u62A5\u544A\u5185\u5BB9");
        } catch (e) {
          new obsidian4.Notice(`\u590D\u5236\u5931\u8D25\uFF1A${e instanceof Error ? e.message : String(e)}`);
        }
      })
    ).addButton((b) => b.setButtonText("\u5173\u95ED").setCta().onClick(() => this.close()));
  }
  onClose() {
    this.contentEl.empty();
  }
};

// src/pipeline/gate.ts
function resolveCommitRange(input) {
  if (input.fingerprint(input.docNow) !== input.fingerprint(input.docBefore)) {
    return { ok: false, reason: "\u5904\u7406\u671F\u95F4\u6587\u6863\u5DF2\u88AB\u4FEE\u6539\uFF0C\u672C\u6B21\u5199\u56DE\u5DF2\u53D6\u6D88" };
  }
  return { ok: true };
}
function checkSelectionSpan(selection, selFrom, selTo) {
  if (selTo - selFrom !== selection.length) {
    return {
      ok: false,
      reason: `\u9009\u533A\u504F\u79FB\u5F02\u5E38\uFF08\u6587\u672C ${selection.length} \u5B57\u7B26\uFF0C\u8DE8\u5EA6 ${selTo - selFrom}\uFF09\uFF0C\u672C\u6B21\u4E0D\u5904\u7406`
    };
  }
  return { ok: true };
}

// src/pipeline/presets.ts
function only(base, keys) {
  const out = { ...base };
  for (const k of Object.keys(out)) out[k] = false;
  for (const k of keys) out[k] = true;
  return out;
}
function resolveOneClick(features, picked) {
  const out = { ...features };
  const useAll = picked.length === 0;
  for (const k of Object.keys(out)) {
    out[k] = features[k] === true && (useAll || picked.includes(k));
  }
  return out;
}
function resolveFeatures(preset, base, picked) {
  if (preset === "selection" || preset === "document") {
    return resolveOneClick(base, picked ?? []);
  }
  return singleFeature(preset, base);
}
function singleFeature(preset, base) {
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
function hasWork(features) {
  return enabledTasks(features).length > 0;
}

// src/pipeline/cleanup.ts
var NAMED_ENTITIES = {
  nbsp: "\xA0",
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  ldquo: "\u201C",
  rdquo: "\u201D",
  lsquo: "\u2018",
  rsquo: "\u2019",
  hellip: "\u2026",
  mdash: "\u2014",
  ndash: "\u2013",
  middot: "\xB7",
  emsp: "\u2003",
  ensp: "\u2002",
  thinsp: "\u2009"
};
function decodeHtmlEntities(text) {
  return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z][a-zA-Z0-9]*);/g, (whole, body) => {
    if (body.startsWith("#")) {
      const isHex = body[1] === "x" || body[1] === "X";
      const digits = isHex ? body.slice(2) : body.slice(1);
      const code = Number.parseInt(digits, isHex ? 16 : 10);
      if (!Number.isFinite(code) || code <= 0 || code > 1114111) return whole;
      if (code >= 55296 && code <= 57343) return whole;
      try {
        return String.fromCodePoint(code);
      } catch {
        return whole;
      }
    }
    const hit = NAMED_ENTITIES[body] ?? NAMED_ENTITIES[body.toLowerCase()];
    return hit ?? whole;
  });
}
var PAIRED_TAGS = "a|b|i|u|s|em|strong|span|font|small|big|p|div|h[1-6]|li|ul|ol|td|th|tr|table|blockquote|sup|sub|del|ins|code|pre";
var RE_PAIRED = new RegExp(`<\\/?(?:${PAIRED_TAGS})(?:\\s[^<>]*)?\\/?>`, "gi");
var RE_BR = /<br\s*\/?>/gi;
var RE_HTML_COMMENT = /<!--[\s\S]*?-->/g;
var RE_DROP_BLOCK = /<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi;
function cleanHtmlResidue(text) {
  let out = text;
  out = out.replace(RE_DROP_BLOCK, "");
  out = out.replace(RE_HTML_COMMENT, "");
  out = out.replace(RE_BR, "\n");
  out = out.replace(RE_PAIRED, "");
  out = decodeHtmlEntities(out);
  return out;
}
var POEM_LINE_MAX = 20;
function looksLikeVerse(lines) {
  const body = lines.map((l) => l.trim()).filter((l) => l !== "");
  if (body.length < 3) return false;
  if (body.some((l) => l.length > POEM_LINE_MAX)) return false;
  if (body.some((l) => looksLikeStructuralLine(l))) return false;
  const CLAUSE_END = /[。！？…：；、，,.;:!?」』”’）】》]$/;
  return !body.some((l) => CLAUSE_END.test(l));
}
function looksLikeStructuralLine(line) {
  const t = line.trim();
  if (t === "") return true;
  if (/^#{1,6}\s/.test(t)) return true;
  if (/^([-*+]|\d{1,9}[.)])\s/.test(t)) return true;
  if (/^>/.test(t)) return true;
  if (/^\[!/.test(t)) return true;
  return false;
}
function mergeHardBreaks(text) {
  const lines = text.split("\n");
  if (lines.length <= 1) return text;
  if (looksLikeVerse(lines)) return text;
  const out = [];
  const SENTENCE_END = /[。！？…：；」』”’）】》]$/;
  for (const line of lines) {
    if (out.length === 0) {
      out.push(line);
      continue;
    }
    const prev = out[out.length - 1];
    const prevT = prev.trimEnd();
    const curT = line.trim();
    const canMerge = prevT !== "" && curT !== "" && !looksLikeStructuralLine(line) && !looksLikeStructuralLine(prev) && !SENTENCE_END.test(prevT) && prevT.length <= 120 && curT.length <= 120 && // 上一行是完整对白（以闭引号收尾）时不合并
    !/[」』”’]$/.test(prevT);
    if (canMerge) {
      out[out.length - 1] = prevT + curT;
    } else {
      out.push(line);
    }
  }
  return out.join("\n");
}
function compressBlankLines(text) {
  const lines = text.split("\n");
  const out = [];
  let blankRun = 0;
  for (const line of lines) {
    if (line.trim() === "") {
      blankRun++;
      continue;
    }
    if (out.length > 0 && blankRun > 0) out.push("");
    blankRun = 0;
    out.push(line);
  }
  return out.join("\n");
}
var FULL_WIDTH_SPACE = "\u3000";
function normalizeHardBreakParagraphs(text) {
  let out = text.replace(/[ \t]+\r?\n[ \t\u3000]*(?=\r?\n[ \t\u3000]*\S)/g, "\n");
  out = out.replace(/(^|\n)((?:\r?\n)?[ \t\u3000]*#{1,6}[^\n]*[^\n])[ \t]*(\r?\n)(?=[ \t\u3000]*[^\n#\r\n])/g, "$1$2$3\n");
  return out;
}
function indentFirstLine(text) {
  const lines = text.split("\n");
  const out = lines.map((line) => {
    if (line.trim() === "") return line;
    if (looksLikeStructuralLine(line)) return line;
    if (line.startsWith(FULL_WIDTH_SPACE + FULL_WIDTH_SPACE)) return line;
    return FULL_WIDTH_SPACE + FULL_WIDTH_SPACE + line;
  });
  return out.join("\n");
}
function postProcess(text, flags) {
  let out = text;
  if (flags.compressBlank) out = compressBlankLines(out);
  out = normalizeHardBreakParagraphs(out);
  if (flags.indent) out = indentFirstLine(out);
  return out;
}
function preProcess(text, flags) {
  if (!flags.cleanHtml) return text;
  return cleanHtmlResidue(text);
}

// src/pipeline/localPresets.ts
var LOCAL_ONLY_PRESETS = /* @__PURE__ */ new Set([
  "html",
  // H01 解码实体 / 去残留标签
  "lines",
  // H02 合并块内硬换行
  "blankLines",
  // H09 压缩空行
  "indent"
  // H10 行首全角缩进
]);
function isLocalOnlyPreset(preset) {
  return LOCAL_ONLY_PRESETS.has(preset);
}
function applyLocalPreset(text, preset) {
  switch (preset) {
    case "html":
      return cleanHtmlResidue(text);
    case "blankLines":
      return compressBlankLines(text);
    case "indent":
      return indentFirstLine(text);
    case "lines":
      return mergeHardBreaks(text);
    default:
      return text;
  }
}

// src/pipeline/writeback.ts
function headingSpaceInsertions(text) {
  const out = [];
  const lines = splitLines(text);
  for (let i = 0; i < lines.length - 1; i++) {
    const cur = lines[i];
    if (!/^ {0,3}#{1,6}(?:[ \t]|$)/.test(cur.text)) continue;
    const next = lines[i + 1];
    const nextTrim = next.text.trimStart();
    if (next.text.trim() === "") continue;
    if (nextTrim.startsWith("#")) continue;
    out.push({ from: cur.end, to: cur.end, text: "\n" });
  }
  return out;
}
function buildBlockChanges(prepared, replacements) {
  const source = prepared.plan.source;
  const out = [];
  for (const b of prepared.plan.blocks) {
    const next = replacements.get(b.index);
    if (next === void 0) continue;
    const before = source.slice(b.from, b.to);
    if (next === before) continue;
    out.push({ from: b.from, to: b.to, text: next });
  }
  const inserts = headingSpaceInsertions(source);
  out.push(...inserts);
  return out.sort((a, b) => a.from - b.from);
}
function applyTextChanges(text, changes) {
  let out = text;
  for (let i = changes.length - 1; i >= 0; i -= 1) {
    const c = changes[i];
    out = out.slice(0, c.from) + c.text + out.slice(c.to);
  }
  return out;
}
function applyChanges(editor, changes, baseOffset = 0) {
  if (changes.length === 0) return 0;
  const payload = changes.map((c) => ({
    from: editor.offsetToPos(baseOffset + c.from),
    to: editor.offsetToPos(baseOffset + c.to),
    text: c.text
  }));
  editor.transaction({ changes: payload });
  return payload.length;
}

// src/pipeline/localSegment.ts
var SEG_PUNCT = /* @__PURE__ */ new Set(["\u3002", "\uFF01", "\uFF1F", "\u2026", "\u201D", "\u300D", "\u300F"]);
var DEFAULT_MIN_PARA_LEN = 300;
var DEFAULT_MIN_HITS = 2;
var SHORT_PARA_MIN_LEN = 80;
function minHitsFor(line, minParaLen, minHits) {
  if (minParaLen <= 1) return line.length >= 1 ? minHits : 0;
  if (line.length >= minParaLen) return minHits;
  if (line.length >= SHORT_PARA_MIN_LEN) return Math.max(2, minHits);
  return 0;
}
var DEFAULT_CHUNK_CHARS = 0;
function isBreakAt(text, i) {
  const punctIdx = i - 1;
  if (punctIdx < 0) return 0;
  const punct = text[punctIdx];
  if (!SEG_PUNCT.has(punct)) return 0;
  let j = i;
  while (j < text.length && (text[j] === " " || text[j] === "	" || text[j] === "\u3000")) j++;
  const wsLen = j - i;
  if (wsLen === 0) return 0;
  if (j >= text.length) return 0;
  const next = text[j];
  if (next === "\n" || next === "\r") return 0;
  if (wsLen > 1) return 0;
  if (punct === "\u2026") {
    if (/[，。！？、；：,.;:!?]/.test(next)) return 0;
  }
  if (punct === "\u201D" || punct === "\u300D" || punct === "\u300F") {
    const left = punct === "\u201D" ? "\u201C" : punct === "\u300D" ? "\u300C" : "\u300E";
    if (text.lastIndexOf(left, punctIdx) < 0) return 0;
  }
  const before = text[punctIdx - 1];
  if (before === void 0) return 0;
  if (before === " " || before === "	" || before === "\u3000") return 0;
  return wsLen;
}
function nonWs(s) {
  return s.replace(/\s/g, "").length;
}
function splitByPunctGap(text, opts = {}) {
  const minParaLen = opts.minParaLen ?? DEFAULT_MIN_PARA_LEN;
  const minHits = opts.minHits ?? DEFAULT_MIN_HITS;
  const chunkChars = opts.chunkChars ?? DEFAULT_CHUNK_CHARS;
  const lines = text.split("\n");
  const outLines = [];
  const breakOffsets = [];
  const breaksAt = [];
  let inserted = 0;
  let outOffset = 0;
  let sinceBreak = 0;
  for (const line of lines) {
    const need = minHitsFor(line, minParaLen, minHits);
    if (need === 0) {
      outLines.push(line);
      outOffset += line.length + 1;
      continue;
    }
    const hits = [];
    for (let i = 0; i < line.length; i++) {
      const wsLen = isBreakAt(line, i);
      if (wsLen > 0) hits.push(i);
    }
    if (hits.length < need) {
      outLines.push(line);
      outOffset += line.length + 1;
      continue;
    }
    let cursor = 0;
    let first = true;
    const pushBreak = () => {
      outLines.push("");
      breaksAt.push(outLines.length - 1);
      outOffset += 1;
      breakOffsets.push(outOffset);
      sinceBreak = 0;
    };
    for (const at of hits) {
      const piece = line.slice(cursor, at);
      if (piece.trim() === "") continue;
      sinceBreak += nonWs(piece);
      const asBreak = chunkChars > 0 && sinceBreak >= chunkChars;
      if (!first) {
        if (asBreak) {
          pushBreak();
        } else {
          outLines.push("");
          outOffset += 1;
        }
      } else if (asBreak) {
        sinceBreak = 0;
      }
      outLines.push(piece);
      outOffset += piece.length + 1;
      cursor = at + 1;
      first = false;
      inserted++;
    }
    const tail = line.slice(cursor);
    if (tail !== "") {
      sinceBreak += nonWs(tail);
      const tailBreak = chunkChars > 0 && sinceBreak >= chunkChars;
      if (!first) {
        if (tailBreak) {
          pushBreak();
        } else {
          outLines.push("");
          outOffset += 1;
        }
      } else if (tailBreak) {
        sinceBreak = 0;
      }
      outLines.push(tail);
      outOffset += tail.length + 1;
    }
    sinceBreak += 1;
  }
  const parts = [];
  let start = 0;
  for (const b of breaksAt) {
    parts.push(outLines.slice(start, b).join("\n"));
    start = b + 1;
  }
  parts.push(outLines.slice(start).join("\n"));
  return { text: outLines.join("\n"), parts, inserted, breakOffsets };
}
function reapplyPunctGaps(text, opts = {}) {
  const minParaLen = opts.minParaLen ?? DEFAULT_MIN_PARA_LEN;
  const minHits = opts.minHits ?? DEFAULT_MIN_HITS;
  const lines = text.split("\n");
  let changed = false;
  const out = [];
  for (const line of lines) {
    const need = minHitsFor(line, minParaLen, minHits);
    if (need === 0) {
      out.push(line);
      continue;
    }
    const hits = [];
    for (let i = 0; i < line.length; i++) {
      if (isBreakAt(line, i) > 0) hits.push(i);
    }
    if (hits.length < need) {
      out.push(line);
      continue;
    }
    let cursor = 0;
    const pieces = [];
    for (const at of hits) {
      const piece = line.slice(cursor, at);
      if (piece.trim() === "") continue;
      pieces.push(piece);
      cursor = at + 1;
    }
    if (cursor < line.length) pieces.push(line.slice(cursor));
    if (pieces.length > 1) {
      out.push(pieces.join("\n\n"));
      changed = true;
    } else {
      out.push(line);
    }
  }
  return changed ? out.join("\n") : text;
}

// src/ai/transport.ts
var sleep = (ms) => new Promise((r) => window.setTimeout(() => r(void 0), ms));
function endpoint(baseUrl) {
  const base = baseUrl.replace(/\/+$/, "");
  return /\/chat\/completions$/.test(base) ? base : `${base}/chat/completions`;
}
async function chat(req, fetcher, opts = {}) {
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
  let lastStatus;
  let failureKind;
  const key = req.apiKey.trim();
  const redact = (s) => key.length >= 8 ? s.split(key).join("***") : s;
  for (let attempt = 1; attempt <= retries + 1; attempt++) {
    try {
      const res = await fetcher(url, { method: "POST", headers, body });
      lastStatus = res.status;
      if (res.status >= 200 && res.status < 300) {
        let data;
        let parseError = "";
        const rawText = res.text ?? "";
        try {
          if (rawText.length > 0) {
            data = JSON.parse(rawText);
          } else if (res.json) {
            data = await res.json();
          }
        } catch (e) {
          parseError = e instanceof Error ? e.message : String(e);
        }
        if (data && !data.choices && res.json) {
          try {
            const alt = await res.json();
            if (alt?.choices) data = alt;
          } catch {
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
    } catch (e) {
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
function usageOf(data) {
  const raw = data?.usage;
  if (!raw || typeof raw !== "object") return void 0;
  const o = raw;
  const num = (v) => typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0;
  const prompt = num(o.prompt_tokens) || num(o.input_tokens);
  const completion = num(o.completion_tokens) || num(o.output_tokens);
  const details = o.prompt_tokens_details ?? o.input_tokens_details;
  const cached = num(o.prompt_cache_hit_tokens) || num(o.cache_read_input_tokens) || (details ? num(details.cached_tokens) : 0);
  if (prompt === 0 && completion === 0) return void 0;
  const hit = Math.min(cached, prompt);
  return { input: Math.max(0, prompt - hit), cachedInput: hit, output: completion };
}
function fingerprint(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return `${text.length.toString(16)}-${h.toString(16).padStart(8, "0")}`;
}

// src/ai/normalize.ts
function outputCandidates(raw) {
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
  const unique = [];
  for (const c of out) {
    if (c.length === 0 || seen.has(c)) continue;
    seen.add(c);
    unique.push(c);
  }
  return unique;
}
function pickValidOutput(job, raw, opts = {}) {
  for (const candidate of outputCandidates(raw)) {
    if (acceptModelOutput(job, candidate, opts).ok) return candidate;
  }
  return null;
}

// src/pipeline/runner.ts
function acceptOptionsFor(features) {
  const opts = {};
  const allowDelete = features.ads || features.watermark;
  if (allowDelete) {
    opts.maxShrink = 0.5;
    opts.allowSubsequence = true;
  }
  if (allowDelete) return opts;
  if (features.garble && features.maskedChars) {
    opts.minSimilarity = 0.96;
    opts.maxShrink = 0.01;
  } else if (features.garble) {
    opts.minSimilarity = 0.98;
    opts.maxShrink = 0.01;
  } else if (features.maskedChars) {
    opts.minSimilarity = 0.97;
    opts.maxShrink = 0.01;
  }
  return opts;
}
function buildRunUnits(prepared, opts) {
  const maxChars = chunkMaxChars(opts.maxTokens);
  const chapterSpans = chapterSpansOf(prepared.plan.source, prepared.stats.chapterTitleLines);
  const segments = segmentText({
    text: prepared.plan.source,
    scope: opts.range,
    chapters: chapterSpans,
    targetChars: maxChars
  });
  const blockRange = new Map(prepared.plan.blocks.map((b) => [b.index, b]));
  const units = [];
  for (const seg of segments) {
    for (const job of prepared.jobs) {
      const b = blockRange.get(job.blockIndex);
      if (!b) continue;
      const from = Math.max(seg.from, b.from);
      const to = Math.min(seg.to, b.to);
      if (to <= from) continue;
      units.push({ job, from: from - b.from, to: to - b.from });
    }
  }
  for (const job of prepared.jobs) {
    if (!units.some((u) => u.job.blockIndex === job.blockIndex)) {
      units.push({ job, from: 0, to: job.masked.length });
    }
  }
  const gapOfBlock = /* @__PURE__ */ new Map();
  for (const job of prepared.jobs) {
    const chunks = splitBlock(job.masked, chunkMaxChars(opts.maxTokens));
    if (chunks.length <= 1) continue;
    const gaps = [];
    for (let i = 0; i + 1 < chunks.length; i++) {
      gaps.push(job.masked.slice(chunks[i].to, chunks[i + 1].from));
    }
    gaps.push("");
    gapOfBlock.set(job.blockIndex, gaps);
  }
  for (const u of units) {
    const gaps = gapOfBlock.get(u.job.blockIndex);
    if (!gaps) continue;
    const chunks = splitBlock(u.job.masked, chunkMaxChars(opts.maxTokens));
    let idx = 0;
    for (const [i, c] of chunks.entries()) {
      if (c.from <= u.from && u.to <= c.to) idx = i;
    }
    u.local = { gapAfter: gaps[idx] ?? "" };
  }
  return { units, total: units.length };
}
function buildContextOf(ordered) {
  const idxOf = /* @__PURE__ */ new Map();
  ordered.forEach((j, i) => idxOf.set(j.blockIndex, i));
  return (blockIndex) => {
    const at = idxOf.get(blockIndex);
    if (at === void 0) return { before: "", after: "" };
    const tail = (t, n) => t.split("\n").filter((x) => x.trim() !== "").slice(-n).join("\n");
    const head = (t, n) => t.split("\n").filter((x) => x.trim() !== "").slice(0, n).join("\n");
    return {
      before: at > 0 ? tail(ordered[at - 1].raw, 2) : "",
      after: at + 1 < ordered.length ? head(ordered[at + 1].raw, 2) : ""
    };
  };
}
function accumulateUsage(usage, delta) {
  if (!delta) return usage;
  return {
    input: usage.input + delta.input,
    cachedInput: usage.cachedInput + delta.cachedInput,
    output: usage.output + delta.output
  };
}
function restoreBodyBoundary(bodyText, text) {
  const headIn = /^\s*/.exec(bodyText)?.[0] ?? "";
  const tailIn = /\s*$/.exec(bodyText)?.[0] ?? "";
  return headIn + text.replace(/^\s+/, "").replace(/\s+$/, "") + tailIn;
}
function requestBody(opts, system, bodyText, ctx) {
  return chat(
    {
      baseUrl: opts.model.baseUrl,
      apiKey: opts.model.apiKey,
      model: opts.model.model,
      system,
      // 按 ColorTxt 的写法组织 user 消息：正文夹在上/下文参考之间
      user: buildUserMessage({
        text: bodyText,
        contextBefore: ctx.before,
        contextAfter: ctx.after
      }),
      maxTokens: completionBudget(bodyText.length, opts.maxTokens),
      // 排版不需要思考过程：关掉它，把 token 全留给正文
      reasoning: false
    },
    opts.fetcher
  );
}
function createRunState(units) {
  const jobOfBlock = /* @__PURE__ */ new Map();
  for (const u of units) jobOfBlock.set(u.job.blockIndex, u.job);
  return {
    jobOfBlock,
    done: 0,
    requests: 0,
    attemptNo: 0,
    aborted: false,
    usage: { input: 0, cachedInput: 0, output: 0 },
    piecesByBlock: /* @__PURE__ */ new Map(),
    spansByBlock: /* @__PURE__ */ new Map(),
    errorByBlock: /* @__PURE__ */ new Map(),
    rejectReasonByBlock: /* @__PURE__ */ new Map(),
    retriedBlocks: []
  };
}
function makeWhereOf(jobOfBlock) {
  return (blockIndex) => {
    const job = jobOfBlock.get(blockIndex);
    if (!job) return "?";
    const head = job.raw.trim().replace(/\s+/g, "\u2423").slice(0, 16);
    return `\u884C${job.lineStart}-${job.lineEnd} ${job.chars}\u5B57 \u300C${head}\u2026\u300D`;
  };
}
async function runInitialRequests(state, units, total, opts, system, contextOf, results, failed, skipped) {
  for (const unit of units) {
    const job = unit.job;
    if (opts.shouldAbort?.()) {
      state.aborted = true;
      break;
    }
    if (job.masked.trim().length === 0) {
      skipped.push({ blockIndex: job.blockIndex, reason: "\u7A7A\u767D\u5757\uFF0C\u672A\u53D1\u9001" });
      continue;
    }
    let error = null;
    let errorKind;
    const piece = job.masked.slice(unit.from, unit.to);
    const bodyText = splitByPunctGap(piece).text;
    if (bodyText.trim() !== "") {
      const ctxFor = contextOf(job.blockIndex);
      state.attemptNo++;
      opts.onAttempt?.({
        blockIndex: job.blockIndex,
        chunkIndex: 0,
        chunkCount: 1,
        attempt: state.attemptNo
      });
      const res = await requestBody(opts, system, bodyText, ctxFor);
      state.requests += res.attempts;
      state.usage = accumulateUsage(state.usage, res.usage);
      if (!res.ok || typeof res.text !== "string") {
        error = res.error ?? "\u54CD\u5E94\u4E3A\u7A7A";
        errorKind = res.failureKind ?? "network";
      }
      if (error === null && typeof res.text === "string") {
        const body = restoreBodyBoundary(bodyText, res.text);
        const acc = state.piecesByBlock.get(job.blockIndex) ?? [];
        acc.push(body);
        state.piecesByBlock.set(job.blockIndex, acc);
        const spans = state.spansByBlock.get(job.blockIndex) ?? [];
        spans.push({ from: unit.from, to: unit.to, text: body });
        state.spansByBlock.set(job.blockIndex, spans);
        state.done++;
        opts.onProgress?.(state.done, total, `\u5757#${job.blockIndex}`);
      }
      if (error !== null) {
        state.errorByBlock.set(job.blockIndex, { reason: error, kind: errorKind });
      }
    }
  }
}
async function retryRejectedBlocks(prepared, fin, state, units, total, opts, system, contextOf, whereOf, acceptOpts, retryRejected, results) {
  const acceptedSoFar = new Set(fin.accepted);
  diag("retry: \u88AB\u62D2\u5757\u91CD\u6295\u5F00\u59CB", {
    maxRounds: retryRejected,
    blocks: [...state.rejectReasonByBlock.keys()].filter((i) => !acceptedSoFar.has(i) && !state.errorByBlock.has(i)).length,
    reasons: [...state.rejectReasonByBlock.entries()].filter(([i]) => !acceptedSoFar.has(i) && !state.errorByBlock.has(i)).slice(0, 8).map(([i, r]) => `#${i} ${r}`)
  });
  const unitCountByBlock = /* @__PURE__ */ new Map();
  for (const u of units) unitCountByBlock.set(u.job.blockIndex, (unitCountByBlock.get(u.job.blockIndex) ?? 0) + 1);
  for (let round = 1; round <= retryRejected; round++) {
    const pending = /* @__PURE__ */ new Map();
    for (const unit of units) {
      const idx = unit.job.blockIndex;
      if (acceptedSoFar.has(idx) || state.errorByBlock.has(idx)) continue;
      if ((unitCountByBlock.get(idx) ?? 0) > 1) continue;
      if (!state.rejectReasonByBlock.has(idx)) continue;
      if (!pending.has(idx)) pending.set(idx, unit);
    }
    if (pending.size === 0) break;
    for (const [blockIndex, unit] of pending) {
      if (opts.shouldAbort?.()) {
        state.aborted = true;
        break;
      }
      const job = unit.job;
      const piece = job.masked.slice(unit.from, unit.to);
      const bodyText = splitByPunctGap(piece).text;
      if (bodyText.trim() === "") continue;
      const lastReason = state.rejectReasonByBlock.get(blockIndex) ?? "\u672A\u77E5\u539F\u56E0";
      state.attemptNo++;
      opts.onAttempt?.({
        blockIndex,
        chunkIndex: 0,
        chunkCount: 1,
        attempt: state.attemptNo,
        retryReason: lastReason
      });
      const res = await requestBody(opts, system, bodyText, contextOf(blockIndex));
      state.requests += res.attempts;
      state.usage = accumulateUsage(state.usage, res.usage);
      if (!res.ok || typeof res.text !== "string") {
        state.errorByBlock.set(blockIndex, { reason: res.error ?? "\u54CD\u5E94\u4E3A\u7A7A", kind: res.failureKind ?? "network" });
        continue;
      }
      const body = restoreBodyBoundary(bodyText, res.text);
      const picked = pickValidOutput(job, body, acceptOpts) ?? body;
      results.push({ blockIndex, output: reapplyPunctGaps(picked) });
      state.retriedBlocks.push(blockIndex);
      state.done++;
      opts.onProgress?.(state.done, total, `\u5757#${blockIndex} \u91CD\u8BD5`);
    }
    if (state.aborted) break;
    fin = finalize(prepared, results, acceptOpts);
    for (const r of fin.rejected) state.rejectReasonByBlock.set(r.blockIndex, r.reason);
    for (const i of fin.accepted) acceptedSoFar.add(i);
  }
  return fin;
}
async function runPipeline(prepared, opts) {
  const retryRejected = Math.max(0, opts.retryRejected ?? 0);
  const { units, total } = buildRunUnits(prepared, opts);
  opts.onTotal?.(total);
  const system = assembleSystemPrompt({
    features: opts.features,
    range: opts.range,
    skill: opts.skill,
    taskPrompts: opts.taskPrompts,
    // HTML 清理关掉时，必须显式告诉模型保留标签，否则它会当垃圾删掉
    keepHtml: !opts.features.htmlClean,
    // 本次管线总会附带相邻块参考，因此这里恒为 true，
    // 让 system prompt 里带上「参考仅供理解、勿写入输出」的约束。
    contextBefore: units.length > 0 ? "has-context" : ""
  });
  const results = [];
  const failed = [];
  const skipped = prepared.skipped.map((s) => ({
    blockIndex: s.blockIndex,
    reason: s.reason
  }));
  const contextOf = buildContextOf(prepared.jobs);
  const acceptOpts = acceptOptionsFor(opts.features);
  const state = createRunState(units);
  const whereOf = makeWhereOf(state.jobOfBlock);
  await runInitialRequests(state, units, total, opts, system, contextOf, results, failed, skipped);
  for (const [blockIndex, pieces] of state.piecesByBlock) {
    const job = state.jobOfBlock.get(blockIndex);
    if (!job) continue;
    const err = state.errorByBlock.get(blockIndex);
    if (err) {
      failed.push({ blockIndex, reason: err.reason, kind: err.kind });
      continue;
    }
    const spans = (state.spansByBlock.get(blockIndex) ?? []).slice().sort((a, b) => a.from - b.from);
    let joined;
    if (spans.length > 0) {
      joined = spans[0].text;
      for (let i = 1; i < spans.length; i++) {
        const gap = job.masked.slice(spans[i - 1].to, spans[i].from);
        joined += gap + spans[i].text;
      }
    } else {
      joined = pieces.join("");
    }
    const picked = pickValidOutput(job, joined, acceptOpts) ?? joined;
    results.push({ blockIndex, output: reapplyPunctGaps(picked) });
  }
  for (const [blockIndex, err] of state.errorByBlock) {
    if (!state.piecesByBlock.has(blockIndex)) {
      failed.push({ blockIndex, reason: err.reason, kind: err.kind });
      diag("\u5757\u5931\u8D25", {
        block: `#${blockIndex}`,
        kind: err.kind ?? "?",
        reason: err.reason,
        where: whereOf(blockIndex)
      });
    }
  }
  let fin = finalize(prepared, results, acceptOpts);
  for (const r of fin.rejected) {
    if (!state.rejectReasonByBlock.has(r.blockIndex)) state.rejectReasonByBlock.set(r.blockIndex, r.reason);
  }
  if (fin.rejected.length > 0) {
    diag("\u9996\u8F6E\u88AB\u62D2", {
      count: fin.rejected.length,
      detail: fin.rejected.slice(0, 20).map((r) => `#${r.blockIndex} ${r.reason} @${whereOf(r.blockIndex)}`)
    });
  }
  if (!state.aborted && retryRejected > 0) {
    fin = await retryRejectedBlocks(prepared, fin, state, units, total, opts, system, contextOf, whereOf, acceptOpts, retryRejected, results);
  }
  return {
    preview: fin.text,
    accepted: fin.accepted,
    // 重投后通过的块，首轮的失败记录不该再出现在结果里：
    // 否则报告会同时说「块#0 被拒」和「块#0 已写入」，自相矛盾。
    // 日志里已经留下了「首轮被拒」这一行，追溯不受影响。
    rejected: [
      ...failed.filter((f) => !state.retriedBlocks.includes(f.blockIndex)),
      ...fin.rejected.filter((r) => !state.retriedBlocks.includes(r.blockIndex))
    ],
    skipped,
    replacements: fin.replacements,
    structureOk: fin.structureOk,
    aborted: state.aborted,
    requests: state.requests,
    retriedBlocks: state.retriedBlocks,
    // H13：中止且已有通过校验的块 → 允许带着这部分进 Diff 审阅
    abortedWithPartial: state.aborted && fin.accepted.length > 0,
    usage: state.usage
  };
}

// src/pipeline/outcome.ts
function chapterNote(prepared) {
  const n = prepared.stats.chapterTitleLines.length;
  return n > 0 ? `\uFF1B\u53E6\u6709 ${n} \u884C\u88AB\u8BC6\u522B\u4E3A\u7AE0\u8282\u540D\uFF0C\u672A\u53C2\u4E0E\u6392\u7248` : "";
}
function decideOutcome(result, prepared) {
  if (result.aborted) {
    if (!result.abortedWithPartial) {
      return {
        kind: "skip",
        reason: "aborted",
        message: "\u5DF2\u4E2D\u6B62\uFF0C\u672C\u6B21\u4E0D\u5199\u5165\u4EFB\u4F55\u4FEE\u6539",
        ui: { kind: "notice" }
      };
    }
  }
  if (!result.structureOk) {
    return {
      kind: "skip",
      reason: "structure",
      message: "\u6587\u6863\u7EA7\u7ED3\u6784\u6821\u9A8C\u672A\u901A\u8FC7\uFF0C\u5DF2\u6574\u4F53\u653E\u5F03",
      ui: { kind: "report", title: "\u5DF2\u653E\u5F03\u5199\u5165", includeSkipped: false }
    };
  }
  if (result.accepted.length === 0) {
    return {
      kind: "skip",
      reason: "no-accepted",
      message: `\u6CA1\u6709\u6B63\u6587\u5757\u901A\u8FC7\u6821\u9A8C${chapterNote(prepared)}`,
      ui: { kind: "report", title: "\u6CA1\u6709\u53EF\u5199\u5165\u7684\u4FEE\u6539", includeSkipped: true }
    };
  }
  const verified = /* @__PURE__ */ new Map();
  for (const index of result.accepted) {
    const text = result.replacements.get(index);
    if (text !== void 0) verified.set(index, text);
  }
  const changes = buildBlockChanges(prepared, verified);
  if (changes.length === 0) {
    return {
      kind: "skip",
      reason: "no-change",
      message: `\u6A21\u578B\u8FD4\u56DE\u4E0E\u539F\u6587\u4E00\u81F4\uFF1A${result.accepted.length} \u4E2A\u5757\u901A\u8FC7\u6821\u9A8C\uFF0C\u4F46\u6CA1\u6709\u6587\u5B57\u53D8\u5316${chapterNote(prepared)}`,
      ui: { kind: "notice" }
    };
  }
  return {
    kind: "write",
    changes,
    message: `${result.aborted ? "\u5DF2\u4E2D\u6B62\uFF0C\u4EC5\u5199\u5165\u5DF2\u5B8C\u6210\u90E8\u5206\uFF1A" : "\u5DF2\u5B8C\u6210 "}${result.requests} \u6B21\u8BF7\u6C42\uFF0C${changes.length} \u5904\u5F85\u5199\u5165${chapterNote(prepared)}`
  };
}

// src/pipeline/diff.ts
function splitForDiff(text) {
  const t = text.endsWith("\n") ? text.slice(0, -1) : text;
  return t.split("\n");
}
function diffLines(before, after, opts = {}) {
  const a = splitForDiff(before);
  const b = splitForDiff(after);
  const norm = (s) => opts.ignoreWhitespace ? s.replace(/\s+/g, "") : s;
  const na = a.map(norm);
  const nb = b.map(norm);
  const n = a.length;
  const m = b.length;
  let pre = 0;
  while (pre < n && pre < m && na[pre] === nb[pre]) pre++;
  let suf = 0;
  while (suf < n - pre && suf < m - pre && na[n - 1 - suf] === nb[m - 1 - suf]) suf++;
  const midA = a.slice(pre, n - suf);
  const midB = b.slice(pre, m - suf);
  const midNA = na.slice(pre, n - suf);
  const midNB = nb.slice(pre, m - suf);
  const mn = midA.length;
  const mm = midB.length;
  const lcs = Array.from({ length: mn + 1 }, () => new Array(mm + 1).fill(0));
  for (let i2 = mn - 1; i2 >= 0; i2--) {
    for (let j2 = mm - 1; j2 >= 0; j2--) {
      lcs[i2][j2] = midNA[i2] === midNB[j2] ? lcs[i2 + 1][j2 + 1] + 1 : Math.max(lcs[i2 + 1][j2], lcs[i2][j2 + 1]);
    }
  }
  const lines = [];
  for (let k = 0; k < pre; k++) {
    lines.push({ kind: "equal", beforeLine: k + 1, afterLine: k + 1, text: a[k] });
  }
  let i = 0;
  let j = 0;
  while (i < mn && j < mm) {
    if (midNA[i] === midNB[j]) {
      lines.push({ kind: "equal", beforeLine: pre + i + 1, afterLine: pre + j + 1, text: midA[i] });
      i++;
      j++;
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      lines.push({ kind: "del", beforeLine: pre + i + 1, afterLine: null, text: midA[i] });
      i++;
    } else {
      lines.push({ kind: "add", beforeLine: null, afterLine: pre + j + 1, text: midB[j] });
      j++;
    }
  }
  while (i < mn) {
    lines.push({ kind: "del", beforeLine: pre + i + 1, afterLine: null, text: midA[i] });
    i++;
  }
  while (j < mm) {
    lines.push({ kind: "add", beforeLine: null, afterLine: pre + j + 1, text: midB[j] });
    j++;
  }
  for (let k = 0; k < suf; k++) {
    const bi = n - suf + k;
    const ai = m - suf + k;
    lines.push({ kind: "equal", beforeLine: bi + 1, afterLine: ai + 1, text: a[bi] });
  }
  let added = 0;
  let removed = 0;
  for (const l of lines) {
    if (l.kind === "add") added++;
    else if (l.kind === "del") removed++;
  }
  return { lines, hunks: buildHunks(lines), added, removed, identical: added === 0 && removed === 0 };
}
function buildHunks(lines) {
  const hunks = [];
  const MERGE_GAP = 2;
  let cur = null;
  let equalRun = 0;
  const flush = () => {
    if (cur) hunks.push(cur);
    cur = null;
  };
  for (let idx = 0; idx < lines.length; idx++) {
    const line = lines[idx];
    if (line.kind === "equal") {
      equalRun++;
      if (cur && equalRun > MERGE_GAP) flush();
      continue;
    }
    equalRun = 0;
    if (!cur) {
      cur = {
        index: hunks.length,
        from: idx,
        to: idx + 1,
        beforeStart: line.beforeLine ?? (lines[idx - 1]?.beforeLine ?? 0) + 1,
        afterStart: line.afterLine ?? (lines[idx - 1]?.afterLine ?? 0) + 1,
        added: 0,
        removed: 0
      };
    } else {
      cur.to = idx + 1;
    }
    if (line.kind === "add") cur.added++;
    else cur.removed++;
  }
  flush();
  return hunks.map((h, i) => ({ ...h, index: i }));
}
function describeDiff(result) {
  if (result.identical) return "\u6392\u7248\u7ED3\u679C\u4E0E\u539F\u6587\u5B8C\u5168\u4E00\u81F4\uFF0C\u6CA1\u6709\u53EF\u5E94\u7528\u7684\u53D8\u5316";
  const hunkText = result.hunks.length === 1 ? "1 \u5904" : `${result.hunks.length} \u5904`;
  return `\u5171 ${hunkText}\u5DEE\u5F02\uFF08+${result.added} / \u2212${result.removed} \u884C\uFF09\uFF0C\u9010\u5904\u786E\u8BA4\u540E\u518D\u5E94\u7528`;
}
function foldUnchanged(result, context = 3) {
  const keep = /* @__PURE__ */ new Set();
  for (const h of result.hunks) {
    for (let i = Math.max(0, h.from - context); i < Math.min(result.lines.length, h.to + context); i++) {
      keep.add(i);
    }
  }
  const lines = [];
  const foldedAbove = /* @__PURE__ */ new Map();
  let hidden = 0;
  for (let i = 0; i < result.lines.length; i++) {
    if (keep.has(i)) {
      if (hidden > 0) {
        foldedAbove.set(lines.length, hidden);
        hidden = 0;
      }
      lines.push(result.lines[i]);
    } else {
      hidden++;
    }
  }
  if (hidden > 0) foldedAbove.set(lines.length, hidden);
  return { lines, foldedAbove };
}

// src/ui/floatingBehavior.ts
var obsidian5 = __toESM(require("obsidian"));
function clampPercent(v) {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(100, v));
}
function isEditorHit(target) {
  const el = target;
  if (!el || typeof el.closest !== "function") return false;
  return el.closest(".cm-editor") !== null || el.closest(".markdown-source-view") !== null;
}
var FloatingBehavior = class {
  modal;
  opts;
  dragging = false;
  dragOffset = { x: 0, y: 0 };
  dimmed = false;
  headerEl = null;
  /** 用于移除全局监听 */
  cleanups = [];
  constructor(modal, opts) {
    this.modal = modal;
    this.opts = opts;
  }
  /** 在 onOpen 里调用。返回的清理函数在 onClose 里必须调用 */
  install() {
    const modalEl = this.modal.modalEl;
    const containerEl = this.modal.containerEl;
    containerEl.addClass("cf-find-container");
    modalEl.addClass("cf-find-dialog");
    const bg = containerEl.querySelector(".modal-bg");
    if (bg) {
      bg.addClass("cf-find-backdrop");
      const swallow = (e) => {
        e.stopPropagation();
        this.setDimmed(true);
      };
      bg.addEventListener("click", swallow, true);
      this.cleanups.push(() => bg.removeEventListener("click", swallow, true));
    }
    const modalAsAny = this.modal;
    modalAsAny.onClickOutside = () => {
    };
    this.makeDraggable(modalEl);
    const onDocPointerDown = (e) => {
      const inside = modalEl.contains(e.target);
      if (inside) {
        this.setDimmed(false);
        return;
      }
      if (isEditorHit(e.target) || !inside) this.setDimmed(true);
    };
    activeDocument.addEventListener("pointerdown", onDocPointerDown, true);
    this.cleanups.push(
      () => activeDocument.removeEventListener("pointerdown", onDocPointerDown, true)
    );
    const onBgDown = () => this.setDimmed(true);
    bg?.addEventListener("pointerdown", onBgDown);
    this.cleanups.push(() => bg?.removeEventListener("pointerdown", onBgDown));
    this.mountOpacitySlider();
    this.mountCloseButton();
    const saved = this.opts.getPosition?.();
    if (saved) this.placeAt(saved.x, saved.y);
    this.setDimmed(false);
  }
  /** 在 onClose 里调用，摘掉所有全局监听 */
  dispose() {
    for (const fn of this.cleanups) fn();
    this.cleanups = [];
  }
  // ---------------- 拖动 ----------------
  makeDraggable(modalEl) {
    const handle = modalEl.querySelector(".modal-header") ?? modalEl.querySelector(".modal-title");
    if (!handle) return;
    this.headerEl = handle;
    handle.addClass("cf-find__handle");
    handle.title = "\u6309\u4F4F\u62D6\u52A8";
    const onDown = (e) => {
      if (e.button !== 0) return;
      const t = e.target;
      if (t?.closest("input, button, select, textarea, .cf-find__opacity")) return;
      const rect = modalEl.getBoundingClientRect();
      this.placeAt(rect.left, rect.top);
      this.dragging = true;
      this.dragOffset = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      this.setDimmed(false);
      modalEl.addClass("cf-find--dragging");
      handle.setPointerCapture?.(e.pointerId);
      e.preventDefault();
    };
    const onMove = (e) => {
      if (!this.dragging) return;
      const x = e.clientX - this.dragOffset.x;
      const y = e.clientY - this.dragOffset.y;
      this.placeAt(x, y);
      e.preventDefault();
    };
    const onUp = (e) => {
      if (!this.dragging) return;
      this.dragging = false;
      modalEl.removeClass("cf-find--dragging");
      handle.releasePointerCapture?.(e.pointerId);
      const rect = modalEl.getBoundingClientRect();
      this.opts.setPosition?.({ x: rect.left, y: rect.top });
    };
    handle.addEventListener("pointerdown", onDown);
    activeDocument.addEventListener("pointermove", onMove);
    activeDocument.addEventListener("pointerup", onUp);
    this.cleanups.push(() => {
      handle.removeEventListener("pointerdown", onDown);
      activeDocument.removeEventListener("pointermove", onMove);
      activeDocument.removeEventListener("pointerup", onUp);
      handle.removeClass("cf-find__handle");
    });
  }
  /** 把浮层钉在指定位置。会先转成 fixed 定位，脱离 Modal 的居中布局 */
  placeAt(x, y) {
    const el = this.modal.modalEl;
    const vw = Number.isFinite(window.innerWidth) ? window.innerWidth : 0;
    const vh = Number.isFinite(window.innerHeight) ? window.innerHeight : 0;
    const rect = el.getBoundingClientRect();
    const clampedX = vw > 0 ? Math.max(0, Math.min(x, Math.max(0, vw - rect.width))) : Math.max(0, x);
    const clampedY = vh > 0 ? Math.max(0, Math.min(y, Math.max(0, vh - rect.height))) : Math.max(0, y);
    el.classList.add("is-placed");
    el.setCssProps({
      "--cf-find-left": `${clampedX}px`,
      "--cf-find-top": `${clampedY}px`,
      "--cf-find-max-height": `calc(100vh - ${clampedY + 8}px)`
    });
  }
  // ---------------- 透明度 ----------------
  setDimmed(on) {
    if (this.dragging && on) return;
    this.dimmed = on;
    const t = clampPercent(this.opts.getOpacity());
    const el = this.modal.modalEl;
    if (!on || t === 0) {
      el.classList.remove("cf-find--dimmed");
      return;
    }
    el.setCssProps({ "--cf-find-opacity": String(1 - t / 100) });
    el.classList.add("cf-find--dimmed");
  }
  /**
   * 需求 5：右上角关闭按钮。
   *
   * 放在标题栏（与滑块同一行），用 setIcon 复用 Obsidian 内置图标，
   * 不自绘 ✕ 字符——图标随主题着色，深色主题下不会变成黑点。
   */
  mountCloseButton() {
    if (!this.opts.onRequestClose) return;
    const host = this.headerEl;
    if (!host) return;
    if (host.querySelector(".cf-float-close")) return;
    const btn = host.createDiv({ cls: "cf-float-close" });
    btn.setAttribute("role", "button");
    btn.setAttribute("aria-label", "\u5173\u95ED");
    btn.title = "\u5173\u95ED";
    (0, obsidian5.setIcon)(btn, "x");
    const onDown = (e) => {
      e.stopPropagation();
      e.preventDefault();
      this.opts.onRequestClose?.();
    };
    btn.addEventListener("pointerdown", onDown);
    this.cleanups.push(() => {
      btn.removeEventListener("pointerdown", onDown);
      btn.remove();
    });
  }
  /** 需求 3：滑块放在标题栏右侧，不挤占内容区 */
  mountOpacitySlider() {
    if (!this.headerEl) return;
    if (this.headerEl.querySelector(".cf-find__opacity")) return;
    const wrap = this.headerEl.createDiv({ cls: "cf-find__opacity" });
    const label = wrap.createSpan({ cls: "cf-find__opacity-label", text: "\u900F\u660E\u5EA6" });
    label.title = "\u70B9\u51FB\u6587\u6863\u65F6\u7684\u900F\u660E\u5EA6\uFF1A0% \u5B8C\u5168\u4E0D\u900F\u660E\uFF0C100% \u5B8C\u5168\u900F\u660E";
    const slider = wrap.createEl("input", { cls: "cf-find__opacity-slider" });
    slider.type = "range";
    slider.min = "0";
    slider.max = "100";
    slider.step = "5";
    slider.value = String(this.opts.getOpacity());
    const readout = wrap.createSpan({
      cls: "cf-find__opacity-value",
      text: `${slider.value}%`
    });
    slider.addEventListener("input", () => {
      const v = Number(slider.value);
      readout.textContent = `${v}%`;
      this.opts.setOpacity(v);
      if (this.dimmed) this.setDimmed(true);
    });
  }
};

// src/ui/reviewModal.ts
var obsidian6 = __toESM(require("obsidian"));
var ReviewModal = class extends obsidian6.Modal {
  payload;
  onApply;
  /** 视图状态：空白差异与折叠未更改 */
  ignoreWhitespace = false;
  folded = true;
  cursor = 0;
  diff;
  bodyEl = null;
  summaryEl = null;
  /** 「第几处 / 共几处」的位置指示 */
  posEl = null;
  /** 悬浮行为：拖动、失焦半透明、滚轮穿透 */
  behavior = null;
  /** 点正文后的透明度（0=不透明，100=全透明）。可拖滑块调整 */
  dimOpacity = 40;
  /**
   * 2026-12-10：删掉第 4 个参数 `onContinue`（原「继续美化」回调）。
   * 按钮与回调一起下线——只删按钮留着参数，会变成「传了没人用」的死参数，
   * 调用点也还在为它拼一个空函数。
   */
  constructor(app, payload, onApply) {
    super(app);
    this.payload = payload;
    this.onApply = onApply;
    this.diff = diffLines(payload.before, payload.after);
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.addClass("cf-review");
    this.modalEl.addClass("cf-review-shell");
    contentEl.createEl("h3", { text: "\u6392\u7248\u5BA1\u9605" });
    this.behavior = new FloatingBehavior(this, {
      getOpacity: () => this.dimOpacity,
      setOpacity: (v) => {
        this.dimOpacity = v;
      },
      // 右上角关闭按钮：与「取消」同一语义（都不写回），
      // 复用 close() 而不是自己写关闭流程，保证 onClose 的清理逻辑只有一份。
      onRequestClose: () => this.close()
    });
    this.behavior.install();
    this.renderHeader();
    this.bodyEl = contentEl.createDiv({ cls: "cf-review__diff" });
    const buttons = new obsidian6.Setting(contentEl).addButton((b) => b.setButtonText("\u53D6\u6D88").onClick(() => this.close()));
    buttons.addButton(
      (b) => b.setButtonText(this.payload.partial ? "\u5E94\u7528\u5DF2\u5B8C\u6210\u90E8\u5206" : "\u5E94\u7528").setCta().onClick(() => {
        this.close();
        this.onApply();
      })
    );
    this.renderDiff();
  }
  renderHeader() {
    const { contentEl } = this;
    const { applied, rejected, note, partial } = this.payload;
    const summary = rejected.length === 0 ? `\u5171 ${applied.length} \u4E2A\u6B63\u6587\u5757\u901A\u8FC7\u6821\u9A8C` : `${applied.length} \u4E2A\u901A\u8FC7\uFF0C${rejected.length} \u4E2A\u88AB\u62D2\uFF08\u88AB\u62D2\u7684\u5757\u4FDD\u7559\u539F\u6587\uFF09`;
    contentEl.createEl("p", { text: summary });
    if (partial) {
      contentEl.createEl("p", {
        cls: "cf-review__note",
        text: "\u672C\u6B21\u4E3A\u4E2D\u6B62\u540E\u7684\u90E8\u5206\u7ED3\u679C\uFF1A\u53EA\u5305\u542B\u5DF2\u5B8C\u6210\u7684\u5757\uFF0C\u5176\u4F59\u6BB5\u843D\u4FDD\u6301\u539F\u6837\u3002\u672A\u70B9\u51FB\u300C\u5E94\u7528\u5DF2\u5B8C\u6210\u90E8\u5206\u300D\u524D\u4E0D\u4F1A\u5199\u5165\u4EFB\u4F55\u4FEE\u6539\uFF1B\u5173\u95ED\u7A97\u53E3\u6216\u70B9\u300C\u53D6\u6D88\u300D\u4F1A\u4E22\u5F03\u672C\u6B21\u7ED3\u679C\u3002"
      });
    }
    if (note) contentEl.createEl("p", { cls: "cf-review__note", text: note });
    if (this.payload.usageText) {
      contentEl.createEl("p", { cls: "cf-review__note", text: this.payload.usageText });
    }
    if (rejected.length > 0) {
      const details = contentEl.createEl("details", { cls: "cf-review__rejected" });
      details.createEl("summary", { text: `\u67E5\u770B ${rejected.length} \u6761\u88AB\u62D2\u539F\u56E0` });
      const ul = details.createEl("ul");
      for (const r of rejected.slice(0, 50)) ul.createEl("li", { text: `\u5757#${r.blockIndex}\uFF1A${r.reason}` });
    }
    const summaryWrap = contentEl.createDiv({ cls: "cf-review__summary-row" });
    this.summaryEl = summaryWrap.createDiv({ cls: "cf-review__summary" });
    const bar = contentEl.createDiv({ cls: "cf-review__bar" });
    const nav = bar.createDiv({ cls: "cf-review__nav" });
    const prev = nav.createEl("button", { cls: "cf-review__navbtn", text: "\u2190 \u4E0A\u4E00\u5904" });
    prev.addEventListener("click", () => this.jump(-1));
    this.posEl = nav.createSpan({ cls: "cf-review__pos", text: "0/0" });
    const next = nav.createEl("button", { cls: "cf-review__navbtn", text: "\u4E0B\u4E00\u5904 \u2192" });
    next.addEventListener("click", () => this.jump(1));
    const views = bar.createDiv({ cls: "cf-review__views" });
    const mkToggle = (label, tip, initial, onChange) => {
      const row = views.createDiv({ cls: "cf-review__viewtoggle" });
      const labelEl = row.createSpan({ cls: "cf-review__viewlabel", text: label });
      const wrapEl = row.createDiv({ cls: "cf-review__viewswitch" });
      let current = initial;
      let toggle = null;
      new obsidian6.Setting(wrapEl).addToggle((t) => {
        toggle = t;
        t.setTooltip(tip).setValue(initial).onChange((v) => {
          current = v;
          onChange(v);
        });
      });
      const toggleNow = () => {
        if (toggle?.toggleEl) {
          toggle.toggleEl.click();
          return;
        }
        if (toggle) {
          const next2 = !current;
          toggle.setValue(next2);
          current = next2;
          onChange(next2);
        }
      };
      labelEl.addClass("cf-review__viewlabel--clickable");
      labelEl.setAttribute("role", "button");
      labelEl.setAttribute("tabindex", "0");
      labelEl.setAttribute("title", "\u70B9\u51FB\u5207\u6362");
      labelEl.addEventListener("click", (e) => {
        e.preventDefault();
        toggleNow();
      });
      labelEl.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleNow();
        }
      });
    };
    mkToggle("\u5FFD\u7565\u7A7A\u767D\u5DEE\u5F02", "\u628A\u53EA\u5DEE\u7A7A\u767D\u7684\u884C\u89C6\u4E3A\u76F8\u540C", this.ignoreWhitespace, (v) => {
      this.ignoreWhitespace = v;
      this.rediff();
    });
    mkToggle("\u6298\u53E0\u672A\u66F4\u6539", "\u6298\u53E0\u6CA1\u6709\u53D8\u5316\u7684\u884C\uFF0C\u53EA\u770B\u5DEE\u5F02\u9644\u8FD1", this.folded, (v) => {
      this.folded = v;
      this.renderDiff();
    });
    this.updateSummary();
  }
  rediff() {
    this.diff = diffLines(this.payload.before, this.payload.after, {
      ignoreWhitespace: this.ignoreWhitespace
    });
    this.cursor = 0;
    this.updateSummary();
    this.renderDiff();
  }
  updateSummary() {
    const n = this.diff.hunks.length;
    if (this.summaryEl) this.summaryEl.setText(describeDiff(this.diff));
    if (this.posEl) this.posEl.setText(n === 0 ? "\u2014" : `${Math.min(this.cursor + 1, n)}/${n}`);
    const btns = this.contentEl.querySelectorAll(".cf-review__navbtn");
    btns.forEach((b) => {
      b.disabled = n === 0;
    });
  }
  jump(delta) {
    const n = this.diff.hunks.length;
    if (n === 0) return;
    this.cursor = (this.cursor + delta + n) % n;
    this.updateSummary();
    this.scrollToCursor();
  }
  scrollToCursor() {
    if (!this.bodyEl) return;
    const hunk = this.diff.hunks[this.cursor];
    if (!hunk) return;
    const el = this.bodyEl.querySelector(`[data-hunk="${hunk.index}"]`);
    if (!el) return;
    this.bodyEl.querySelectorAll(".cf-review__line--focus").forEach((n) => n.removeClass("cf-review__line--focus"));
    el.addClass("cf-review__line--focus");
    el.scrollIntoView({ block: "center" });
  }
  renderDiff() {
    if (!this.bodyEl) return;
    this.bodyEl.empty();
    const view = this.folded ? foldUnchanged(this.diff) : { lines: this.diff.lines, foldedAbove: /* @__PURE__ */ new Map() };
    const hunkOf = /* @__PURE__ */ new Map();
    for (const h of this.diff.hunks) {
      for (let i = h.from; i < h.to; i++) hunkOf.set(this.diff.lines[i], h.index);
    }
    let carry = -1;
    for (let idx = 0; idx < view.lines.length; idx++) {
      const foldedN = view.foldedAbove.get(idx);
      if (foldedN !== void 0) {
        this.bodyEl.createDiv({ cls: "cf-review__folded", text: `\u22EF \u5DF2\u6298\u53E0 ${foldedN} \u884C\u672A\u66F4\u6539` });
      }
      const line = view.lines[idx];
      const h = hunkOf.get(line);
      if (h !== void 0) carry = h;
      this.renderLine(line, h ?? (line.kind === "equal" ? -1 : carry));
    }
    if (this.diff.hunks.length === 0) {
      this.bodyEl.createDiv({ cls: "cf-review__folded", text: "\u6392\u7248\u7ED3\u679C\u4E0E\u539F\u6587\u5B8C\u5168\u4E00\u81F4\uFF0C\u6CA1\u6709\u53EF\u5E94\u7528\u7684\u53D8\u5316" });
    }
  }
  renderLine(line, hunk) {
    if (!this.bodyEl) return;
    const sign = line.kind === "add" ? "+" : line.kind === "del" ? "\u2212" : " ";
    const row = this.bodyEl.createDiv({ cls: `cf-review__line cf-review__line--${line.kind}` });
    row.createSpan({ cls: "cf-review__sign", text: sign });
    row.createSpan({ cls: "cf-review__no", text: line.beforeLine === null ? "" : String(line.beforeLine) });
    row.createSpan({ cls: "cf-review__no", text: line.afterLine === null ? "" : String(line.afterLine) });
    row.createSpan({ cls: "cf-review__text", text: line.text === "" ? " " : line.text });
    if (hunk >= 0 && line.kind !== "equal") row.setAttribute("data-hunk", String(hunk));
  }
  onClose() {
    this.behavior?.dispose();
    this.behavior = null;
    this.contentEl.empty();
  }
};

// src/organizer/runtime.ts
var obsidian8 = __toESM(require("obsidian"));

// src/ui/organizerModal.ts
var obsidian7 = __toESM(require("obsidian"));
var OrganizerPreviewModal = class extends obsidian7.Modal {
  plan;
  localPlan;
  opts;
  aiEnabled = false;
  aiBusy = false;
  aiNote = "";
  constructor(app, plan, opts) {
    super(app);
    this.plan = plan;
    this.localPlan = plan;
    this.opts = opts || {};
  }
  onOpen() {
    this.modalEl?.addClass?.("cf-organizer-modal");
    this.render();
  }
  onClose() {
    this.contentEl?.empty?.();
  }
  render() {
    const el = this.contentEl;
    el.empty();
    el.addClass("cf-organizer-preview");
    const plan = this.plan;
    const counts = planSummaryCounts(plan);
    el.createEl("h3", { text: "\u6587\u6863\u6574\u7406\u5C0F\u52A9\u624B \xB7 \u4E00\u952E\u6574\u7406" });
    el.createEl("p", { text: `\u76EE\u6807\uFF1A${plan.targetPath}` });
    el.createEl("p", {
      cls: "cf-organizer-summary",
      text: `\u62C6\u5206 ${counts.splitFiles} \u4E2A\u6587\u4EF6 / \u751F\u6210 ${counts.chapters} \u7AE0\uFF1B\u91CD\u547D\u540D ${counts.renameFiles} \u4E2A\uFF1B\u8986\u76D6 ${counts.overwrote} \u4E2A\uFF1B\u8DF3\u8FC7 ${counts.skipped} \u4E2A\uFF1B\u5F02\u5E38 ${counts.anomalies} \u6761\u3002`
    });
    if (!plan.validation?.ok) {
      el.createEl("p", { cls: "cf-organizer-error", text: "\u6821\u9A8C\u672A\u901A\u8FC7\uFF1A\u4E0D\u4F1A\u5199\u5165\u4EFB\u4F55\u6587\u4EF6\uFF0C\u4E5F\u4E0D\u4F1A\u5220\u9664\u6E90\u6587\u4EF6\u3002" });
      const ul = el.createEl("ul");
      for (const e of plan.validation?.errors || []) ul.createEl("li", { text: e });
    }
    if ((plan.operations || []).length === 0) {
      el.createEl("p", { text: "\u6CA1\u6709\u9700\u8981\u6267\u884C\u7684\u6574\u7406\u64CD\u4F5C\u3002" });
    } else {
      const opsBox = el.createDiv({ cls: "cf-organizer-ops" });
      for (const op of plan.operations || []) {
        if (op.kind === "split") {
          opsBox.createEl("h4", { text: `\u62C6\u5206\uFF1A${op.sourcePath}\uFF08${op.outputs.length} \u7AE0\uFF09` });
          const ul = opsBox.createEl("ul");
          for (const o of op.outputs) {
            const flags = [
              o.overwrite ? "\u8986\u76D6\u5DF2\u6709\u6587\u4EF6" : "",
              o.aiAssist ? "AI \u6807\u9898" : "",
              o.needsAiTitle ? "\u5F85\u4EBA\u5DE5\u786E\u8BA4\u6807\u9898" : ""
            ].filter(Boolean);
            ul.createEl("li", { text: `${o.path}${flags.length ? `\uFF08${flags.join("\uFF0C")}\uFF09` : ""}` });
          }
        } else if (op.kind === "rename") {
          opsBox.createEl("h4", {
            text: `\u91CD\u547D\u540D\uFF1A${op.sourcePath} \u2192 ${op.targetPath}${op.overwrite ? "\uFF08\u8986\u76D6\u5DF2\u6709\u6587\u4EF6\uFF09" : ""}`
          });
        }
      }
    }
    if ((plan.cleanup || null) && Object.values(plan.cleanup).some((n) => Number(n) > 0)) {
      const c = plan.cleanup;
      el.createEl("p", {
        cls: "cf-organizer-note",
        text: `\u6A21\u677F\u6B8B\u7559\u6E05\u7406\uFF1A\u5B64\u7ACB\u6570\u5B57 ${c.isolatedNumbers}\u3001\u6837\u5F0F\u8BCD ${c.styleWords}\u3001\u6A21\u677F\u6307\u4EE4 ${c.templateInstructions}\u3001\u65F6\u95F4\u6233 ${c.timestamps}\u3001\u4E0B\u8F7D\u5668\u9875\u7709 ${c.downloaderHeaders}\u3001\u5206\u5272\u88C5\u9970 ${c.separators}\u3001frontmatter ${c.frontmatterLines} \u884C\u3001\u7248\u672C\u6807\u9898 ${c.versionHeadings} \u884C\u3002`
      });
    }
    if ((plan.anomalies || []).length > 0) {
      el.createEl("p", { cls: "cf-organizer-note", text: "\u5F02\u5E38\u4E0E\u8BF4\u660E\uFF1A" });
      const ul = el.createEl("ul");
      for (const a of plan.anomalies) ul.createEl("li", { text: a });
    }
    if ((plan.skipped || []).length > 0) {
      el.createEl("p", { cls: "cf-organizer-note", text: "\u8DF3\u8FC7\uFF1A" });
      const ul = el.createEl("ul");
      for (const s of plan.skipped.slice(0, 80)) ul.createEl("li", { text: `${s.path}\uFF1A${s.reason}` });
      if (plan.skipped.length > 80) ul.createEl("li", { text: `\u2026\u7B49\u5171 ${plan.skipped.length} \u4E2A` });
    }
    const backupDir = plan.settings?.backupDir || "";
    el.createEl("p", {
      cls: "cf-organizer-note",
      text: `\u5220\u9664\u6216\u8986\u76D6\u524D\u4F1A\u5148\u5907\u4EFD\u6E90\u6587\u4EF6\u4E0E\u5C06\u88AB\u8986\u76D6\u7684\u5DF2\u6709\u76EE\u6807\u5230\uFF1A${backupDir}/<\u65F6\u95F4\u6233>/\uFF1B\u6574\u7406\u5B8C\u6210\u540E\u6E90\u6587\u4EF6\u79FB\u5165 Obsidian \u56DE\u6536\u7AD9\uFF1B\u6821\u9A8C\u5931\u8D25\u4F1A\u6574\u4F53\u56DE\u6EDA\u3002`
    });
    const tasks = plan.aiTasks || [];
    if (tasks.length > 0 || this.aiEnabled || plan.operations?.some((op) => op.aiUsed)) {
      const aiSetting = new obsidian7.Setting(el).setName("AI \u8F85\u52A9\u5224\u65AD\uFF08\u4EC5\u89C4\u5219\u4E0D\u786E\u5B9A\u9879\uFF09").setDesc(
        this.opts.aiUnavailable ? `\u5F53\u524D\u4E0D\u53EF\u7528\uFF1A${this.opts.aiUnavailable}` : `\u53D1\u73B0 ${tasks.length} \u5904\u672C\u5730\u65E0\u6CD5\u786E\u5B9A\u7684\u6807\u9898\u7F3A\u5931\u3002\u9ED8\u8BA4\u4E0D\u8C03\u7528\u6A21\u578B\uFF1B\u52FE\u9009\u540E\u624D\u53D1\u9001\u5C11\u91CF\u6B63\u6587\u7247\u6BB5\u7ED9\u5DF2\u914D\u7F6E\u6A21\u578B\uFF08\u9700 API Key \u4E0E\u53D1\u9001\u786E\u8BA4\uFF09\uFF0C\u7ED3\u679C\u5148\u66F4\u65B0\u9884\u89C8\uFF0C\u786E\u8BA4\u540E\u624D\u5199\u5165\u3002`
      );
      aiSetting.addToggle((t) => {
        t.setValue(Boolean(this.aiEnabled));
        if (this.opts.aiUnavailable || this.aiBusy) t.setDisabled?.(true);
        t.onChange(async (v) => {
          if (this.aiBusy) return;
          if (!v) {
            this.aiEnabled = false;
            this.plan = this.localPlan;
            this.aiNote = "";
            this.render();
            return;
          }
          this.aiBusy = true;
          this.aiNote = "\u6B63\u5728\u8BF7\u6C42 AI \u8F85\u52A9\u5224\u65AD\u2026";
          this.render();
          try {
            const nextPlan = await this.opts.onAiAssist(this.localPlan);
            this.plan = nextPlan;
            this.aiEnabled = true;
            this.aiNote = "\u5DF2\u5E94\u7528 AI \u8F85\u52A9\u7ED3\u679C\uFF08\u53EF\u5728\u4E0A\u65B9\u9884\u89C8\u4E2D\u6838\u5BF9\uFF09\u3002";
          } catch (err) {
            this.plan = this.localPlan;
            this.aiEnabled = false;
            this.aiNote = `AI \u8F85\u52A9\u5931\u8D25\uFF1A${err?.message || String(err)}`;
            new obsidian7.Notice(this.aiNote, 6e3);
          } finally {
            this.aiBusy = false;
            this.render();
          }
        });
      });
      if (this.aiNote) el.createEl("p", { cls: "cf-organizer-note", text: this.aiNote });
    }
    const actions = new obsidian7.Setting(el);
    actions.addButton((b) => b.setButtonText("\u53D6\u6D88").onClick(() => this.close()));
    actions.addButton((b) => {
      b.setButtonText(this.aiBusy ? "\u8BF7\u7A0D\u5019\u2026" : "\u786E\u8BA4\u6267\u884C").setCta();
      if (!plan.validation?.ok || (plan.operations || []).length === 0 || this.aiBusy) {
        b.setDisabled?.(true);
      }
      b.onClick(() => {
        if (!this.plan.validation?.ok || (this.plan.operations || []).length === 0 || this.aiBusy) return;
        const finalPlan = this.plan;
        this.close();
        void this.opts.onConfirm(finalPlan);
      });
    });
  }
};

// src/organizer/executor.ts
function toBytesOfText(text) {
  return new TextEncoder().encode(String(text ?? ""));
}
function uniqueByPath(entries) {
  const seen = /* @__PURE__ */ new Set();
  const out = [];
  for (const e of entries) {
    const key = String(e.path).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(e);
  }
  return out;
}
function outputPlan(plan) {
  const writes = [];
  for (const op of plan.operations || []) {
    if (op.kind === "split") {
      for (const out of op.outputs || []) writes.push({ path: out.path, bytes: toBytesOfText(out.content), kind: "split", op });
    } else if (op.kind === "rename") {
      writes.push({ path: op.targetPath, bytes: toBytesOfText(op.content), kind: "rename", op });
    }
  }
  return writes;
}
function baseReport(plan) {
  return {
    ok: false,
    targetPath: plan.targetPath,
    isFolder: plan.isFolder,
    generatedCount: plan.generatedCount || 0,
    operations: plan.operations || [],
    skipped: plan.skipped || [],
    anomalies: plan.anomalies || [],
    cleanup: plan.cleanup,
    overwrites: plan.overwrites || [],
    aiUsed: (plan.operations || []).some((op) => op.aiUsed),
    sources: (plan.operations || []).map((op) => ({
      kind: op.kind,
      sourcePath: op.sourcePath,
      targetPath: op.targetPath,
      title: op.title,
      outputs: op.kind === "split" ? (op.outputs || []).map((o) => ({ path: o.path, title: o.title })) : []
    })),
    validationErrors: [],
    errors: [],
    backupPath: "",
    rolledBack: false
  };
}
async function executeOrganizerPlan(plan, io) {
  const report = baseReport(plan);
  const validation = validateOrganizerPlan(plan);
  report.validationErrors = validation.errors;
  if (!validation.ok) {
    report.summary = "\u6821\u9A8C\u672A\u901A\u8FC7\uFF1A\u672A\u5199\u5165\u4EFB\u4F55\u6587\u4EF6\u3001\u6E90\u6587\u4EF6\u672A\u5220\u9664\u3002";
    return report;
  }
  if ((plan.operations || []).length === 0) {
    report.ok = true;
    report.summary = "\u6CA1\u6709\u9700\u8981\u6267\u884C\u7684\u6574\u7406\u64CD\u4F5C\u3002";
    return report;
  }
  const writes = outputPlan(plan);
  if (writes.length === 0) {
    report.ok = true;
    report.summary = "\u6CA1\u6709\u9700\u8981\u5199\u5165\u7684\u6587\u6863\u3002";
    return report;
  }
  const ops = plan.operations || [];
  const sourcePaths = ops.map((op) => String(op.sourcePath));
  const sourceKeySet = new Set(sourcePaths.map((p) => p.toLowerCase()));
  const backupEntries = [];
  const preExisting = /* @__PURE__ */ new Map();
  let stagePath = "";
  try {
    for (const op of ops) {
      const bytes = new Uint8Array(await io.readBytes(op.sourcePath));
      backupEntries.push({ path: op.sourcePath, bytes });
      preExisting.set(op.sourcePath, bytes);
    }
    for (const w of writes) {
      if (preExisting.has(w.path)) continue;
      if (sourceKeySet.has(w.path.toLowerCase())) continue;
      if (await io.exists(w.path)) {
        const bytes = new Uint8Array(await io.readBytes(w.path));
        backupEntries.push({ path: w.path, bytes });
        preExisting.set(w.path, bytes);
      }
    }
    const dedupedBackups = uniqueByPath(backupEntries);
    report.backupPath = await io.backupFiles(dedupedBackups);
  } catch (err) {
    report.errors.push(`\u5907\u4EFD\u5931\u8D25\uFF1A${err?.message || String(err)}`);
    report.summary = "\u5907\u4EFD\u5931\u8D25\uFF1A\u672A\u5199\u5165\u4EFB\u4F55\u6587\u4EF6\u3001\u6E90\u6587\u4EF6\u672A\u5220\u9664\u3002";
    return report;
  }
  try {
    stagePath = await io.stageFiles(writes.map((w) => ({ path: w.path, bytes: w.bytes })));
  } catch (err) {
    report.errors.push(`\u4E34\u65F6\u76EE\u5F55\u5199\u5165\u5931\u8D25\uFF1A${err?.message || String(err)}`);
    report.summary = "\u4E34\u65F6\u76EE\u5F55\u5199\u5165\u5931\u8D25\uFF1A\u76EE\u6807\u6587\u4EF6\u4E0E\u6E90\u6587\u4EF6\u5747\u672A\u6539\u52A8\u3002";
    return report;
  }
  const written = [];
  const writeErrors = [];
  for (const w of writes) {
    try {
      await io.writeFile(w.path, w.bytes);
      written.push(w.path);
    } catch (err) {
      writeErrors.push(`${w.path}\uFF1A${err?.message || String(err)}`);
      break;
    }
  }
  if (writeErrors.length > 0) {
    report.rolledBack = true;
    for (const p of written.slice().reverse()) {
      try {
        if (preExisting.has(p)) await io.writeFile(p, preExisting.get(p));
        else await io.trash(p);
      } catch {
      }
    }
    try {
      if (stagePath) await io.cleanupStage(stagePath);
    } catch {
    }
    report.errors.push(...writeErrors);
    report.summary = "\u5199\u5165\u9636\u6BB5\u5931\u8D25\uFF1A\u5DF2\u6574\u4F53\u56DE\u6EDA\uFF0C\u6E90\u6587\u4EF6\u672A\u5220\u9664\uFF0C\u65E2\u6709\u76EE\u6807\u5DF2\u6062\u590D\u3002";
    return report;
  }
  const trashErrors = [];
  for (const op of ops) {
    for (const p of op.trashPaths || []) {
      try {
        await io.trash(p);
      } catch (err) {
        trashErrors.push(`\u6E90\u6587\u4EF6\u79FB\u5165\u56DE\u6536\u7AD9\u5931\u8D25 ${p}\uFF1A${err?.message || String(err)}`);
      }
    }
  }
  try {
    if (stagePath) await io.cleanupStage(stagePath);
  } catch {
  }
  if (trashErrors.length > 0) {
    report.errors.push(...trashErrors);
    report.summary = "\u76EE\u6807\u6587\u4EF6\u5DF2\u5199\u5165\uFF0C\u4F46\u6E90\u6587\u4EF6\u79FB\u5165\u56DE\u6536\u7AD9\u5931\u8D25\uFF0C\u539F\u6587\u4EF6\u4ECD\u4FDD\u7559\uFF1B\u8BE6\u89C1\u9519\u8BEF\u3002";
    report.ok = false;
    return report;
  }
  report.ok = true;
  const overwriteNote = (plan.overwrites || []).length > 0 ? `\uFF1B\u8986\u76D6\u5DF2\u6709\u6587\u4EF6 ${plan.overwrites.length} \u4E2A\uFF08\u5DF2\u5907\u4EFD\uFF09` : "";
  report.summary = `\u6574\u7406\u5B8C\u6210\uFF1A\u751F\u6210 ${plan.generatedCount || 0} \u4E2A\u6587\u6863${overwriteNote}\uFF1B\u6E90\u6587\u4EF6\u5DF2\u79FB\u5165\u56DE\u6536\u7AD9\u3002`;
  return report;
}

// src/organizer/ai.ts
function cleanAiTitle(raw, marker) {
  let s = String(raw ?? "").trim().replace(/^```[a-zA-Z]*\s*/, "").replace(/\s*```$/, "").trim();
  s = (s.split(/\r?\n/)[0] ?? "").trim();
  s = s.replace(/^["'“”‘’`]+|["'“”‘’`]+$/g, "");
  s = s.trim();
  if (marker) s = s.replace(new RegExp(`^${marker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\s*[:\uFF1A]?\\s*`), "").trim();
  s = s.replace(/^(?:标题|章节标题|title)\s*[:：]\s*/i, "").trim();
  if (/[。！？]$/.test(s)) s = s.replace(/[。！？]+$/, "").trim();
  return s.slice(0, 60);
}
async function runOrganizerAiAssist(plan, options) {
  const tasks = Array.isArray(plan.aiTasks) ? plan.aiTasks : [];
  if (tasks.length === 0) {
    return { plan, used: false, requests: 0, errors: [], suggestions: [] };
  }
  if (!options || !options.consentAccepted) {
    throw new Error("\u5C1A\u672A\u5728\u8BBE\u7F6E\u9875\u786E\u8BA4\u300C\u5DF2\u9605\u89C8\u53D1\u9001\u8303\u56F4\u8BF4\u660E\u300D\uFF0C\u4E0D\u80FD\u53D1\u9001\u7247\u6BB5\u7ED9\u6A21\u578B");
  }
  if (!options.apiKey) {
    throw new Error("\u6CA1\u6709\u53EF\u7528\u7684 API Key\uFF0C\u65E0\u6CD5\u8C03\u7528 AI \u8F85\u52A9");
  }
  const fetcher = options.fetcher || obsidianFetcher;
  const maxTasks = Math.max(1, Math.min(20, options.maxTasks ?? 10));
  const suggestions = [];
  const errors = [];
  let requests = 0;
  for (const task of tasks.slice(0, maxTasks)) {
    const system = "\u4F60\u662F\u5C0F\u8BF4\u6587\u6863\u6574\u7406\u52A9\u624B\u3002\u6839\u636E\u7ED9\u51FA\u7684\u7AE0\u8282\u6807\u8BB0\u548C\u6B63\u6587\u7247\u6BB5\uFF0C\u63D0\u53D6\u6216\u63A8\u65AD\u4E00\u4E2A\u7B80\u77ED\u7684\u7AE0\u8282\u6807\u9898\u3002\u53EA\u8F93\u51FA\u6807\u9898\u6587\u5B57\u672C\u8EAB\uFF0C\u4E0D\u8981\u5305\u542B\u7AE0\u8282\u53F7\u3001\u5F15\u53F7\u3001\u4E66\u540D\u53F7\u3001\u6807\u70B9\u6216\u4EFB\u4F55\u89E3\u91CA\uFF1B\u5982\u679C\u65E0\u6CD5\u786E\u5B9A\uFF0C\u8F93\u51FA\u7A7A\u5B57\u7B26\u4E32\u3002";
    const user = `\u7AE0\u8282\u6807\u8BB0\uFF1A${task.marker}
\u6B63\u6587\u7247\u6BB5\uFF08\u4EC5\u4F9B\u7406\u89E3\u4E0A\u4E0B\u6587\uFF09\uFF1A
${task.snippet || ""}

\u53EA\u8F93\u51FA\u6807\u9898\u6587\u5B57\u3002`;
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
          maxTokens: 64
        },
        fetcher,
        { retries: options.retries ?? 0, baseDelayMs: 200 }
      );
      if (!res || !res.ok) {
        errors.push(`${task.sourcePath}\uFF1A${res?.error || "AI \u8BF7\u6C42\u5931\u8D25"}`);
        continue;
      }
      const title = cleanAiTitle(res.text, task.marker);
      if (title) suggestions.push({ taskId: task.id, title });
    } catch (err) {
      errors.push(`${task.sourcePath}\uFF1A${err?.message || String(err)}`);
    }
  }
  if (tasks.length > maxTasks) {
    errors.push(`\u672C\u6B21\u4EC5\u5BF9\u524D ${maxTasks} \u4E2A\u4E0D\u786E\u5B9A\u9879\u8C03\u7528 AI\uFF0C\u5176\u4F59\u4FDD\u6301\u672C\u5730\u7ED3\u679C\u5E76\u5217\u4E3A\u5F85\u4EBA\u5DE5\u786E\u8BA4`);
  }
  const nextPlan = suggestions.length > 0 ? applyOrganizerAiSuggestions(plan, suggestions) : plan;
  return { plan: nextPlan, used: suggestions.length > 0, requests, errors, suggestions };
}

// src/organizer/runtime.ts
function normalizeVaultPath(value) {
  return String(value ?? "").replace(/\\/g, "/").split("/").filter((seg) => seg && seg !== ".").join("/");
}
function hasParentSegment(rel) {
  return rel.split("/").some((seg) => seg === "..");
}
function isAbsoluteInput(value) {
  return /^[A-Za-z]:\//.test(value) || value.startsWith("/") || value.startsWith("~");
}
function pad2(n) {
  return String(n).padStart(2, "0");
}
function timestamp() {
  const d = /* @__PURE__ */ new Date();
  return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}-${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}-${String(d.getMilliseconds()).padStart(3, "0")}`;
}
function isFolderTarget(target) {
  return target instanceof obsidian8.TFolder || Array.isArray(target?.children);
}
function isOrganizerDesktop() {
  return !(obsidian8.Platform && obsidian8.Platform.isDesktopApp === false);
}
function registerOrganizerFileMenu(plugin) {
  if (!isOrganizerDesktop()) return;
  plugin.registerEvent(
    plugin.app.workspace.on("file-menu", (menu, file, source) => {
      if (!isFileExplorerMenuSource(source)) return;
      const isFile = file instanceof obsidian8.TFile;
      const isFolder = file instanceof obsidian8.TFolder || Array.isArray(file?.children);
      if (!isFile && !isFolder) return;
      if (isFile && file.extension !== "md") return;
      menu.addItem(
        (item) => item.setTitle("\u4E00\u952E\u6574\u7406").setIcon("folder-tree").onClick(() => {
          void runOrganizerForTarget(plugin, file);
        })
      );
    })
  );
  diag("organizer: \u6587\u4EF6\u680F\u53F3\u952E\u83DC\u5355\u5DF2\u6CE8\u518C", {});
}
function defaultOrganizerSettings(plugin) {
  return Object.assign(
    { previewBeforeApply: true, recursive: true, backupDir: DEFAULT_ORGANIZER_BACKUP_DIR },
    plugin.settings?.docOrganizer || {}
  );
}
async function collectSources(app, target, settings) {
  const file = target;
  const folderTarget = isFolderTarget(target);
  const allFiles = app.vault.getFiles ? app.vault.getFiles() : app.vault.getMarkdownFiles ? app.vault.getMarkdownFiles() : [];
  const existingPaths = allFiles.map((f) => f.path);
  if (!folderTarget) {
    if (!file || file.extension !== "md") throw new Error("\u53EA\u80FD\u6574\u7406 Markdown\uFF08.md\uFF09\u6587\u6863");
    const bytes = await app.vault.readBinary(file);
    return {
      targetPath: file.path,
      isFolder: false,
      files: [{ path: file.path, bytes }],
      existingPaths
    };
  }
  const folderPath = String(file.path || "").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  const configDir = String(app?.vault?.configDir || "").replace(/\\/g, "/").replace(/\/+$/, "");
  const backupDir = String(settings.backupDir || "").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  const backupIsRelative = backupDir && !/^[A-Za-z]:\//.test(backupDir) && !backupDir.startsWith("/");
  const mdFiles = (app.vault.getMarkdownFiles ? app.vault.getMarkdownFiles() : allFiles).filter((f) => {
    const p = String(f.path).replace(/\\/g, "/");
    if (folderPath && !p.startsWith(folderPath + "/")) return false;
    if (settings.recursive === false && folderPath) {
      const rel = p.slice(folderPath.length + 1);
      if (rel.includes("/")) return false;
    }
    if (backupIsRelative && (p === backupDir || p.startsWith(backupDir + "/"))) return false;
    if (configDir && p.startsWith(configDir + "/")) return false;
    return /\.md$/i.test(p);
  });
  const files = [];
  for (const f of mdFiles) {
    const bytes = await app.vault.readBinary(f);
    files.push({ path: f.path, bytes });
  }
  return {
    targetPath: folderPath || "/",
    isFolder: true,
    files,
    existingPaths
  };
}
function createVaultOrganizerIO(plugin) {
  const app = plugin.app;
  const adapter = app?.vault?.adapter;
  if (!adapter || typeof adapter.writeBinary !== "function") {
    throw new Error("\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301 Vault \u6587\u4EF6\u7CFB\u7EDF\u9002\u914D\u5668");
  }
  const organizerSettings = defaultOrganizerSettings(plugin);
  const rawBackupSetting = String(organizerSettings.backupDir || DEFAULT_ORGANIZER_BACKUP_DIR).trim() || DEFAULT_ORGANIZER_BACKUP_DIR;
  const rawNormalized = rawBackupSetting.replace(/\\/g, "/");
  const normalizedBackup = normalizeVaultPath(rawNormalized);
  const backupSetting = isAbsoluteInput(rawNormalized) || !normalizedBackup || hasParentSegment(normalizedBackup) || /(^|\/)\.obsidian\/plugins(\/|$)/i.test(rawNormalized) ? DEFAULT_ORGANIZER_BACKUP_DIR : normalizedBackup;
  function resolveBackupRoot() {
    return backupSetting;
  }
  function resolveTempRoot() {
    return normalizeVaultPath(`${DEFAULT_ORGANIZER_BACKUP_DIR}/.tmp`);
  }
  function toBytes2(input) {
    if (input instanceof Uint8Array) return input;
    if (input instanceof ArrayBuffer) return new Uint8Array(input);
    if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    return new Uint8Array(input || []);
  }
  function toArrayBuffer(input) {
    const bytes = toBytes2(input);
    return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  }
  function toText(bytes) {
    return new TextDecoder("utf-8").decode(toBytes2(bytes));
  }
  async function ensureAdapterFolder(pathValue) {
    const rel = normalizeVaultPath(pathValue);
    if (!rel) return;
    if (hasParentSegment(rel)) throw new Error(`\u975E\u6CD5\u76EE\u5F55\u8DEF\u5F84\uFF1A${pathValue}`);
    const parts = rel.split("/");
    let cur = "";
    for (const part of parts) {
      cur = cur ? `${cur}/${part}` : part;
      try {
        if (await adapter.exists(cur)) continue;
        await adapter.mkdir(cur);
      } catch (e) {
        let exists = false;
        try {
          exists = Boolean(await adapter.exists(cur));
        } catch {
          exists = false;
        }
        if (!exists) throw e;
      }
    }
  }
  async function ensureParentFolder(filePath) {
    const dir = filePath.replace(/\\/g, "/").split("/").slice(0, -1).join("/");
    if (!dir) return;
    const parts = dir.split("/").filter(Boolean);
    let cur = "";
    for (const part of parts) {
      cur = cur ? `${cur}/${part}` : part;
      if (app.vault.getAbstractFileByPath(cur)) continue;
      try {
        await app.vault.createFolder(cur);
      } catch (e) {
        if (!app.vault.getAbstractFileByPath(cur)) throw e;
      }
    }
  }
  return {
    async exists(p) {
      const hit = app.vault.getAbstractFileByPath(p);
      if (hit) return true;
      if (app.vault.adapter?.exists) {
        try {
          return Boolean(await app.vault.adapter.exists(p));
        } catch {
          return false;
        }
      }
      return false;
    },
    async readBytes(p) {
      const hit = app.vault.getAbstractFileByPath(p);
      if (hit instanceof obsidian8.TFile) {
        return new Uint8Array(await app.vault.readBinary(hit));
      }
      if (app.vault.adapter?.readBinary) {
        return new Uint8Array(await app.vault.adapter.readBinary(p));
      }
      throw new Error(`\u8BFB\u53D6\u5931\u8D25\uFF1A${p}`);
    },
    async writeFile(p, bytes) {
      const text = toText(bytes);
      const hit = app.vault.getAbstractFileByPath(p);
      if (hit instanceof obsidian8.TFile) {
        await app.vault.modify(hit, text);
        return;
      }
      await ensureParentFolder(p);
      await app.vault.create(p, text);
    },
    async trash(p) {
      const hit = app.vault.getAbstractFileByPath(p);
      if (!hit) return;
      if (app.fileManager?.trashFile) {
        await app.fileManager.trashFile(hit);
        return;
      }
      throw new Error(`\u65E0\u6CD5\u79FB\u5165\u56DE\u6536\u7AD9\uFF1A${p}\uFF08\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301 FileManager.trashFile\uFF09`);
    },
    async backupFiles(entries) {
      const root = resolveBackupRoot();
      await ensureAdapterFolder(root);
      let dir = `${root}/${timestamp()}`;
      let n = 2;
      while (await adapter.exists(dir)) {
        dir = `${root}/${timestamp()}-${n}`;
        n += 1;
      }
      await ensureAdapterFolder(dir);
      const manifest = [];
      for (const entry of entries) {
        const rel = normalizeVaultPath(entry.path);
        if (!rel || hasParentSegment(rel)) throw new Error(`\u975E\u6CD5\u5907\u4EFD\u8DEF\u5F84\uFF1A${entry.path}`);
        const dest = `${dir}/${rel}`;
        const parent = dest.split("/").slice(0, -1).join("/");
        if (parent) await ensureAdapterFolder(parent);
        const ab = toArrayBuffer(entry.bytes);
        await adapter.writeBinary(dest, ab);
        manifest.push({ path: rel, bytes: ab.byteLength });
      }
      const manifestPath = `${dir}/${ORGANIZER_BACKUP_MANIFEST_NAME}`;
      await adapter.write(manifestPath, JSON.stringify({ createdAt: (/* @__PURE__ */ new Date()).toISOString(), files: manifest }, null, 2));
      return dir;
    },
    async stageFiles(entries) {
      const tempRoot = resolveTempRoot();
      await ensureAdapterFolder(tempRoot);
      const dir = `${tempRoot}/doc-organizer-${timestamp()}`;
      await ensureAdapterFolder(dir);
      try {
        for (let i = 0; i < entries.length; i += 1) {
          const entry = entries[i];
          const rel = normalizeVaultPath(entry.path);
          if (!rel || hasParentSegment(rel)) throw new Error(`\u975E\u6CD5\u4E34\u65F6\u8DEF\u5F84\uFF1A${entry.path}`);
          const dest = `${dir}/${rel}`;
          const parent = dest.split("/").slice(0, -1).join("/");
          if (parent) await ensureAdapterFolder(parent);
          await adapter.writeBinary(dest, toArrayBuffer(entry.bytes));
        }
      } catch (err) {
        try {
          if (typeof adapter.rmdir === "function") await adapter.rmdir(dir, true);
        } catch {
        }
        throw err;
      }
      return dir;
    },
    async cleanupStage(stagePath) {
      if (!stagePath || typeof adapter.rmdir !== "function") return;
      try {
        await adapter.rmdir(stagePath, true);
      } catch {
      }
    }
  };
}
async function executeOrganizerFinal(plugin, plan) {
  const report = await executeOrganizerPlan(plan, createVaultOrganizerIO(plugin));
  report.targetPath = plan.targetPath;
  diag("organizer: \u6267\u884C\u7ED3\u675F", {
    target: plan.targetPath,
    ok: report.ok,
    generated: report.generatedCount,
    errors: (report.errors || []).length,
    validationErrors: (report.validationErrors || []).length
  });
  new ReportModal(plugin.app, report.ok ? "\u6587\u6863\u6574\u7406\u5C0F\u52A9\u624B \xB7 \u5B8C\u6210\u62A5\u544A" : "\u6587\u6863\u6574\u7406\u5C0F\u52A9\u624B \xB7 \u5931\u8D25\u62A5\u544A", formatOrganizerReport(report)).open();
  if (report.ok) new obsidian8.Notice(`\u4E00\u952E\u6574\u7406\u5B8C\u6210\uFF1A\u751F\u6210 ${report.generatedCount} \u4E2A\u6587\u6863`);
  else new obsidian8.Notice("\u4E00\u952E\u6574\u7406\u5931\u8D25\uFF1A\u672A\u5B8C\u6210\uFF0C\u8BE6\u89C1\u62A5\u544A", 6e3);
  return report;
}
async function runOrganizerForTarget(plugin, target) {
  try {
    diag("organizer: \u5F00\u59CB", { target: target?.path || "", isFolder: isFolderTarget(target) });
    const settings = defaultOrganizerSettings(plugin);
    const collected = await collectSources(plugin.app, target, settings);
    const plan = planOrganizer({
      targetPath: collected.targetPath,
      isFolder: collected.isFolder,
      files: collected.files,
      existingPaths: collected.existingPaths,
      settings
    });
    const finish = async (finalPlan) => {
      try {
        await executeOrganizerFinal(plugin, finalPlan);
      } catch (err) {
        diag("organizer: \u6267\u884C\u5F02\u5E38", { error: errText(err) });
        new obsidian8.Notice(`\u4E00\u952E\u6574\u7406\u5931\u8D25\uFF1A${err?.message || String(err)}`, 8e3);
        const failReport = {
          ok: false,
          targetPath: plan.targetPath,
          generatedCount: 0,
          operations: plan.operations,
          skipped: plan.skipped,
          anomalies: plan.anomalies,
          cleanup: plan.cleanup,
          errors: [`\u6267\u884C\u5F02\u5E38\uFF1A${err?.message || String(err)}`],
          validationErrors: []
        };
        new ReportModal(plugin.app, "\u6587\u6863\u6574\u7406\u5C0F\u52A9\u624B \xB7 \u5931\u8D25\u62A5\u544A", formatOrganizerReport(failReport)).open();
      }
    };
    if (!settings.previewBeforeApply) {
      await finish(plan);
      return;
    }
    const apiKey = (typeof plugin.resolveApiKey === "function" ? plugin.resolveApiKey() : plugin.settings?.model?.apiKey) || "";
    const aiUnavailable = !apiKey ? "\u672A\u914D\u7F6E API Key" : !plugin.settings?.consentAccepted ? "\u5C1A\u672A\u786E\u8BA4\u300C\u5DF2\u9605\u89C8\u53D1\u9001\u8303\u56F4\u8BF4\u660E\u300D" : "";
    const modal = new OrganizerPreviewModal(plugin.app, plan, {
      aiUnavailable,
      onConfirm: finish,
      onAiAssist: async (localPlan) => {
        const res = await runOrganizerAiAssist(localPlan, {
          apiKey,
          consentAccepted: Boolean(plugin.settings?.consentAccepted),
          baseUrl: plugin.settings?.model?.baseUrl,
          model: plugin.settings?.model?.model
        });
        if (res.errors && res.errors.length > 0) {
          new obsidian8.Notice(res.errors.join("\uFF1B"), 6e3);
          diag("organizer: AI \u8F85\u52A9\u6709\u9519\u8BEF", { errors: res.errors });
          res.plan.anomalies = [...res.plan.anomalies || [], ...res.errors.map((e) => `AI \u8F85\u52A9\uFF1A${e}`)];
        }
        return res.plan;
      }
    });
    modal.open();
  } catch (err) {
    diag("organizer: \u89C4\u5212\u5931\u8D25", { error: errText(err) });
    new obsidian8.Notice(`\u4E00\u952E\u6574\u7406\u5931\u8D25\uFF1A${err?.message || String(err)}`, 8e3);
  }
}

// src/main.ts
var obsidian9 = __toESM(require("obsidian"));
var PRESET_OF = {
  "format-selection": "selection",
  "format-document": "document",
  "format-punctuation": "punctuation",
  "format-symbols": "symbols",
  "format-lines": "lines",
  "format-blank-lines": "blankLines",
  "format-indent": "indent",
  "format-dialogue": "dialogue",
  "format-garble": "garble",
  "format-masked": "masked",
  "format-ads": "ads",
  "format-html": "html"
};
function presetOf(handler) {
  return PRESET_OF[handler] ?? null;
}
var ColorFormatPlugin = class extends obsidian9.Plugin {
  settings = mergeSettings(DEFAULT_SETTINGS);
  /** 密钥库：API Key 加密存在独立文件里，不进 data.json */
  /** Key 检测是否已通过。只存内存，重启即失效——重启后本来也要重填 Key。 */
  keyVerified = false;
  settingTab = null;
  /**
   * H14 扩展：用量账本（日期 → 用量）与最近一次余额快照。
   *
   * 两者都单独存放在插件目录下的 `usage.json`，不进 data.json：
   * 它们是运行时数据（只增不减），混进设置会让设置文件越滚越大。
   */
  usageLedger = {};
  /** 上次成功查询的余额；null 表示从未成功过（不是「余额为 0」） */
  lastBalance = null;
  /** 余额历史记录（打开时 / 关闭时 / 手动刷新）；用于按余额差额估算用量，落盘在 usage.json */
  balanceHistory = [];
  /** 余额查询进行中的闸门：按钮与定时器可能同时触发，只放行一个 */
  balanceInFlight = false;
  /** 自动刷新定时器 id；null = 没开 */
  balanceTimer = null;
  /** B-25：启动余额查询 8 秒定时器；必须在 onunload 清理 */
  startupBalanceTimer = null;
  /** B-35：读盘/写盘串行队列，避免设置与配色互相用旧快照覆盖 */
  writeChain = Promise.resolve();
  paletteReady = false;
  /**
   * A 族配色状态（9 个色位 × 亮/暗 + 开关 + 命名方案）。
   *
   * 与 `settings` 分开持有：它由右栏视图改，不经设置页；
   * 但落盘仍在同一个 data.json，见 paletteStore。
   */
  paletteState = structuredClone(DEFAULT_PALETTE_STATE);
  paletteStore = null;
  async onload() {
    diag("plugin: onload \u5F00\u59CB", { version: this.manifest?.version ?? "dev" });
    try {
      await this.loadSettings();
      diag("plugin: \u8BBE\u7F6E\u52A0\u8F7D\u5B8C\u6210", {});
      await this.loadUsage();
    } catch (e) {
      diag("plugin: \u8BBE\u7F6E\u52A0\u8F7D\u5931\u8D25\uFF08\u7528\u9ED8\u8BA4\u503C\u7EE7\u7EED\uFF09", { error: errText(e) });
      this.settings = mergeSettings(DEFAULT_SETTINGS);
    }
    try {
      this.paletteStore = new PaletteStore(this);
      this.paletteState = await this.paletteStore.read();
      this.paletteReady = true;
      diag("palette: \u914D\u8272\u52A0\u8F7D\u5B8C\u6210", { presets: this.paletteState.presets.length });
    } catch (e) {
      diag("palette: \u914D\u8272\u52A0\u8F7D\u5931\u8D25\uFF08\u7528\u9ED8\u8BA4\u8272\u677F\u7EE7\u7EED\uFF09", { error: errText(e) });
    }
    try {
      this.registerMarkdownPostProcessor(highlightPostProcessor);
      this.registerEditorExtension(highlightEditorExtension);
      diag("palette: \u516D\u8272\u9AD8\u4EAE\u6E32\u67D3\u5DF2\u6CE8\u518C", {});
    } catch (e) {
      diag("palette: \u516D\u8272\u9AD8\u4EAE\u6E32\u67D3\u6CE8\u518C\u5931\u8D25\uFF08\u6587\u4EF6\u4ECD\u53EF\u8BFB\uFF09", { error: errText(e) });
    }
    try {
      this.registerView(VIEW_TYPE_PREVIEW, (leaf) => new PreviewView(leaf, this));
      const ribbon = this.addRibbonIcon("wand-sparkles", "\u6DF1\u5EA6\u7F8E\u5316\u5C0F\u52A9\u624B", () => void this.openPreview());
      ribbon.addClass("color-format-ribbon");
      diag("plugin: \u53F3\u680F\u9884\u89C8\u89C6\u56FE\u5DF2\u6CE8\u518C", {});
    } catch (e) {
      diag("plugin: \u53F3\u680F\u9884\u89C8\u6CE8\u518C\u5931\u8D25\uFF08\u7F8E\u5316\u4ECD\u53EF\u7528\uFF09", { error: errText(e) });
    }
    for (const cmd of availableCommands(MAX_STAGE)) {
      const preset = presetOf(cmd.handler);
      this.addCommand({
        id: cmd.id,
        name: cmd.name,
        icon: cmd.icon,
        // 美观类命令依赖选区，用 editorCallback 让 Obsidian 自己处理
        // 「当前没有打开编辑器」的情况；诊断类命令走普通 callback。
        editorCallback: preset ? () => void this.runFormat(preset) : void 0,
        callback: preset ? void 0 : () => this.dispatch(cmd.handler)
      });
    }
    this.settingTab = new FormatSettingTab(this.app, this);
    this.addSettingTab(this.settingTab);
    diag("plugin: \u8BBE\u7F6E\u9875\u5DF2\u6CE8\u518C", {});
    try {
      this.registerEvent(
        this.app.workspace.on("editor-menu", (menu, editor) => {
          menu.addItem(
            (item) => item.setTitle("\u4E00\u952E\u7F8E\u5316").setIcon("wand-sparkles").onClick(() => void this.runFormatFromMenu(editor))
          );
        })
      );
      diag("plugin: \u53F3\u952E\u83DC\u5355\u5DF2\u6CE8\u518C", {});
    } catch (e) {
      diag("plugin: \u53F3\u952E\u83DC\u5355\u6CE8\u518C\u5931\u8D25\uFF08\u8BBE\u7F6E\u9875\u4ECD\u53EF\u7528\uFF09", { error: errText(e) });
    }
    try {
      registerOrganizerFileMenu(this);
    } catch (e) {
      diag("plugin: \u6587\u6863\u6574\u7406\u53F3\u952E\u83DC\u5355\u6CE8\u518C\u5931\u8D25", { error: errText(e) });
    }
    try {
      const el = this.addStatusBarItem();
      this.statusProgress = new StatusProgress({
        onStop: () => diag("statusbar: \u7528\u6237\u8BF7\u6C42\u505C\u6B62", {}),
        // B-34：与设置页/运行提示统一走 resolvePrice + 当前峰谷价。
        price: () => this.currentUsagePrice()
      });
      this.statusProgress.mount(el);
      this.register(() => this.statusProgress?.finish());
      diag("plugin: \u72B6\u6001\u680F\u8FDB\u5EA6\u5DF2\u6302\u8F7D", {});
      this.scheduleStartupBalance();
    } catch (e) {
      diag("plugin: \u72B6\u6001\u680F\u6302\u8F7D\u5931\u8D25\uFF08\u6392\u7248\u4ECD\u53EF\u7528\uFF09", { error: errText(e) });
    }
    try {
      const ws = this.app?.workspace;
      if (ws && typeof ws.on === "function") {
        this.registerEvent(ws.on("quit", (tasks) => this.handleAppQuit(tasks)));
      }
    } catch (e) {
      diag("plugin: \u9000\u51FA\u4F59\u989D\u67E5\u8BE2\u4E8B\u4EF6\u6CE8\u518C\u5931\u8D25", { error: errText(e) });
    }
  }
  onunload() {
    if (this.balanceTimer !== null) {
      window.clearInterval(this.balanceTimer);
      this.balanceTimer = null;
    }
    if (this.startupBalanceTimer !== null) {
      window.clearTimeout(this.startupBalanceTimer);
      this.startupBalanceTimer = null;
    }
    try {
      this.app?.workspace?.detachLeavesOfType?.(VIEW_TYPE_PREVIEW);
    } catch {
    }
  }
  /** B-34：当前时段实际生效单价（手工覆盖优先，否则模型价格表 + 峰谷）。 */
  currentUsagePrice() {
    const price = resolvePrice({ model: this.settings.model.model, manual: this.settings.tokenPrice });
    if (price.source === "none") return NO_PRICE;
    return priceInBand(price, bandAt(/* @__PURE__ */ new Date())) ?? NO_PRICE;
  }
  /** B-35：所有 data.json 写入走串行队列，避免设置/配色并发写互相覆盖。 */
  enqueueWrite(fn) {
    const run = () => Promise.resolve().then(fn);
    const p = this.writeChain.then(run, run);
    this.writeChain = p.catch(() => {
    });
    return p;
  }
  /** 配色状态落盘：只改 data.json 里的 readerPalette 一块，其余键原样保留 */
  async savePaletteState() {
    try {
      await this.enqueueWrite(() => this.paletteStore?.write(this.paletteState));
    } catch (e) {
      diag("palette: \u914D\u8272\u4FDD\u5B58\u5931\u8D25", { error: errText(e) });
    }
  }
  /**
   * 打开右栏预览视图。
   *
   * 已开就复用（不重复开叶子），并把当前笔记塞进去——用户从 ribbon 点开时
   * 期望看到的就是「我正在写的这一篇」。
   */
  async openPreview() {
    const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE_PREVIEW)[0];
    let leaf = existing;
    if (!leaf) {
      const created = this.app.workspace.getRightLeaf(false);
      if (!created) {
        new obsidian9.Notice("\u65E0\u6CD5\u6253\u5F00\u53F3\u680F\uFF1A\u53F3\u4FA7\u6CA1\u6709\u53EF\u7528\u7684\u9762\u677F\u4F4D\u7F6E");
        return;
      }
      await created.setViewState({ type: VIEW_TYPE_PREVIEW, active: true });
      leaf = created;
    }
    await this.app.workspace.revealLeaf(leaf);
    const file = this.app.workspace.getActiveFile();
    const view = leaf.view;
    if (file && file.extension === "md" && view instanceof PreviewView) {
      await view.setFile(file);
    }
  }
  /**
   * 右键菜单的「一键美化」入口。
   *
   * 粒度判据：**有选区就处理选区，没有就处理整篇**。
   * 这与命令面板里的「美化选区」「排版整篇」两条命令是同一套语义，
   * 只是菜单里合成一个更符合直觉的入口。
   */
  async runFormatFromMenu(editor) {
    const from = editor.getCursor("from");
    const to = editor.getCursor("to");
    const hasSelection = from.line !== to.line || from.ch !== to.ch;
    diag("menu: \u4E00\u952E\u7F8E\u5316", { hasSelection });
    await this.runFormat(hasSelection ? "selection" : "document");
  }
  async loadSettings() {
    const raw = await this.loadData();
    const legacyPlainKey = typeof raw?.model?.apiKey === "string" ? raw.model.apiKey.trim() : "";
    const hadPlaintextKey = legacyPlainKey.length > 0;
    this.settings = mergeSettings(raw);
    if (hadPlaintextKey) {
      await this.saveSettings();
      new obsidian9.Notice("\u5DF2\u4ECE data.json \u79FB\u9664\u660E\u6587\u4FDD\u5B58\u7684 API Key\uFF0C\u8BF7\u5728\u8BBE\u7F6E\u9875\u91CD\u65B0\u586B\u5199");
      diag("plugin: \u5DF2\u79FB\u9664\u65E7\u7248\u660E\u6587 apiKey", {});
    }
    this.hydrateApiKey();
  }
  /**
   * 把 secretStorage 里的 Key 灌回内存。
   *
   * 抽成独立方法：设置页「删除」后需要重新同步一次，
   * 两处各写一遍读取逻辑必然漂移。
   *
   * 2026-12-20：成功恢复时置 keyVerified = true —— 系统密钥库里保存的 Key 视为上次已验证过的
   * 已保存状态，重开 Obsidian 后输入框保持只读（符合 docs D7），无需重新填写或再点「检测」。
   */
  hydrateApiKey() {
    const store = this.app.secretStorage;
    const saved = readStoredKey(store);
    if (saved) {
      this.settings.model.apiKey = saved;
      this.keyVerified = true;
      diag("secret: \u5DF2\u4ECE secretStorage \u6062\u590D API Key", { len: saved.length });
    } else {
      this.keyVerified = false;
      diag("secret: secretStorage \u4E2D\u6CA1\u6709\u5DF2\u4FDD\u5B58\u7684 Key", { hasStore: Boolean(store) });
    }
  }
  /**
   * 保存设置。
   *
   * **API Key 绝不写进 data.json**：`toDiskShape()` 会把 apiKey 换成空串。
   * Key 本身存进 Obsidian 的 `secretStorage`（系统凭据库），
   * 因此既不进 data.json、也不会随库的云同步外泄。
   *
   * 为什么还要在这里写一次：设置页改 Key 走的就是 `saveSettings()`，
   * 借这一处同时落两处（配置 + 密钥），调用方不用记得「还要存 Key」。
   */
  async saveSettings() {
    return this.enqueueWrite(async () => {
      const shape = toDiskShape(this.settings);
      if (this.paletteReady) shape.readerPalette = toPaletteDiskShape(this.paletteState);
      await this.saveData(shape);
      this.persistApiKey();
    });
  }
  // ---------------- H14 扩展：账本与余额 ----------------
  /** 账本与余额快照的落盘文件（插件目录下） */
  usagePath() {
    const dir = this.manifest?.dir ?? this.manifest?.id ?? "color-format";
    return `${dir}/usage.json`;
  }
  /**
   * 读账本。
   *
   * 与设置分开存、失败即视为空：账本坏了顶多显示 0 花费，
   * 绝不能让它连累 onload —— 设置页打不开的代价比丢历史花费大得多。
   */
  async loadUsage() {
    try {
      const adapter = this.app.vault.adapter;
      const path = this.usagePath();
      if (!await adapter.exists(path)) return;
      const raw = await adapter.read(path);
      const parsed = JSON.parse(raw);
      this.usageLedger = sanitizeLedger(parsed?.ledger);
      const b = parsed?.balance;
      this.lastBalance = b && Array.isArray(b.infos) ? b : null;
      this.balanceHistory = sanitizeBalanceHistory(parsed?.history);
    } catch (e) {
      diag("usage: \u8D26\u672C\u8BFB\u53D6\u5931\u8D25\uFF0C\u6309\u7A7A\u8D26\u672C\u7EE7\u7EED", { err: errText(e) });
      this.usageLedger = {};
      this.lastBalance = null;
      this.balanceHistory = [];
    }
  }
  /** 写账本（失败只记日志：账本是辅助信息，不能挡住主流程） */
  async persistUsage() {
    try {
      await this.app.vault.adapter.write(
        this.usagePath(),
        JSON.stringify({ ledger: this.usageLedger, balance: this.lastBalance, history: this.balanceHistory }, null, 2)
      );
    } catch (e) {
      diag("usage: \u8D26\u672C\u5199\u5165\u5931\u8D25", { err: errText(e) });
    }
  }
  /** 消费一笔用量并落盘（管线结束时调用） */
  async recordUsage(usage) {
    const before = this.usageLedger;
    this.usageLedger = addToLedger(this.usageLedger, usage);
    if (this.usageLedger === before) return;
    diag("usage: \u8BB0\u8D26", { day: Object.keys(this.usageLedger).slice(-1)[0], ...usage });
    await this.persistUsage();
  }
  /**
   * 查询官方余额（设置页「刷新余额」按钮 + 自动刷新定时器）。
   *
   * 只在 DeepSeek 官方接口上可用；第三方网关没有这个端点，
   * 失败时保留上一次成功的快照，并明确告诉用户「这是旧数据」。
   *
   * 2026-12-02：改为「按钮 + 定时器」共用这一个入口。
   * 定时器走 retry=0（不重试）——自动刷新失败一次就下一次再来，
   * 在后台重试只会让用户在不知情的情况下多打几次接口。
   */
  async refreshBalance(opts = {}) {
    const manual = opts.manual !== false;
    const source = typeof opts.source === "string" && opts.source ? opts.source : manual ? "manual" : "auto";
    if (this.balanceInFlight) return { ok: false, message: "\u4F59\u989D\u6B63\u5728\u5237\u65B0\uFF0C\u8BF7\u7A0D\u5019" };
    this.balanceInFlight = true;
    try {
      const res = await fetchBalance({
        baseUrl: this.settings.model.baseUrl,
        apiKey: this.settings.model.apiKey,
        fetcher: obsidianFetcher
      });
      if (!res.ok || !res.snapshot) {
        const message = res.message ?? "\u4F59\u989D\u67E5\u8BE2\u5931\u8D25";
        diag("balance: \u67E5\u8BE2\u5931\u8D25", { manual, source, message });
        return { ok: false, message };
      }
      const snapshot = res.snapshot;
      this.lastBalance = snapshot;
      try {
        this.balanceHistory = appendBalanceRecord(this.balanceHistory ?? [], snapshot, source);
      } catch {
      }
      await this.persistUsage();
      diag("balance: \u5DF2\u66F4\u65B0", {
        manual,
        source,
        updatedAt: snapshot.updatedAt,
        infos: snapshot.infos.map((i) => `${i.currency} total=${i.total} granted=${i.granted} topped=${i.toppedUp}`)
      });
      return { ok: true, message: "\u4F59\u989D\u5DF2\u66F4\u65B0" };
    } finally {
      this.balanceInFlight = false;
    }
  }
  /**
   * 起停自动刷新定时器。
   *
   * 2026-12-20：设置页已删除「余额自动刷新间隔」控件，onload 不再调用本方法；
   * 方法保留仅为兼容既有调用与测试。只在显式调用时生效。
   */
  applyBalanceTimer() {
    if (this.balanceTimer !== null) {
      window.clearInterval(this.balanceTimer);
      this.balanceTimer = null;
    }
    const minutes = this.settings.balanceRefreshMinutes;
    if (!(minutes > 0)) return;
    this.balanceTimer = window.setInterval(() => {
      void this.refreshBalance({ manual: false, source: "auto" });
    }, minutes * 6e4);
  }
  /** 启动时查一次（设置项开启时）——延迟 8 秒，别和 Obsidian 自己的启动抢带宽 */
  scheduleStartupBalance() {
    if (this.startupBalanceTimer !== null) {
      window.clearTimeout(this.startupBalanceTimer);
      this.startupBalanceTimer = null;
    }
    if (!this.settings.balanceRefreshOnStart) return;
    if (!this.settings.model.apiKey.trim()) return;
    this.startupBalanceTimer = window.setTimeout(() => {
      this.startupBalanceTimer = null;
      void this.refreshBalance({ manual: false, source: "start" });
    }, 8e3);
  }
  /**
   * Obsidian 退出前（app 'quit' 事件，带 Tasks）：若开启「关闭时查一次余额」，把查询登记为退出任务，
   * 让 Obsidian 等它完成再退出。官方文档注明 quit 回调仅作 best-effort，不保证一定执行。
   */
  handleAppQuit(tasks) {
    try {
      if (!this.settings.balanceRefreshOnQuit) return;
      if (!String(this.settings.model?.apiKey ?? "").trim()) return;
      const run = () => this.refreshBalanceOnQuit(8e3);
      if (tasks && typeof tasks.add === "function") tasks.add(run);
      else void run();
    } catch (e) {
      diag("balance: quit \u5904\u7406\u5931\u8D25", { err: errText(e) });
    }
  }
  /** 退出时查询余额：最多等 timeoutMs 毫秒，超时放行退出（查询仍可能已在路上，但结果可能来不及落盘） */
  async refreshBalanceOnQuit(timeoutMs = 8e3) {
    let timer;
    try {
      await Promise.race([
        this.refreshBalance({ manual: false, source: "quit" }),
        new Promise((resolve) => {
          timer = window.setTimeout(() => resolve(void 0), timeoutMs);
        })
      ]);
    } catch (e) {
      diag("balance: quit \u67E5\u8BE2\u5931\u8D25", { err: errText(e) });
    } finally {
      if (timer !== void 0) window.clearTimeout(timer);
    }
  }
  /** 本月键（设置页展示用，测试也读它） */
  currentMonth() {
    return localMonth();
  }
  /**
   * 把内存里的 Key 写进 secretStorage。
   *
   * 传空串表示清空（见 secretStore.writeStoredKey 的注释）。
   * 写失败不抛错——退化成「本次会话有效」，比让保存整条失败好。
   */
  persistApiKey() {
    const store = this.app.secretStorage;
    const key = this.settings.model.apiKey.trim();
    const ok = writeStoredKey(store, key);
    if (!ok && key) {
      if (obsidian9.Platform.isMobileApp) {
        new obsidian9.Notice("\u8FD9\u4E2A\u5E73\u53F0\u6CA1\u6709\u7CFB\u7EDF\u5BC6\u94A5\u5E93\uFF0CAPI Key \u53EA\u5728\u672C\u6B21\u8FD0\u884C\u6709\u6548\uFF0C\u91CD\u5F00 Obsidian \u540E\u9700\u8981\u91CD\u586B\u3002");
      }
      diag("secret: \u5199\u5165 secretStorage \u5931\u8D25\uFF08Key \u4EC5\u5728\u672C\u6B21\u4F1A\u8BDD\u6709\u6548\uFF09", {
        mobile: obsidian9.Platform.isMobileApp
      });
    }
  }
  /**
   * 打开查找/替换对话框。
   *
   * 用 getActiveViewOfType 取编辑器而不是 activeLeaf.editor：
   * 后者在「焦点不在编辑器、而在侧栏」时会给到 null 或过期引用。
   */
  dispatch(handler) {
    switch (handler) {
      case "preflight":
        this.runPreflight();
        return;
      case "roundtrip":
        this.runRoundTrip();
        return;
      case "settings":
        this.openSettings("typeset");
        return;
      default: {
        const preset = presetOf(handler);
        if (preset) {
          void this.runFormat(preset);
          return;
        }
        new obsidian9.Notice("\u8BE5\u529F\u80FD\u5C1A\u672A\u63A5\u7EBF\uFF08\u540E\u7EED\u9636\u6BB5\u9010\u6B65\u5F00\u653E\uFF09");
      }
    }
  }
  // ---------------- S0 诊断 ----------------
  runPreflight() {
    const view = this.app.workspace.getActiveViewOfType(obsidian9.MarkdownView);
    if (!view) {
      new obsidian9.Notice("\u8BF7\u5148\u6253\u5F00\u4E00\u7BC7 Markdown \u7B14\u8BB0");
      return;
    }
    const prepared = prepare(view.editor.getValue(), {
      maxTokens: this.settings.maxTokens,
      chapterTitles: this.settings.detectChapterTitles
    });
    new ReportModal(this.app, "\u7ED3\u6784\u9884\u68C0", preflightReport(prepared)).open();
  }
  runRoundTrip() {
    const view = this.app.workspace.getActiveViewOfType(obsidian9.MarkdownView);
    if (!view) {
      new obsidian9.Notice("\u8BF7\u5148\u6253\u5F00\u4E00\u7BC7 Markdown \u7B14\u8BB0");
      return;
    }
    const result = selfCheck(view.editor.getValue());
    new ReportModal(this.app, result.ok ? "\u5F80\u8FD4\u81EA\u68C0\u901A\u8FC7" : "\u5F80\u8FD4\u81EA\u68C0\u5931\u8D25", result.message).open();
  }
  // ---------------- S1 选区美化 ----------------
  running = false;
  /**
   * 状态栏进度（H13）。
   *
   * 2026-12-01 从 ProgressModal 改过来：Modal 点外部即关闭，
   * 关窗又触发 stop() 中止任务 —— 用户点一下正文就把自己的任务杀了，
   * 而且进度条随之消失，只留一句「上一次还没结束」的提示。
   * 状态栏常驻元素没有这个问题。
   */
  statusProgress = null;
  /**
   * 重入保护。
   * 两条管线同时跑不会写坏笔记（第二次会在指纹比对时自动放弃），
   * 但会双倍扣费、并留下两个常驻进度条，所以直接挡在入口。
   */
  /**
   * 取出可用的 API Key。
   *
   * 只有一个来源：设置页里的那个输入框（内存）。不读文件、不读 data.json、
   * 不读环境变量——「Key 从哪来」只有一处答案，排查时不用猜。
   */
  resolveApiKey() {
    const key = this.settings.model.apiKey.trim();
    return key === "" ? null : key;
  }
  /** Key 是否已通过检测（设置页据此把输入框转只读） */
  isKeyVerified() {
    return this.keyVerified;
  }
  /**
   * 检测 Key 是否可用：真发一次 GET /models。
   *
   * 不拿 chat/completions 试：那个要花 token、还会被模型名干扰，
   * 「Key 错」和「模型名写错」会报成同一个错。
   */
  async checkKey() {
    const res = await checkApiKey({
      baseUrl: this.settings.model.baseUrl,
      apiKey: this.settings.model.apiKey,
      fetcher: obsidianFetcher
    });
    this.keyVerified = res.ok;
    if (!res.ok) diag("key: \u68C0\u6D4B\u672A\u901A\u8FC7", { message: res.message });
    return res;
  }
  /** 清除 Key：内存、secretStorage、校验状态一起清，并让输入框恢复可编辑 */
  clearKey() {
    this.settings.model.apiKey = "";
    this.keyVerified = false;
    this.persistApiKey();
    diag("secret: \u5DF2\u6E05\u9664\u4FDD\u5B58\u7684 API Key", {});
  }
  /** 从接口地址拉模型清单（设置页「拉取模型」按钮） */
  async loadModels() {
    const res = await fetchModels({
      baseUrl: this.settings.model.baseUrl,
      apiKey: this.settings.model.apiKey,
      fetcher: obsidianFetcher
    });
    if (!res.ok) return { ok: false, message: res.message };
    this.settings.model.modelList = res.models;
    if (!res.models.includes(this.settings.model.model)) {
      const first = res.models[0];
      if (first) this.settings.model.model = first;
    }
    return { ok: true, message: res.message };
  }
  /**
   * 执行一次美化。带并发闸门与统一错误出口。
   *
   * `running` 挡住重复触发：管线是串行的，两次同时跑会抢同一个编辑器，
   * 写回时互相踩。
   *
   * 提示文案的教训（2026-12-01）：原来说「点击进度条中止」，但进度当时是
   * 一个会被「点外部」关掉的 Modal —— 用户点一下正文，弹窗没了、任务被中止，
   * 再点菜单就只看到「上一次还没结束」。现在进度在状态栏，
   * 且**中止后必定走 finally 清标志**，所以这里的提示能兑现。
   */
  async runFormat(preset) {
    if (this.running) {
      new obsidian9.Notice("\u4E0A\u4E00\u6B21\u7F8E\u5316\u8FD8\u6CA1\u7ED3\u675F\u2014\u2014\u8BF7\u70B9\u72B6\u6001\u680F\uFF08\u53F3\u4E0B\u89D2\uFF09\u7684\u300C\u505C\u6B62\u300D\uFF0C\u6216\u7B49\u5B83\u5B8C\u6210", 6e3);
      return;
    }
    this.running = true;
    try {
      await this.runFormatOnce(preset);
    } catch (e) {
      diag("format: \u9876\u5C42\u5F02\u5E38", { error: errText(e) });
      new obsidian9.Notice(`\u5904\u7406\u51FA\u9519\uFF1A${e instanceof Error ? e.message : String(e)}`, 1e4);
    } finally {
      this.running = false;
      this.statusProgress?.finish();
    }
  }
  async runFormatOnce(preset) {
    const view = this.app.workspace.getActiveViewOfType(obsidian9.MarkdownView);
    if (!view) {
      new obsidian9.Notice("\u8BF7\u5148\u6253\u5F00\u4E00\u7BC7 Markdown \u7B14\u8BB0");
      return;
    }
    const editor = view.editor;
    const selFrom = editor.posToOffset(editor.getCursor("from"));
    const selTo = editor.posToOffset(editor.getCursor("to"));
    const selection = editor.getRange(editor.getCursor("from"), editor.getCursor("to"));
    const span = checkSelectionSpan(selection, selFrom, selTo);
    if (!span.ok) {
      new obsidian9.Notice(span.reason);
      return;
    }
    const hasSelection = selection.trim().length > 0;
    const scope = hasSelection ? "selection" : "document";
    let sourceText = hasSelection ? selection : editor.getValue();
    const baseOffset = hasSelection ? selFrom : 0;
    if (sourceText.trim().length === 0) {
      new obsidian9.Notice("\u8FD9\u7BC7\u7B14\u8BB0\u6CA1\u6709\u53EF\u5904\u7406\u7684\u6B63\u6587");
      return;
    }
    const features = resolveFeatures(
      preset,
      this.settings.features,
      this.settings.oneClickPicks
    );
    if (!hasWork(features)) {
      new obsidian9.Notice("\u5F53\u524D\u9884\u8BBE\u4E0B\u6CA1\u6709\u542F\u7528\u4EFB\u4F55\u5B50\u4EFB\u52A1\uFF0C\u672A\u53D1\u9001\u8BF7\u6C42");
      return;
    }
    if (isLocalOnlyPreset(preset)) {
      await runLocalFormat(this, preset, editor, hasSelection, selection, selFrom, view.file ?? null);
      return;
    }
    const apiKey = this.resolveApiKey();
    if (!apiKey) {
      new obsidian9.Notice("\u8FD8\u6CA1\u6709\u53EF\u7528\u7684 API Key\uFF0C\u5DF2\u6253\u5F00\u8BBE\u7F6E");
      this.openSettings();
      return;
    }
    if (!this.settings.consentAccepted) {
      new obsidian9.Notice("\u8BF7\u5148\u5728\u8BBE\u7F6E\u91CC\u786E\u8BA4\u300C\u5DF2\u9605\u8BFB\u53D1\u9001\u8303\u56F4\u8BF4\u660E\u300D");
      this.openSettings();
      return;
    }
    if (editor.listSelections().length > 1) {
      new obsidian9.Notice("\u5F53\u524D\u6709\u591A\u4E2A\u5149\u6807\uFF0C\u53EA\u652F\u6301\u5355\u6BB5\u9009\u533A\u6216\u6574\u7BC7\u5904\u7406");
      return;
    }
    let docBefore = editor.getValue();
    let annotateWritten = 0;
    if (this.settings.autoNumberHeadings && (preset === "selection" || preset === "document")) {
      const ann = annotateHeadingLines(sourceText);
      if (ann.skipped > 0) {
        new obsidian9.Notice(`\u81EA\u52A8\u6807\u6CE8\u6807\u9898\uFF1A\u53E6\u6709 ${ann.skipped} \u884C\u8D85\u51FA h6\uFF0C\u672A\u6807\u8BB0`, 6e3);
        diag("format: \u81EA\u52A8\u6807\u6CE8\u6807\u9898\u8DF3\u8FC7", { skipped: ann.skipped, scope });
      }
      if (ann.edits.length > 0) {
        const headGuard = resolveCommitRange({
          docBefore,
          docNow: editor.getValue(),
          fingerprint
        });
        if (!headGuard.ok) {
          new obsidian9.Notice(headGuard.reason, 8e3);
          return;
        }
        try {
          const headingChanges = headingEditsToChanges(sourceText, ann.edits);
          annotateWritten = applyChanges(
            editor,
            headingChanges,
            baseOffset
          );
          docBefore = editor.getValue();
          sourceText = applyTextChanges(sourceText, headingChanges);
          diag("format: \u81EA\u52A8\u6807\u6CE8\u6807\u9898", { count: annotateWritten, scope });
        } catch (e) {
          diag("format: \u81EA\u52A8\u6807\u6CE8\u6807\u9898\u5931\u8D25", { error: errText(e) });
        }
      }
    }
    const cleanedText = preProcess(sourceText, { cleanHtml: features.htmlClean });
    if (cleanedText !== sourceText) {
      new obsidian9.Notice("\u9884\u5904\u7406\u4F1A\u6539\u53D8\u6587\u672C\u957F\u5EA6\u6216\u884C\u6570\uFF0C\u5DF2\u4E2D\u6B62\uFF1B\u8BF7\u5173\u95ED HTML \u6E05\u7406\uFF0C\u6216\u5148\u624B\u52A8\u6E05\u7406\u540E\u518D\u8BD5", 8e3);
      return;
    }
    const prepared = prepare(cleanedText, {
      maxTokens: this.settings.maxTokens,
      chapterTitles: this.settings.detectChapterTitles
    });
    if (prepared.jobs.length === 0) {
      new obsidian9.Notice("\u6CA1\u6709\u53EF\u5904\u7406\u7684\u6B63\u6587\u5757\uFF08\u53EF\u80FD\u6574\u6BB5\u90FD\u5728\u4EE3\u7801\u5757\u6216\u8868\u683C\u91CC\uFF09");
      return;
    }
    const segments = segmentText({
      text: cleanedText,
      scope,
      chapters: prepared.stats.chapterTitleLines.length > 0 ? chapterSpansOf(cleanedText, prepared.stats.chapterTitleLines) : void 0
    });
    const totalChunks = prepared.jobs.reduce(
      (n, j) => n + splitBlock(j.masked, chunkMaxChars(this.settings.maxTokens)).length,
      0
    );
    const progressTotal = Math.max(1, totalChunks);
    const progress = this.statusProgress;
    progress?.begin(progressTotal);
    diag("format: \u5F00\u59CB", {
      progressTotal,
      scope,
      jobs: prepared.jobs.length,
      // 分段数单独记，仅用于观察「章节结构 vs 正文块」的差异，不参与进度
      segments: segments.length,
      totalChunks
    });
    const result = await runPipeline(prepared, {
      fetcher: obsidianFetcher,
      model: { ...this.settings.model, apiKey },
      maxTokens: this.settings.maxTokens,
      features,
      range: scope,
      // 被拒块当场重投一次：比让用户整篇重跑便宜得多（2026-12-02）
      retryRejected: 1,
      // H15：用户自定义技能整篇替换内置提示词
      skill: this.settings.skillSmartFormat.trim() || void 0,
      taskPrompts: this.settings.taskPrompts,
      onTotal: (total) => {
        progress?.setTotal(total);
      },
      onProgress: (_done, _total, label) => progress?.step(label),
      // 请求发出前也更新一次文案：失败重试时进度数字不会变，
      // 但「第 N 次尝试」会变 —— 这是唯一能证明「没卡死」的信号。
      onAttempt: (info) => progress?.note(info),
      shouldAbort: () => progress?.shouldAbort() ?? false
    }).catch((e) => {
      progress?.finish();
      diag("format: \u7BA1\u7EBF\u629B\u9519", { error: errText(e) });
      new obsidian9.Notice(`\u5904\u7406\u51FA\u9519\uFF1A${e instanceof Error ? e.message : String(e)}`, 1e4);
      return null;
    });
    if (!result) return;
    const finalResult = this.applyPostProcess(result, features, prepared.plan);
    const outcome = decideOutcome(finalResult, prepared);
    const jobOf = new Map(prepared.jobs.map((j) => [j.blockIndex, j]));
    const locateBlock = (blockIndex) => {
      const job = jobOf.get(blockIndex);
      if (!job) return "";
      const head = job.raw.trim().slice(0, 16).replace(/\s+/g, "\u2423");
      const ellipsis = job.raw.trim().length > 16 ? "\u2026" : "";
      return ` @\u884C${job.lineStart}-${job.lineEnd} ${job.chars}\u5B57 \u300C${head}${ellipsis}\u300D`;
    };
    progress?.finish();
    diag("format: \u7ED3\u675F", {
      kind: outcome.kind,
      accepted: finalResult.accepted.length,
      rejected: finalResult.rejected.length,
      requests: finalResult.requests,
      retried: finalResult.retriedBlocks.length,
      aborted: finalResult.aborted,
      // 把每条失败原因写进日志：用户报「美化失败」时这是唯一的线索来源。
      // 之前只记条数，排查时完全无从下手（2026-12-01 实际踩到）。
      // 2026-12-02 起不再截断到 5 条：只记前 5 条时，真正出问题的块
      // 若排在第 6 位就彻底看不见了。改为记全量，但每条带定位信息。
      reasons: finalResult.rejected.map(
        (r) => `#${r.blockIndex}[${r.kind ?? "\u6821\u9A8C"}] ${r.reason}${locateBlock(r.blockIndex)}`
      )
    });
    if (outcome.kind === "skip") {
      if (finalResult.aborted) {
        new obsidian9.Notice("\u5DF2\u505C\u6B62\uFF0C\u672C\u6B21\u6CA1\u6709\u5DF2\u5B8C\u6210\u7684\u6BB5\u843D\u53EF\u5E94\u7528", 6e3);
        return;
      }
      switch (outcome.ui.kind) {
        case "notice":
          new obsidian9.Notice(outcome.message);
          break;
        case "report": {
          const text = outcome.ui.includeSkipped ? rejectSummary(finalResult.rejected, finalResult.skipped, locateBlock) : rejectSummary(finalResult.rejected, void 0, locateBlock);
          new ReportModal(this.app, outcome.ui.title, text).open();
          break;
        }
      }
      return;
    }
    const { changes } = outcome;
    const usageText = this.describeRunUsage(finalResult);
    const commit = () => {
      const docNow = editor.getValue();
      const guard = resolveCommitRange({
        docBefore,
        docNow,
        fingerprint
      });
      diag("format: \u5E94\u7528", {
        changes: changes.length,
        guardOk: guard.ok,
        guardReason: guard.ok ? "" : guard.reason,
        docBeforeLength: docBefore.length,
        docNowLength: docNow.length
      });
      if (!guard.ok) {
        new obsidian9.Notice(guard.reason, 8e3);
        return;
      }
      try {
        const written = applyChangesWithPreflight(this.app, view.file ?? null, editor, changes, baseOffset);
        diag("format: \u5E94\u7528\u5B8C\u6210", { written, changes: changes.length });
        new obsidian9.Notice(
          `\u5DF2\u5199\u5165 ${written} \u5904\u4FEE\u6539${usageText ? `\uFF1B${usageText}` : ""}\uFF0C\u6309 Ctrl+Z \u53EF\u6574\u4F53\u64A4\u9500`
        );
      } catch (e) {
        diag("format: \u5E94\u7528\u5931\u8D25", { error: errText(e) });
        new obsidian9.Notice(`\u5199\u56DE\u5931\u8D25\uFF0C\u6B63\u6587\u672A\u6539\u52A8\uFF1A${e instanceof Error ? e.message : String(e)}`, 1e4);
      }
    };
    if (this.settings.requireReview) {
      new ReviewModal(
        this.app,
        {
          before: sourceText,
          // 预览用后置处理之后的文本，否则用户看到的与将要写入的不一致
          after: finalResult.preview,
          applied: finalResult.accepted,
          rejected: finalResult.rejected,
          partial: finalResult.aborted,
          usageText,
          note: `${finalResult.aborted ? "\u5DF2\u4E2D\u6B62\uFF1A\u5C06\u5199\u5165" : "\u5C06\u5199\u5165"} ${changes.length} \u5904\u4FEE\u6539\uFF1B\u672C\u6B21\u5171\u53D1\u9001 ${finalResult.requests} \u6B21\u8BF7\u6C42${finalResult.skipped.length > 0 ? `\uFF1B\u53E6\u6709 ${finalResult.skipped.length} \u4E2A\u7A7A\u767D\u5757\u88AB\u8DF3\u8FC7` : ""}\u3002`
        },
        commit
      ).open();
    } else {
      commit();
    }
  }
  /** H09 + H10 后置处理：对通过校验的块文本再跑一遍确定性规则 */
  applyPostProcess(result, features, plan = null) {
    const post = (s) => postProcess(s, { compressBlank: features.blankLines, indent: features.indent });
    const replacements = /* @__PURE__ */ new Map();
    for (const [k, v] of result.replacements) replacements.set(k, post(v));
    const preview = plan ? reflow(plan, replacements).text : post(result.preview);
    return { ...result, replacements, preview };
  }
  /** H14：把 usage 转成人话；未回报用量时返回空串，不显示假数据 */
  describeRunUsage(result) {
    const u = result.usage;
    if (u.input + u.cachedInput + u.output === 0) return "";
    void this.recordUsage(u);
    return `\u7D2F\u8BA1\u6D88\u8017 Token\uFF1A${describeUsage(u, this.currentUsagePrice())}`;
  }
  openSettings(tab = "ai") {
    const setting = this.app.setting;
    this.settingTab?.focusTab(tab);
    if (!setting || typeof setting.open !== "function") {
      diag("settings: \u65E0\u6CD5\u81EA\u52A8\u6253\u5F00\u8BBE\u7F6E\u9875", { available: Boolean(setting) });
      new obsidian9.Notice("\u65E0\u6CD5\u81EA\u52A8\u6253\u5F00\u8BBE\u7F6E\u9875\uFF0C\u8BF7\u624B\u52A8\u6253\u5F00\u300C\u8BBE\u7F6E \u2192 color-format\u300D");
      return;
    }
    setting.open();
    if (typeof setting.openTabById === "function") {
      try {
        setting.openTabById("color-format");
      } catch (e) {
        diag("settings: openTabById \u5931\u8D25", { error: errText(e) });
        new obsidian9.Notice("\u5DF2\u6253\u5F00\u8BBE\u7F6E\u9875\uFF0C\u8BF7\u624B\u52A8\u9009\u62E9 color-format");
      }
    }
  }
};
function applyChangesWithPreflight(app, file, editor, changes, baseOffset = 0) {
  return applyChanges(editor, changes, baseOffset);
}
async function runLocalFormat(plugin, preset, editor, hasSelection, selection, selFrom, file = null) {
  const sourceText = hasSelection ? selection : editor.getValue();
  const baseOffset = hasSelection ? selFrom : 0;
  const docBefore = editor.getValue();
  const prepared = prepare(sourceText, {
    maxTokens: plugin.settings.maxTokens,
    chapterTitles: plugin.settings.detectChapterTitles
  });
  if (prepared.jobs.length === 0) {
    new obsidian9.Notice("\u6CA1\u6709\u53EF\u5904\u7406\u7684\u6B63\u6587\u5757\uFF08\u53EF\u80FD\u6574\u6BB5\u90FD\u5728\u4EE3\u7801\u5757\u6216\u8868\u683C\u91CC\uFF09");
    return;
  }
  const replacements = /* @__PURE__ */ new Map();
  for (const job of prepared.jobs) {
    const out = applyLocalPreset(job.raw, preset);
    if (out !== job.raw) replacements.set(job.blockIndex, out);
  }
  if (replacements.size === 0) {
    new obsidian9.Notice("\u6CA1\u6709\u53EF\u6539\u52A8\u7684\u5730\u65B9\uFF08\u7ED3\u679C\u4E0E\u539F\u6587\u4E00\u81F4\uFF09");
    return;
  }
  const changes = buildBlockChanges(prepared, replacements);
  if (changes.length === 0) {
    new obsidian9.Notice("\u6CA1\u6709\u53EF\u6539\u52A8\u7684\u5730\u65B9\uFF08\u7ED3\u679C\u4E0E\u539F\u6587\u4E00\u81F4\uFF09");
    return;
  }
  const guard = resolveCommitRange({ docBefore, docNow: editor.getValue(), fingerprint });
  if (!guard.ok) {
    new obsidian9.Notice(guard.reason, 8e3);
    return;
  }
  try {
    const targetFile = file ?? plugin.app?.workspace?.getActiveFile?.() ?? null;
    const written = applyChangesWithPreflight(plugin.app, targetFile, editor, changes, baseOffset);
    new obsidian9.Notice(`\u5DF2\u5199\u5165 ${written} \u5904\u4FEE\u6539\uFF08\u672C\u5730\u89C4\u5219\uFF0C\u672A\u6D88\u8017 Token\uFF09\uFF0C\u6309 Ctrl+Z \u53EF\u6574\u4F53\u64A4\u9500`);
  } catch (e) {
    new obsidian9.Notice(`\u5199\u56DE\u5931\u8D25\uFF0C\u6B63\u6587\u672A\u6539\u52A8\uFF1A${e instanceof Error ? e.message : String(e)}`, 1e4);
  }
}
var KIND_ADVICE = {
  auth: "API Key \u65E0\u6548\u6216\u5DF2\u8FC7\u671F\u3002\u8BF7\u5230\u300C\u8BBE\u7F6E \u2192 color-format \u2192 API Key\u300D\u91CD\u65B0\u586B\u5199\u5E76\u70B9\u300C\u68C0\u6D4B\u300D\u3002",
  "rate-limit": "\u89E6\u53D1\u4E86\u670D\u52A1\u5546\u9650\u6D41\u3002\u7B49 1\u20132 \u5206\u949F\u518D\u8BD5\uFF0C\u6216\u628A\u300C\u5355\u6BB5\u8F93\u51FA\u4E0A\u9650\u300D\u8C03\u5C0F\u4EE5\u51CF\u5C11\u8BF7\u6C42\u91CF\u3002",
  "bad-request": "\u8BF7\u6C42\u88AB\u670D\u52A1\u7AEF\u62D2\u7EDD\uFF084xx\uFF09\uFF1A\u8BF7\u68C0\u67E5\u63A5\u53E3\u5730\u5740\u3001\u6A21\u578B\u540D\u4E0E\u8BF7\u6C42\u53C2\u6570\u662F\u5426\u6B63\u786E\u3002",
  timeout: "\u8BF7\u6C42\u8D85\u65F6\uFF08\u670D\u52A1\u7AEF " + Math.round(REQUEST_TIMEOUT_MS / 1e3) + " \u79D2\u65E0\u54CD\u5E94\uFF09\u3002\u8BF7\u68C0\u67E5\u7F51\u7EDC\uFF1B\u82E5\u7B14\u8BB0\u5F88\u957F\uFF0C\u5148\u9009\u4E2D\u4E00\u6BB5\u518D\u5355\u72EC\u7F8E\u5316\u3002",
  network: "\u7F51\u7EDC\u8FDE\u63A5\u5931\u8D25\u3002\u8BF7\u68C0\u67E5\u80FD\u5426\u8BBF\u95EE\u63A5\u53E3\u5730\u5740\uFF0C\u4EE5\u53CA\u4EE3\u7406/VPN \u8BBE\u7F6E\u3002",
  server: "\u670D\u52A1\u7AEF\u8FD4\u56DE 5xx\u3002\u8FD9\u662F\u5BF9\u65B9\u7684\u95EE\u9898\uFF0C\u7B49\u51E0\u5206\u949F\u518D\u8BD5\u3002",
  "bad-response": '\u670D\u52A1\u7AEF\u8FD4\u56DE\u4E86\u65E0\u6CD5\u89E3\u6790\u7684\u5185\u5BB9\u3002\u82E5\u63D0\u793A"\u53EA\u8F93\u51FA\u4E86\u601D\u8003\u8FC7\u7A0B"\uFF0C\u8BF7\u6362\u7528\u975E\u63A8\u7406\u6A21\u578B\uFF08\u5982 deepseek-chat\uFF09\u3002',
  truncated: "\u8F93\u51FA\u88AB token \u4E0A\u9650\u622A\u65AD\u3002\u8BF7\u8C03\u9AD8\u300C\u5355\u6BB5\u8F93\u51FA\u4E0A\u9650\u300D\uFF08\u5F53\u524D\u5EFA\u8BAE 8192\uFF09\uFF0C\u6216\u5148\u9009\u4E2D\u8F83\u77ED\u7684\u4E00\u6BB5\u518D\u7F8E\u5316\u3002",
  empty: "\u670D\u52A1\u7AEF\u8FD4\u56DE\u7A7A\u5185\u5BB9\u3002\u591A\u534A\u662F\u88AB\u9650\u6D41\u6216\u89E6\u53D1\u4E86\u5185\u5BB9\u5BA1\u6838\uFF0C\u7A0D\u540E\u91CD\u8BD5\u3002"
};
function rejectSummary(rejected, skipped = [], locate) {
  const lines = [];
  if (rejected.length > 0) {
    lines.push(`\u5171 ${rejected.length} \u4E2A\u5757\u672A\u901A\u8FC7\uFF0C\u6B63\u6587\u4FDD\u6301\u539F\u6837\uFF1A`, "");
    for (const r of rejected.slice(0, 40)) {
      lines.push(`\u5757#${r.blockIndex}${r.kind ? `\uFF3B${r.kind}\uFF3D` : ""}\uFF1A${r.reason}${locate?.(r.blockIndex) ?? ""}`);
    }
    if (rejected.length > 40) lines.push(`\u2026\u7B49\u5171 ${rejected.length} \u6761`);
    const kinds = [...new Set(rejected.map((r) => r.kind).filter(Boolean))];
    if (kinds.length > 0) {
      lines.push("", "\u8BE5\u600E\u4E48\u5904\u7406\uFF1A");
      for (const k of kinds) {
        lines.push(`  \xB7 ${KIND_ADVICE[k] ?? "\u539F\u56E0\u672A\u5206\u7C7B\uFF0C\u8BF7\u67E5\u770B diag.log\u3002"}`);
      }
    }
  } else {
    lines.push("\u6CA1\u6709\u6B63\u6587\u5757\u88AB\u771F\u6B63\u5904\u7406\u3002");
  }
  if (skipped.length > 0) {
    lines.push("", `\u53E6\u6709 ${skipped.length} \u4E2A\u5757\u672A\u53D1\u9001\uFF1A`);
    for (const s of skipped.slice(0, 20)) lines.push(`\u5757#${s.blockIndex}\uFF1A${s.reason}`);
  }
  return lines.join("\n");
}
var main_default = ColorFormatPlugin;
