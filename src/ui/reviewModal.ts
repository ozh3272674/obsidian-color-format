/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { describeDiff, diffLines, foldUnchanged } from "../pipeline/diff";
import { FloatingBehavior } from "./floatingBehavior";
import * as obsidian from "obsidian";

let ReviewModal = class extends obsidian.Modal {
  payload: Loose;
  onApply: Loose;
  /** 视图状态：空白差异与折叠未更改 */
  ignoreWhitespace: Loose = false;
  folded: Loose = true;
  cursor: Loose = 0;
  diff: Loose;
  bodyEl: Loose = null;
  summaryEl: Loose = null;
  /** 「第几处 / 共几处」的位置指示 */
  posEl: Loose = null;
  /** 悬浮行为：拖动、失焦半透明、滚轮穿透 */
  behavior: Loose = null;
  /** 点正文后的透明度（0=不透明，100=全透明）。可拖滑块调整 */
  dimOpacity: Loose = 40;
  /**
   * 2026-12-10：删掉第 4 个参数 `onContinue`（原「继续美化」回调）。
   * 按钮与回调一起下线——只删按钮留着参数，会变成「传了没人用」的死参数，
   * 调用点也还在为它拼一个空函数。
   */
  constructor(app: Loose, payload: Loose, onApply: Loose) {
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
      setOpacity: (v: Loose) => {
        this.dimOpacity = v;
      },
      // 右上角关闭按钮：与「取消」同一语义（都不写回），
      // 复用 close() 而不是自己写关闭流程，保证 onClose 的清理逻辑只有一份。
      onRequestClose: () => this.close()
    });
    this.behavior.install();
    this.renderHeader();
    this.bodyEl = contentEl.createDiv({ cls: "cf-review__diff" });
    const buttons = new obsidian.Setting(contentEl).addButton((b: Loose) => b.setButtonText("\u53D6\u6D88").onClick(() => this.close()));
    buttons.addButton(
      (b: Loose) => b.setButtonText(this.payload.partial ? "\u5E94\u7528\u5DF2\u5B8C\u6210\u90E8\u5206" : "\u5E94\u7528").setCta().onClick(() => {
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
        text: "本次为中止后的部分结果：只包含已完成的块，其余段落保持原样。未点击「应用已完成部分」前不会写入任何修改；关闭窗口或点「取消」会丢弃本次结果。"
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
    const mkToggle = (label: Loose, tip: Loose, initial: Loose, onChange: Loose) => {
      const row = views.createDiv({ cls: "cf-review__viewtoggle" });
      const labelEl = row.createSpan({ cls: "cf-review__viewlabel", text: label });
      const wrapEl = row.createDiv({ cls: "cf-review__viewswitch" });
      let current = initial;
      let toggle: Loose = null;
      new obsidian.Setting(wrapEl).addToggle((t: Loose) => {
        toggle = t;
        t.setTooltip(tip).setValue(initial).onChange((v: Loose) => {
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
          const next = !current;
          toggle.setValue(next);
          current = next;
          onChange(next);
        }
      };
      labelEl.addClass("cf-review__viewlabel--clickable");
      labelEl.setAttribute("role", "button");
      labelEl.setAttribute("tabindex", "0");
      labelEl.setAttribute("title", "点击切换");
      labelEl.addEventListener("click", (e: Loose) => {
        e.preventDefault();
        toggleNow();
      });
      labelEl.addEventListener("keydown", (e: Loose) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggleNow();
        }
      });
    };
    mkToggle("\u5FFD\u7565\u7A7A\u767D\u5DEE\u5F02", "\u628A\u53EA\u5DEE\u7A7A\u767D\u7684\u884C\u89C6\u4E3A\u76F8\u540C", this.ignoreWhitespace, (v: Loose) => {
      this.ignoreWhitespace = v;
      this.rediff();
    });
    mkToggle("\u6298\u53E0\u672A\u66F4\u6539", "\u6298\u53E0\u6CA1\u6709\u53D8\u5316\u7684\u884C\uFF0C\u53EA\u770B\u5DEE\u5F02\u9644\u8FD1", this.folded, (v: Loose) => {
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
    btns.forEach((b: Loose) => {
      b.disabled = n === 0;
    });
  }
  jump(delta: Loose) {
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
    this.bodyEl.querySelectorAll(".cf-review__line--focus").forEach((n: Loose) => n.removeClass("cf-review__line--focus"));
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
  renderLine(line: Loose, hunk: Loose) {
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

export { ReviewModal };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
