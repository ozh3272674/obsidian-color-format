/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import * as obsidian from "obsidian";

function clampPercent(v: Loose) {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(100, v));
}
function isEditorHit(target: Loose) {
  const el = target;
  if (!el || typeof el.closest !== "function") return false;
  return el.closest(".cm-editor") !== null || el.closest(".markdown-source-view") !== null;
}
let FloatingBehavior = class {
  modal: Loose;
  opts: Loose;
  dragging: Loose = false;
  dragOffset: Loose = { x: 0, y: 0 };
  dimmed: Loose = false;
  headerEl: Loose = null;
  /** 用于移除全局监听 */
  cleanups: Loose = [];
  constructor(modal: Loose, opts: Loose) {
    this.modal = modal;
    this.opts = opts;
  }
  /** 在 onOpen 里调用。返回的清理函数在 onClose 里必须调用 */
  install() {
    const modalEl = this.modal.modalEl;
    const containerEl = this.modal.containerEl;
    containerEl.addClass("cf-find-container");
    modalEl.addClass("cf-find-dialog");
    const bg = containerEl.querySelector(".modal-bg");
    if (bg) {
      bg.addClass("cf-find-backdrop");
      const swallow = (e: Loose) => {
        e.stopPropagation();
        this.setDimmed(true);
      };
      bg.addEventListener("click", swallow, true);
      this.cleanups.push(() => bg.removeEventListener("click", swallow, true));
    }
    const modalAsAny = this.modal;
    modalAsAny.onClickOutside = () => {
    };
    this.makeDraggable(modalEl);
    const onDocPointerDown = (e: Loose) => {
      const inside = modalEl.contains(e.target);
      if (inside) {
        this.setDimmed(false);
        return;
      }
      if (isEditorHit(e.target) || !inside) this.setDimmed(true);
    };
    activeDocument.addEventListener("pointerdown", onDocPointerDown, true);
    this.cleanups.push(
      () => activeDocument.removeEventListener("pointerdown", onDocPointerDown, true)
    );
    const onBgDown = () => this.setDimmed(true);
    bg?.addEventListener("pointerdown", onBgDown);
    this.cleanups.push(() => bg?.removeEventListener("pointerdown", onBgDown));
    this.mountOpacitySlider();
    this.mountCloseButton();
    const saved = this.opts.getPosition?.();
    if (saved) this.placeAt(saved.x, saved.y);
    this.setDimmed(false);
  }
  /** 在 onClose 里调用，摘掉所有全局监听 */
  dispose() {
    for (const fn of this.cleanups) fn();
    this.cleanups = [];
  }
  // ---------------- 拖动 ----------------
  makeDraggable(modalEl: Loose) {
    const handle = modalEl.querySelector(".modal-header") ?? modalEl.querySelector(".modal-title");
    if (!handle) return;
    this.headerEl = handle;
    handle.addClass("cf-find__handle");
    handle.title = "\u6309\u4F4F\u62D6\u52A8";
    const onDown = (e: Loose) => {
      if (e.button !== 0) return;
      const t = e.target;
      if (t?.closest("input, button, select, textarea, .cf-find__opacity")) return;
      const rect = modalEl.getBoundingClientRect();
      this.placeAt(rect.left, rect.top);
      this.dragging = true;
      this.dragOffset = { x: e.clientX - rect.left, y: e.clientY - rect.top };
      this.setDimmed(false);
      modalEl.addClass("cf-find--dragging");
      handle.setPointerCapture?.(e.pointerId);
      e.preventDefault();
    };
    const onMove = (e: Loose) => {
      if (!this.dragging) return;
      const x = e.clientX - this.dragOffset.x;
      const y = e.clientY - this.dragOffset.y;
      this.placeAt(x, y);
      e.preventDefault();
    };
    const onUp = (e: Loose) => {
      if (!this.dragging) return;
      this.dragging = false;
      modalEl.removeClass("cf-find--dragging");
      handle.releasePointerCapture?.(e.pointerId);
      const rect = modalEl.getBoundingClientRect();
      this.opts.setPosition?.({ x: rect.left, y: rect.top });
    };
    handle.addEventListener("pointerdown", onDown);
    activeDocument.addEventListener("pointermove", onMove);
    activeDocument.addEventListener("pointerup", onUp);
    this.cleanups.push(() => {
      handle.removeEventListener("pointerdown", onDown);
      activeDocument.removeEventListener("pointermove", onMove);
      activeDocument.removeEventListener("pointerup", onUp);
      handle.removeClass("cf-find__handle");
    });
  }
  /** 把浮层钉在指定位置。会先转成 fixed 定位，脱离 Modal 的居中布局 */
  placeAt(x: Loose, y: Loose) {
    const el = this.modal.modalEl;
    const vw = Number.isFinite(window.innerWidth) ? window.innerWidth : 0;
    const vh = Number.isFinite(window.innerHeight) ? window.innerHeight : 0;
    const rect = el.getBoundingClientRect();
    const clampedX = vw > 0 ? Math.max(0, Math.min(x, Math.max(0, vw - rect.width))) : Math.max(0, x);
    const clampedY = vh > 0 ? Math.max(0, Math.min(y, Math.max(0, vh - rect.height))) : Math.max(0, y);
    el.classList.add("is-placed");
    el.setCssProps({
      "--cf-find-left": `${clampedX}px`,
      "--cf-find-top": `${clampedY}px`,
      "--cf-find-max-height": `calc(100vh - ${clampedY + 8}px)`
    });
  }
  // ---------------- 透明度 ----------------
  setDimmed(on: Loose) {
    if (this.dragging && on) return;
    this.dimmed = on;
    const t = clampPercent(this.opts.getOpacity());
    const el = this.modal.modalEl;
    if (!on || t === 0) {
      el.classList.remove("cf-find--dimmed");
      return;
    }
    el.setCssProps({ "--cf-find-opacity": String(1 - t / 100) });
    el.classList.add("cf-find--dimmed");
  }
  /**
   * 需求 5：右上角关闭按钮。
   *
   * 放在标题栏（与滑块同一行），用 setIcon 复用 Obsidian 内置图标，
   * 不自绘 ✕ 字符——图标随主题着色，深色主题下不会变成黑点。
   */
  mountCloseButton() {
    if (!this.opts.onRequestClose) return;
    const host = this.headerEl;
    if (!host) return;
    if (host.querySelector(".cf-float-close")) return;
    const btn = host.createDiv({ cls: "cf-float-close" });
    btn.setAttribute("role", "button");
    btn.setAttribute("aria-label", "\u5173\u95ED");
    btn.title = "\u5173\u95ED";
    (0, obsidian.setIcon)(btn, "x");
    const onDown = (e: Loose) => {
      e.stopPropagation();
      e.preventDefault();
      this.opts.onRequestClose?.();
    };
    btn.addEventListener("pointerdown", onDown);
    this.cleanups.push(() => {
      btn.removeEventListener("pointerdown", onDown);
      btn.remove();
    });
  }
  /** 需求 3：滑块放在标题栏右侧，不挤占内容区 */
  mountOpacitySlider() {
    if (!this.headerEl) return;
    if (this.headerEl.querySelector(".cf-find__opacity")) return;
    const wrap = this.headerEl.createDiv({ cls: "cf-find__opacity" });
    const label = wrap.createSpan({ cls: "cf-find__opacity-label", text: "\u900F\u660E\u5EA6" });
    label.title = "\u70B9\u51FB\u6587\u6863\u65F6\u7684\u900F\u660E\u5EA6\uFF1A0% \u5B8C\u5168\u4E0D\u900F\u660E\uFF0C100% \u5B8C\u5168\u900F\u660E";
    const slider = wrap.createEl("input", { cls: "cf-find__opacity-slider" });
    slider.type = "range";
    slider.min = "0";
    slider.max = "100";
    slider.step = "5";
    slider.value = String(this.opts.getOpacity());
    const readout = wrap.createSpan({
      cls: "cf-find__opacity-value",
      text: `${slider.value}%`
    });
    slider.addEventListener("input", () => {
      const v = Number(slider.value);
      readout.textContent = `${v}%`;
      this.opts.setOpacity(v);
      if (this.dimmed) this.setDimmed(true);
    });
  }
};

export { clampPercent, isEditorHit, FloatingBehavior };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
