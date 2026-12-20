/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import * as obsidian from "obsidian";

let ReportModal = class extends obsidian.Modal {
  body: Loose;
  heading: Loose;
  constructor(app: Loose, heading: Loose, body: Loose) {
    super(app);
    this.heading = heading;
    this.body = body;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.addClass("cf-report");
    contentEl.createEl("h3", { text: this.heading });
    contentEl.createEl("pre", { text: this.body, cls: "cf-report__body" });
    new obsidian.Setting(contentEl).addButton(
      (b: Loose) => b.setButtonText("\u590D\u5236").onClick(async () => {
        try {
          if (typeof navigator === "undefined" || !navigator.clipboard || typeof navigator.clipboard.writeText !== "function") {
            throw new Error("\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u526A\u8D34\u677F");
          }
          await navigator.clipboard.writeText(this.body);
          new obsidian.Notice("\u5DF2\u590D\u5236\u62A5\u544A\u5185\u5BB9");
        } catch (e: Loose) {
          // B-43：剪贴板权限被拒/无安全上下文时给出提示，不再静默无反应。
          new obsidian.Notice(`\u590D\u5236\u5931\u8D25\uFF1A${e instanceof Error ? e.message : String(e)}`);
        }
      })
    ).addButton((b: Loose) => b.setButtonText("\u5173\u95ED").setCta().onClick(() => this.close()));
  }
  onClose() {
    this.contentEl.empty();
  }
};

export { ReportModal };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
