/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { MD_HIGHLIGHT_COLORS } from "./readerPalette";
import * as CMState from "@codemirror/state";
import * as CMView from "@codemirror/view";

let CLASS_OF_EMOJI = new Map(
  MD_HIGHLIGHT_COLORS.map((hc: Loose) => [hc.emoji, hc.id])
);
let HIGHLIGHT_LINE_RE = /==[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/u;
function scanHighlights(line: Loose) {
  const hits: Loose[] = [];
  const chars = Array.from(line);
  const codeUnits = chars.map((c: Loose) => c.length);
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
function paintTextNode(node: Loose) {
  const text = node.nodeValue ?? "";
  if (!HIGHLIGHT_LINE_RE.test(text)) return;
  const hits = scanHighlights(text);
  if (hits.length === 0) return;
  const doc = node.ownerDocument;
  const frag = doc.createDocumentFragment();
  let cursor = 0;
  for (const hit of hits) {
    // B-17：scanHighlights 的 openStart/closeStart 是 UTF-16 偏移，必须用 text.slice 而非码点数组切片。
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
let SKIP_PARENT = /* @__PURE__ */ new Set([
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
function highlightPostProcessor(el: Loose) {
  const walker = el.ownerDocument.createTreeWalker(
    el,
    4
    /* NodeFilter.SHOW_TEXT */
  );
  const targets: Loose[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const parent = n.parentElement;
    if (!parent || SKIP_PARENT.has(parent.tagName)) continue;
    if (parent.closest(".cf-skip-hl")) continue;
    if (!HIGHLIGHT_LINE_RE.test(n.nodeValue ?? "")) continue;
    targets.push(n);
  }
  for (const t of targets) paintTextNode(t);
}
function lineDecorations(pos: Loose, hits: Loose) {
  const decos: Loose[] = [];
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
function buildSourceDecorations(view: Loose) {
  const builder = new CMState.RangeSetBuilder();
  const decos: Loose[] = [];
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
  decos.sort((a: Loose, b: Loose) => a.from - b.from || a.value.startSide - b.value.startSide);
  for (const d of decos) builder.add(d.from, d.to, d.value);
  return builder.finish();
}
let highlightEditorExtension = CMView.ViewPlugin.fromClass(
  class {
    decorations: Loose;
    constructor(view: Loose) {
      this.decorations = buildSourceDecorations(view);
    }
    update(update: Loose) {
      if (update.docChanged || update.viewportChanged) {
        this.decorations = buildSourceDecorations(update.view);
      }
    }
  },
  {
    decorations: (v: Loose) => v.decorations
  }
);

export { CLASS_OF_EMOJI, HIGHLIGHT_LINE_RE, scanHighlights, paintTextNode, SKIP_PARENT, highlightPostProcessor, lineDecorations, buildSourceDecorations, highlightEditorExtension };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
