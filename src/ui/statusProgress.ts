/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { describeUsage } from "../pipeline/segment";
let StatusProgress = class {
  el: Loose = null;
  opts: Loose;
  running: Loose = false;
  stopped: Loose = false;
  done: Loose = 0;
  total: Loose = 0;
  usage: Loose = { input: 0, cachedInput: 0, output: 0 };
  /** 当前阶段的说明（render 会保留它，不再被覆盖） */
  currentLabel: Loose = null;
  /** 进度文本节点与停止按钮 */
  labelEl: Loose = null;
  barEl: Loose = null;
  fillEl: Loose = null;
  stopEl: Loose = null;
  constructor(opts: Loose) {
    this.opts = opts;
  }
  /** 在 onload 里调用一次；传入 addStatusBarItem() 返回的元素 */
  mount(el: Loose) {
    this.el = el;
    el.addClass("cf-status");
    el.addClass("cf-progress");
    el.setAttribute("aria-label", "AI \u4E00\u952E\u7F8E\u5316 \xB7 \u8FDB\u5EA6");
    this.labelEl = el.createSpan({ cls: "cf-status__label" });
    this.barEl = el.createSpan({ cls: "cf-status__bar" });
    this.fillEl = this.barEl.createSpan({ cls: "cf-status__fill" });
    this.stopEl = el.createSpan({ cls: "cf-status__stop", text: "\u505C\u6B62" });
    this.stopEl.setAttribute("role", "button");
    this.stopEl.setAttribute("aria-label", "\u505C\u6B62\u7F8E\u5316");
    this.stopEl.addEventListener("click", (e: Loose) => {
      e.stopPropagation();
      this.requestStop();
    });
    el.addEventListener("click", () => {
      if (this.running) this.requestStop();
    });
  }
  /** 当前是否有任务在跑（供 main 判断「重复点击」要不要拦） */
  isRunning() {
    return this.running;
  }
  /** 是否已被用户请求停止 */
  shouldAbort() {
    return this.stopped;
  }
  /** 开始一次任务 */
  begin(total: Loose) {
    this.running = true;
    this.stopped = false;
    this.done = 0;
    this.total = Math.max(1, total);
    this.currentLabel = null;
    this.usage = { input: 0, cachedInput: 0, output: 0 };
    if (this.el) this.el.addClass("is-running");
    this.render();
  }
  /** 修正总段数（runPipeline 内部按实际块算出，可能与预估值不同） */
  setTotal(total: Loose) {
    if (total > 0) this.total = total;
    this.render();
  }
  /**
   * 报告「正在进行的动作」，但不推进进度计数。
   *
   * 用途：请求发出前调用。失败重试时 `done` 不动，光看数字像卡死；
   * 这里显示「块#0 第2/11段（第1次尝试）」，用户能确认程序还在工作。
   */
  note(info: Loose) {
    if (!this.running) return;
    const { blockIndex, chunkIndex, chunkCount, attempt, retryReason } = info;
    const part = chunkCount > 1 ? `${chunkIndex + 1}/${chunkCount}\u6BB5` : "";
    const retry = attempt > 1 ? `\uFF08\u91CD\u8BD5 ${attempt - 1}${retryReason ? `\uFF1A${retryReason}` : ""}\uFF09` : "";
    this.currentLabel = `\u5757#${blockIndex}${part ? ` ${part}` : ""}${retry}`;
    this.render();
  }
  /** 推进一段 */
  step(label: Loose, usageDelta: Loose) {
    this.done++;
    if (usageDelta) {
      this.usage = {
        input: this.usage.input + usageDelta.input,
        cachedInput: this.usage.cachedInput + usageDelta.cachedInput,
        output: this.usage.output + usageDelta.output
      };
    }
    if (label) this.currentLabel = label;
    this.render();
  }
  /** 结束：收起进度条。不弹提示——结论由调用方统一给 */
  finish() {
    this.running = false;
    this.stopped = false;
    if (this.el) this.el.removeClass("is-running");
    if (this.fillEl) this.fillEl.setCssProps({ "--cf-fill": "0%" });
  }
  /** 用户请求停止 */
  requestStop() {
    if (!this.running || this.stopped) return;
    this.stopped = true;
    if (this.labelEl) this.labelEl.setText("\u6B63\u5728\u505C\u6B62\u2026");
    if (this.stopEl) {
      this.stopEl.setText("\u505C\u6B62\u4E2D");
      this.stopEl.setAttribute("aria-disabled", "true");
    }
    this.opts.onStop();
  }
  render() {
    if (!this.running) return;
    const pct2 = this.total > 0 ? Math.min(100, Math.round(this.done / this.total * 100)) : 0;
    if (this.fillEl) this.fillEl.setCssProps({ "--cf-fill": `${pct2}%` });
    if (this.labelEl) {
      const usageText = this.describeUsageShort();
      const base = `\u7F8E\u5316 ${this.done}/${this.total}`;
      const stage = this.currentLabel ? `${this.currentLabel} \xB7 ` : "";
      this.labelEl.setText(`${stage}${base}${usageText ? ` \xB7 ${usageText}` : ""}`);
      this.el?.setAttribute(
        "aria-label",
        `${stage}${base}${usageText ? `\uFF0C${usageText}` : ""}\uFF0C\u70B9\u51FB\u505C\u6B62`
      );
    }
  }
  describeUsageShort() {
    const u = this.usage;
    if (u.input + u.cachedInput + u.output === 0) return "";
    const price = typeof this.opts.price === "function" ? this.opts.price() : this.opts.price;
    return describeUsage(u, price);
  }
};

export { StatusProgress };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
