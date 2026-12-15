// src/pipeline/writeback.ts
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
