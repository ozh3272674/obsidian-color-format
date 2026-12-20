import { cleanHtmlResidue, compressBlankLines, indentFirstLine, mergeHardBreaks } from "./cleanup";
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
function isLocalOnlyPreset(preset: Loose) {
  return LOCAL_ONLY_PRESETS.has(preset);
}
function applyLocalPreset(text: Loose, preset: Loose) {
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

export { LOCAL_ONLY_PRESETS, isLocalOnlyPreset, applyLocalPreset };
