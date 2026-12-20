/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
let COMMAND_TABLE = [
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
let MAX_STAGE = 1;
function availableCommands(maxStage: Loose = 0, isEnabled?: Loose) {
  return COMMAND_TABLE.filter(
    (c: Loose) => c.stage <= maxStage && c.handler !== "none" && (isEnabled ? isEnabled(c.id) : true)
  );
}

export { COMMAND_TABLE, MAX_STAGE, availableCommands };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-call -- 恢复规则检查 */
