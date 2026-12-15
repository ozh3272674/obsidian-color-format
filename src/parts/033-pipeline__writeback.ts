// src/pipeline/writeback.ts
function headingSpaceInsertions(text) {
  // 标题行（# 开头）后紧跟非空正文行时，需要补一个空行（与 postProcess 的标题分段规则一致）。
  // 返回插入型 change：在标题行文本末尾插 "\n"，原换行符保留 → 形成空行分隔。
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
  // 标题行本身是保护区，不在任何正文块里；postProcess 的补空行只作用于整篇预览文本，
  // 这里把“标题后补空行”同步成编辑器插入 change，保证写回与预览一致。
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
