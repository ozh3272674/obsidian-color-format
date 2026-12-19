import * as obsidian from "obsidian";

var ReportModal = class extends obsidian.Modal {
  body: any;
  heading: any;
  constructor(app: any, heading: any, body: any) {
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
      (b: any) => b.setButtonText("\u590D\u5236").onClick(async () => {
        await navigator.clipboard.writeText(this.body);
      })
    ).addButton((b: any) => b.setButtonText("\u5173\u95ED").setCta().onClick(() => this.close()));
  }
  onClose() {
    this.contentEl.empty();
  }
};

export { ReportModal };
