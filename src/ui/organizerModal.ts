/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
// 文档整理小助手 · 执行前预览/确认弹窗
import * as obsidian from "obsidian";
import { planSummaryCounts } from "../organizer/core";

export const OrganizerPreviewModal = class extends obsidian.Modal {
  plan: Loose;
  localPlan: Loose;
  opts: Loose;
  aiEnabled: Loose = false;
  aiBusy: Loose = false;
  aiNote: Loose = "";

  constructor(app: Loose, plan: Loose, opts: Loose) {
    super(app);
    this.plan = plan;
    this.localPlan = plan;
    this.opts = opts || {};
  }

  onOpen() {
    this.modalEl?.addClass?.("cf-organizer-modal");
    this.render();
  }

  onClose() {
    this.contentEl?.empty?.();
  }

  render() {
    const el = this.contentEl;
    el.empty();
    el.addClass("cf-organizer-preview");
    const plan = this.plan;
    const counts = planSummaryCounts(plan);
    el.createEl("h3", { text: "文档整理小助手 · 一键整理" });
    el.createEl("p", { text: `目标：${plan.targetPath}` });
    el.createEl("p", {
      cls: "cf-organizer-summary",
      text: `拆分 ${counts.splitFiles} 个文件 / 生成 ${counts.chapters} 章；重命名 ${counts.renameFiles} 个；覆盖 ${counts.overwrote} 个；跳过 ${counts.skipped} 个；异常 ${counts.anomalies} 条。`,
    });
    if (!plan.validation?.ok) {
      el.createEl("p", { cls: "cf-organizer-error", text: "校验未通过：不会写入任何文件，也不会删除源文件。" });
      const ul = el.createEl("ul");
      for (const e of plan.validation?.errors || []) ul.createEl("li", { text: e });
    }
    if ((plan.operations || []).length === 0) {
      el.createEl("p", { text: "没有需要执行的整理操作。" });
    } else {
      const opsBox = el.createDiv({ cls: "cf-organizer-ops" });
      for (const op of plan.operations || []) {
        if (op.kind === "split") {
          opsBox.createEl("h4", { text: `拆分：${op.sourcePath}（${op.outputs.length} 章）` });
          const ul = opsBox.createEl("ul");
          for (const o of op.outputs) {
            const flags = [
              o.overwrite ? "覆盖已有文件" : "",
              o.aiAssist ? "AI 标题" : "",
              o.needsAiTitle ? "待人工确认标题" : "",
            ].filter(Boolean);
            ul.createEl("li", { text: `${o.path}${flags.length ? `（${flags.join("，")}）` : ""}` });
          }
        } else if (op.kind === "rename") {
          opsBox.createEl("h4", {
            text: `重命名：${op.sourcePath} → ${op.targetPath}${op.overwrite ? "（覆盖已有文件）" : ""}`,
          });
        }
      }
    }
    if ((plan.cleanup || null) && Object.values(plan.cleanup).some((n: Loose) => Number(n) > 0)) {
      const c = plan.cleanup;
      el.createEl("p", {
        cls: "cf-organizer-note",
        text: `模板残留清理：孤立数字 ${c.isolatedNumbers}、样式词 ${c.styleWords}、模板指令 ${c.templateInstructions}、时间戳 ${c.timestamps}、下载器页眉 ${c.downloaderHeaders}、分割装饰 ${c.separators}、frontmatter ${c.frontmatterLines} 行、版本标题 ${c.versionHeadings} 行。`,
      });
    }
    if ((plan.anomalies || []).length > 0) {
      el.createEl("p", { cls: "cf-organizer-note", text: "异常与说明：" });
      const ul = el.createEl("ul");
      for (const a of plan.anomalies) ul.createEl("li", { text: a });
    }
    if ((plan.skipped || []).length > 0) {
      el.createEl("p", { cls: "cf-organizer-note", text: "跳过：" });
      const ul = el.createEl("ul");
      for (const s of plan.skipped.slice(0, 80)) ul.createEl("li", { text: `${s.path}：${s.reason}` });
      if (plan.skipped.length > 80) ul.createEl("li", { text: `…等共 ${plan.skipped.length} 个` });
    }
    const backupDir = plan.settings?.backupDir || "";
    el.createEl("p", {
      cls: "cf-organizer-note",
      text: `删除或覆盖前会先备份源文件与将被覆盖的已有目标到：${backupDir}/<时间戳>/；整理完成后源文件移入 Obsidian 回收站；校验失败会整体回滚。`,
    });

    const tasks = plan.aiTasks || [];
    if (tasks.length > 0 || this.aiEnabled || plan.operations?.some((op: Loose) => op.aiUsed)) {
      const aiSetting = new obsidian.Setting(el)
        .setName("AI 辅助判断（仅规则不确定项）")
        .setDesc(
          this.opts.aiUnavailable
            ? `当前不可用：${this.opts.aiUnavailable}`
            : `发现 ${tasks.length} 处本地无法确定的标题缺失。默认不调用模型；勾选后才发送少量正文片段给已配置模型（需 API Key 与发送确认），结果先更新预览，确认后才写入。`
        );
      aiSetting.addToggle((t: Loose) => {
        t.setValue(Boolean(this.aiEnabled));
        if (this.opts.aiUnavailable || this.aiBusy) t.setDisabled?.(true);
        t.onChange(async (v: Loose) => {
          if (this.aiBusy) return;
          if (!v) {
            this.aiEnabled = false;
            this.plan = this.localPlan;
            this.aiNote = "";
            this.render();
            return;
          }
          this.aiBusy = true;
          this.aiNote = "正在请求 AI 辅助判断…";
          this.render();
          try {
            const nextPlan = await this.opts.onAiAssist(this.localPlan);
            this.plan = nextPlan;
            this.aiEnabled = true;
            this.aiNote = "已应用 AI 辅助结果（可在上方预览中核对）。";
          } catch (err: Loose) {
            this.plan = this.localPlan;
            this.aiEnabled = false;
            this.aiNote = `AI 辅助失败：${err?.message || String(err)}`;
            new obsidian.Notice(this.aiNote, 6e3);
          } finally {
            this.aiBusy = false;
            this.render();
          }
        });
      });
      if (this.aiNote) el.createEl("p", { cls: "cf-organizer-note", text: this.aiNote });
    }

    const actions = new obsidian.Setting(el);
    actions.addButton((b: Loose) => b.setButtonText("取消").onClick(() => this.close()));
    actions.addButton((b: Loose) => {
      b.setButtonText(this.aiBusy ? "请稍候…" : "确认执行").setCta();
      if (!plan.validation?.ok || (plan.operations || []).length === 0 || this.aiBusy) {
        b.setDisabled?.(true);
      }
      b.onClick(() => {
        if (!this.plan.validation?.ok || (this.plan.operations || []).length === 0 || this.aiBusy) return;
        const finalPlan = this.plan;
        this.close();
        void this.opts.onConfirm(finalPlan);
      });
    });
  }
};
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
