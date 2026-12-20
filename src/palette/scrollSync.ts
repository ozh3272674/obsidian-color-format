function scrollableRange(port: any) {
  return Math.max(0, port.scrollHeight - port.clientHeight);
}
function mapScrollTop(top: any, source: any, target: any) {
  const sourceRange = scrollableRange(source);
  const targetRange = scrollableRange(target);
  if (sourceRange <= 0 || targetRange <= 0) return 0;
  if (top <= 0) return 0;
  if (Math.abs(top - sourceRange) < 2) return targetRange;
  return Math.round(top / sourceRange * targetRange);
}
function registerScrollSync(editor: any, preview: any) {
  let expectedEditor: any = null;
  let expectedPreview: any = null;
  let frame: any = null;
  let pending: any = null;
  const consume = (value: any, expected: any) => {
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
  const schedule = (which: any) => {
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
