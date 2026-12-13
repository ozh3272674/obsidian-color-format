// src/ui/reportModal.ts
var import_obsidian3 = require("obsidian");
var ReportModal = class extends import_obsidian3.Modal {
  body;
  heading;
  constructor(app, heading, body) {
    super(app);
    this.heading = heading;
    this.body = body;
  }
  onOpen() {
    const { contentEl } = this;
    contentEl.addClass("cf-report");
    contentEl.createEl("h3", { text: this.heading });
    contentEl.createEl("pre", { text: this.body, cls: "cf-report__body" });
    new import_obsidian3.Setting(contentEl).addButton(
      (b) => b.setButtonText("\u590D\u5236").onClick(async () => {
        await navigator.clipboard.writeText(this.body);
      })
    ).addButton((b) => b.setButtonText("\u5173\u95ED").setCta().onClick(() => this.close()));
  }
  onClose() {
    this.contentEl.empty();
  }
};
