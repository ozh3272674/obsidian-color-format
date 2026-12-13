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
