/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
function scrollableRange(port: Loose) {
  return Math.max(0, port.scrollHeight - port.clientHeight);
}
function mapScrollTop(top: Loose, source: Loose, target: Loose) {
  const sourceRange = scrollableRange(source);
  const targetRange = scrollableRange(target);
  if (sourceRange <= 0 || targetRange <= 0) return 0;
  if (top <= 0) return 0;
  if (Math.abs(top - sourceRange) < 2) return targetRange;
  return Math.round(top / sourceRange * targetRange);
}
function registerScrollSync(editor: Loose, preview: Loose) {
  let expectedEditor: Loose = null;
  let expectedPreview: Loose = null;
  let frame: Loose = null;
  let pending: Loose = null;
  const consume = (value: Loose, expected: Loose) => {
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
  const schedule = (which: Loose) => {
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

export { scrollableRange, mapScrollTop, registerScrollSync };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument -- 恢复规则检查 */
