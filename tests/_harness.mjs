// 共用测试加载器：把构建产物 main.js 当作模块加载，并临时导出内部符号供回归测试调用。
// 仅测试用；不改产物文件本身（代码在内存字符串上追加导出）。

import Module from "node:module";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
export const root = path.resolve(here, "..");

export const obsidianStub = await import("./stubs/obsidian.mjs");
const cmStub = await import("./stubs/codemirror.mjs");

const originalLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === "obsidian") return obsidianStub;
  if (request.startsWith("@codemirror/")) return cmStub;
  return originalLoad.call(this, request, parent, isMain);
};

globalThis.document ??= {
  createElement: () => obsidianStub.elementStub(),
  body: obsidianStub.elementStub(),
};
globalThis.window ??= { setTimeout, clearTimeout };

/** 需要导出的内部符号清单（与 src/parts 中的顶层声明对应）。 */
export const INTERNAL_SYMBOLS = [
  "resolveTaskSection", "customSection", "mentionsFeature",
  "enabledTasks", "hasContext", "buildUserMessage", "assembleSystemPrompt", "rangeLabel",
  "mergeSettings", "pickModel", "pickTaskPrompts", "pickCollapsed", "numOr0", "pickRefreshMinutes", "toDiskShape",
  "availableCommands",
  "riskOf", "featureControl", "featurePromptControl", "featureWithPrompt", "buildLayout", "allControls", "getByPath", "setByPath", "optionsFor",
  "findCutPoint", "cutByBudget", "safeCut", "splitBlock", "chunkMaxChars", "completionBudget",
  "range", "isHoliday",
  "segmentText", "splitByLength", "chapterSpansOf", "beijingParts", "bandAt", "estimateCost", "estimateTimedCost", "costSymbol", "formatCost", "describeUsage",
  "localDay", "localMonth", "addToLedger", "ledgerEntries", "untimedUsage", "hasAnyEntry", "sanitizeLedger", "sanitizeEntries", "isRealDay", "nonNeg",
  "normalizeModelId", "findModelPrice", "describeTier",
  "isManualPriceSet", "toTokenPrice", "resolvePrice", "priceInBand", "bandOf", "summarizeCost", "currentBand", "describePricing",
  "redactKey", "checkApiKey", "fetchModels", "parseModels", "extractRows", "modelsUrl",
  "balanceUrl", "fetchBalance", "parseBalance", "numOr02", "currencySymbol", "formatBalance", "formatUpdatedAt",
  "pad", "stamp", "fmt", "diag", "errText",
  "describe", "readVersion",
  "isChapterTitle", "splitLines", "classifyLines",
  "slice", "assertTiling", "sliceStats",
  "maskInline", "unmask", "checkPlaceholders",
  "reflow",
  "isParticle", "particlePositions", "coreAfter", "revertParticleSubstitutions",
  "extractCoreChars", "isSubsequence", "similarity", "validatePreserved",
  "stripFencedBlocks", "count", "countParagraphBreaks", "countStructure", "diffStructure", "validateStructure", "describeDiffs",
  "prepare", "acceptModelOutput", "finalize", "attributeDocDiffs", "preflightReport", "selfCheck", "pct",
  "only", "resolveOneClick", "resolveFeatures", "singleFeature", "hasWork",
  "sleep", "endpoint", "chat", "usageOf", "fingerprint",
  "outputCandidates", "pickValidOutput",
  "minHitsFor", "isBreakAt", "nonWs", "splitByPunctGap", "reapplyPunctGaps",
  "acceptOptionsFor", "runPipeline",
  "headingSpaceInsertions", "buildBlockChanges", "applyTextChanges", "applyChanges",
  "isNumberChar", "isLetterChar", "isCombiningMark", "isUnitPrefix", "isWordChar", "scanWord", "newColorState", "pushSegment", "colorizeLine",
  "colorTxtPresetsOf", "highlightColorOf", "highlightColorByEmoji", "builtinId", "isHexColor", "resolveEffectivePalette", "pickPalette", "snapToHighlightColor", "hexToRgb", "pickSwitches", "sanitizePresetName", "pickPresets", "headingTextOf", "splitLines2", "toChineseNumber", "stripHeadingNumber", "newHeadingCounter", "headingPrefix", "stripOwnSpans", "stripHighlights", "stripWrapping", "feedFence", "scanProtectedLines", "headingLevelRange", "shiftHeadingLevels", "resetHeadingLevels", "hasChapterFamily", "looksLikeHeading", "splitChapterTitleDialogue", "splitChapterTitleAtEnd", "headingEditsToChanges", "annotateHeadingLines", "applyPaletteToMarkdown", "trimBlankEdges", "wrapHighlight", "mergeAdjacentHighlights", "unescapeHtml", "escapeHtml", "inlineSyntaxRanges", "colorizeToHtml", "wrapColoredTitle", "wrapColored", "colorizeWithSyntax",
  "chapterNote", "decideOutcome", "resolveCommitRange", "checkSelectionSpan",
  "obsidianFetcher", "readStoredKey", "writeStoredKey",
  "clampPercent", "isEditorHit", "splitForDiff", "diffLines", "buildHunks", "describeDiff", "foldUnchanged",
  "decodeHtmlEntities", "cleanHtmlResidue", "looksLikeVerse", "looksLikeStructuralLine", "mergeHardBreaks", "compressBlankLines", "normalizeHardBreakParagraphs", "indentFirstLine", "postProcess", "preProcess",
  "isLocalOnlyPreset", "applyLocalPreset",
  "pickPaletteState", "pickHeadingLevel", "pickHeadingStyle", "toPaletteDiskShape",
  "scrollableRange", "mapScrollTop", "registerScrollSync",
  "clockText", "presetOf", "runLocalFormat", "rejectSummary", "scanHighlights", "paintTextNode", "highlightPostProcessor", "lineDecorations", "buildSourceDecorations",
  "ReviewModal", "PreviewView", "ColorFormatPlugin", "FormatSettingTab", "StatusProgress", "FloatingBehavior", "PaletteStore", "ReportModal",
];

/** 加载 esbuild 生成的测试导出包（由 npm run build / pretest 产出）。 */
export function loadMain() {
  const filename = path.join(root, ".build", "test-exports.cjs");
  if (!fs.existsSync(filename)) {
    throw new Error("缺少 .build/test-exports.cjs，请先运行 npm run build（或直接 npm test）");
  }
  const src = fs.readFileSync(filename, "utf8");
  const mod = new Module(filename);
  mod.filename = filename;
  mod.paths = Module._nodeModulePaths(root);
  mod._compile(src, filename);
  return mod.exports;
}
