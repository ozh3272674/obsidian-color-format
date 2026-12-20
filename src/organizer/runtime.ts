/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
// 文档整理小助手 · Obsidian 运行时胶水（菜单、Vault/备份 IO、AI 可用性、报告）
import * as obsidian from "obsidian";
import { diag, errText } from "../debug/diag";
import { ReportModal } from "../ui/reportModal";
import { OrganizerPreviewModal } from "../ui/organizerModal";
import {
  DEFAULT_ORGANIZER_BACKUP_DIR,
  ORGANIZER_BACKUP_MANIFEST_NAME,
  formatOrganizerReport,
  isFileExplorerMenuSource,
  planOrganizer,
} from "./core";
import { executeOrganizerPlan } from "./executor";
import { runOrganizerAiAssist } from "./ai";

function normalizeVaultPath(value: Loose) {
  return String(value ?? "")
    .replace(/\\/g, "/")
    .split("/")
    .filter((seg: string) => seg && seg !== ".")
    .join("/");
}
function hasParentSegment(rel: string) {
  return rel.split("/").some((seg: string) => seg === "..");
}
function isAbsoluteInput(value: string) {
  return /^[A-Za-z]:\//.test(value) || value.startsWith("/") || value.startsWith("~");
}

function pad2(n: Loose) {
  return String(n).padStart(2, "0");
}
function timestamp() {
  const d = new Date();
  return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}-${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}-${String(d.getMilliseconds()).padStart(3, "0")}`;
}

function isFolderTarget(target: Loose) {
  return target instanceof obsidian.TFolder || Array.isArray(target?.children);
}

function isOrganizerDesktop() {
  return !(obsidian.Platform && obsidian.Platform.isDesktopApp === false);
}

export function registerOrganizerFileMenu(plugin: Loose) {
  if (!isOrganizerDesktop()) return;
  plugin.registerEvent(
    plugin.app.workspace.on("file-menu", (menu: Loose, file: Loose, source: Loose) => {
      if (!isFileExplorerMenuSource(source)) return;
      const isFile = file instanceof obsidian.TFile;
      const isFolder = file instanceof obsidian.TFolder || Array.isArray(file?.children);
      if (!isFile && !isFolder) return;
      if (isFile && file.extension !== "md") return;
      menu.addItem((item: Loose) =>
        item
          .setTitle("一键整理")
          .setIcon("folder-tree")
          .onClick(() => {
            void runOrganizerForTarget(plugin, file);
          })
      );
    })
  );
  diag("organizer: 文件栏右键菜单已注册", {});
}

function defaultOrganizerSettings(plugin: Loose) {
  return Object.assign(
    { previewBeforeApply: true, recursive: true, backupDir: DEFAULT_ORGANIZER_BACKUP_DIR },
    plugin.settings?.docOrganizer || {}
  );
}

async function collectSources(app: Loose, target: Loose, settings: Loose) {
  const file = target;
  const folderTarget = isFolderTarget(target);
  const allFiles = app.vault.getFiles ? app.vault.getFiles() : app.vault.getMarkdownFiles ? app.vault.getMarkdownFiles() : [];
  const existingPaths = allFiles.map((f: Loose) => f.path);
  if (!folderTarget) {
    if (!file || file.extension !== "md") throw new Error("只能整理 Markdown（.md）文档");
    const bytes = await app.vault.readBinary(file);
    return {
      targetPath: file.path,
      isFolder: false,
      files: [{ path: file.path, bytes }],
      existingPaths,
    };
  }
  const folderPath = String(file.path || "").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  // 文档整理（桌面端设置页仍保留），所有写入走 Obsidian Vault 适配器，不直接访问文件系统。
  const configDir = String(app?.vault?.configDir || "").replace(/\\/g, "/").replace(/\/+$/, "");
  const backupDir = String(settings.backupDir || "").replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  const backupIsRelative = backupDir && !/^[A-Za-z]:\//.test(backupDir) && !backupDir.startsWith("/");
  const mdFiles = (app.vault.getMarkdownFiles ? app.vault.getMarkdownFiles() : allFiles).filter((f: Loose) => {
    const p = String(f.path).replace(/\\/g, "/");
    if (folderPath && !p.startsWith(folderPath + "/")) return false;
    if (settings.recursive === false && folderPath) {
      const rel = p.slice(folderPath.length + 1);
      if (rel.includes("/")) return false;
    }
    if (backupIsRelative && (p === backupDir || p.startsWith(backupDir + "/"))) return false;
    if (configDir && p.startsWith(configDir + "/")) return false;
    return /\.md$/i.test(p);
  });
  const files: Loose[] = [];
  for (const f of mdFiles) {
    const bytes = await app.vault.readBinary(f);
    files.push({ path: f.path, bytes });
  }
  return {
    targetPath: folderPath || "/",
    isFolder: true,
    files,
    existingPaths,
  };
}

function createVaultOrganizerIO(plugin: Loose) {
  const app = plugin.app;
  const adapter = app?.vault?.adapter;
  if (!adapter || typeof adapter.writeBinary !== "function") {
    throw new Error("当前环境不支持 Vault 文件系统适配器");
  }
  const organizerSettings = defaultOrganizerSettings(plugin);
  const rawBackupSetting = String(organizerSettings.backupDir || DEFAULT_ORGANIZER_BACKUP_DIR).trim() || DEFAULT_ORGANIZER_BACKUP_DIR;
  // 双保险：即使绕过设置合并直接调用运行时，也不允许库外绝对路径或把备份写进 .obsidian/plugins。
  const rawNormalized = rawBackupSetting.replace(/\\/g, "/");
  const normalizedBackup = normalizeVaultPath(rawNormalized);
  const backupSetting =
    isAbsoluteInput(rawNormalized) ||
    !normalizedBackup ||
    hasParentSegment(normalizedBackup) ||
    /(^|\/)\.obsidian\/plugins(\/|$)/i.test(rawNormalized)
      ? DEFAULT_ORGANIZER_BACKUP_DIR
      : normalizedBackup;

  function resolveBackupRoot() {
    return backupSetting;
  }
  function resolveTempRoot() {
    // 临时目录也放在库内备份目录下（与备份同属 _backups/doc-organizer/.tmp）
    return normalizeVaultPath(`${DEFAULT_ORGANIZER_BACKUP_DIR}/.tmp`);
  }
  function toBytes(input: Loose) {
    if (input instanceof Uint8Array) return input;
    if (input instanceof ArrayBuffer) return new Uint8Array(input);
    if (ArrayBuffer.isView(input)) return new Uint8Array(input.buffer, input.byteOffset, input.byteLength);
    return new Uint8Array(input || []);
  }
  function toArrayBuffer(input: Loose) {
    const bytes = toBytes(input);
    return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength);
  }
  function toText(bytes: Loose) {
    return new TextDecoder("utf-8").decode(toBytes(bytes));
  }
  async function ensureAdapterFolder(pathValue: string) {
    const rel = normalizeVaultPath(pathValue);
    if (!rel) return;
    if (hasParentSegment(rel)) throw new Error(`非法目录路径：${pathValue}`);
    const parts = rel.split("/");
    let cur = "";
    for (const part of parts) {
      cur = cur ? `${cur}/${part}` : part;
      try {
        if (await adapter.exists(cur)) continue;
        await adapter.mkdir(cur);
      } catch (e: Loose) {
        let exists = false;
        try {
          exists = Boolean(await adapter.exists(cur));
        } catch {
          exists = false;
        }
        if (!exists) throw e;
      }
    }
  }
  async function ensureParentFolder(filePath: string) {
    const dir = filePath.replace(/\\/g, "/").split("/").slice(0, -1).join("/");
    if (!dir) return;
    const parts = dir.split("/").filter(Boolean);
    let cur = "";
    for (const part of parts) {
      cur = cur ? `${cur}/${part}` : part;
      if (app.vault.getAbstractFileByPath(cur)) continue;
      try {
        await app.vault.createFolder(cur);
      } catch (e: Loose) {
        if (!app.vault.getAbstractFileByPath(cur)) throw e;
      }
    }
  }
  return {
    async exists(p: string) {
      const hit = app.vault.getAbstractFileByPath(p);
      if (hit) return true;
      if (app.vault.adapter?.exists) {
        try {
          return Boolean(await app.vault.adapter.exists(p));
        } catch {
          return false;
        }
      }
      return false;
    },
    async readBytes(p: string) {
      const hit = app.vault.getAbstractFileByPath(p);
      if (hit instanceof obsidian.TFile) {
        return new Uint8Array(await app.vault.readBinary(hit));
      }
      if (app.vault.adapter?.readBinary) {
        return new Uint8Array(await app.vault.adapter.readBinary(p));
      }
      throw new Error(`读取失败：${p}`);
    },
    async writeFile(p: string, bytes: Loose) {
      const text = toText(bytes);
      const hit = app.vault.getAbstractFileByPath(p);
      if (hit instanceof obsidian.TFile) {
        await app.vault.modify(hit, text);
        return;
      }
      await ensureParentFolder(p);
      await app.vault.create(p, text);
    },
    async trash(p: string) {
      const hit = app.vault.getAbstractFileByPath(p);
      if (!hit) return;
      if (app.fileManager?.trashFile) {
        await app.fileManager.trashFile(hit);
        return;
      }
      // B-06/B-39：旧版 Obsidian 无 trashFile 时禁止回退 vault.delete（会不可恢复硬删除）。
      throw new Error(`无法移入回收站：${p}（当前环境不支持 FileManager.trashFile）`);
    },
    async backupFiles(entries: Loose[]) {
      const root = resolveBackupRoot();
      await ensureAdapterFolder(root);
      let dir = `${root}/${timestamp()}`;
      let n = 2;
      while (await adapter.exists(dir)) {
        dir = `${root}/${timestamp()}-${n}`;
        n += 1;
      }
      await ensureAdapterFolder(dir);
      const manifest: Loose[] = [];
      for (const entry of entries) {
        const rel = normalizeVaultPath(entry.path);
        if (!rel || hasParentSegment(rel)) throw new Error(`非法备份路径：${entry.path}`);
        const dest = `${dir}/${rel}`;
        const parent = dest.split("/").slice(0, -1).join("/");
        if (parent) await ensureAdapterFolder(parent);
        const ab = toArrayBuffer(entry.bytes);
        await adapter.writeBinary(dest, ab);
        manifest.push({ path: rel, bytes: ab.byteLength });
      }
      const manifestPath = `${dir}/${ORGANIZER_BACKUP_MANIFEST_NAME}`;
      await adapter.write(manifestPath, JSON.stringify({ createdAt: new Date().toISOString(), files: manifest }, null, 2));
      return dir;
    },
    async stageFiles(entries: Loose[]) {
      const tempRoot = resolveTempRoot();
      await ensureAdapterFolder(tempRoot);
      const dir = `${tempRoot}/doc-organizer-${timestamp()}`;
      await ensureAdapterFolder(dir);
      try {
        for (let i = 0; i < entries.length; i += 1) {
          const entry = entries[i];
          const rel = normalizeVaultPath(entry.path);
          if (!rel || hasParentSegment(rel)) throw new Error(`非法临时路径：${entry.path}`);
          const dest = `${dir}/${rel}`;
          const parent = dest.split("/").slice(0, -1).join("/");
          if (parent) await ensureAdapterFolder(parent);
          await adapter.writeBinary(dest, toArrayBuffer(entry.bytes));
        }
      } catch (err: Loose) {
        try {
          if (typeof adapter.rmdir === "function") await adapter.rmdir(dir, true);
        } catch {
          /* 清理临时目录失败不覆盖原始错误 */
        }
        throw err;
      }
      return dir;
    },
    async cleanupStage(stagePath: string) {
      if (!stagePath || typeof adapter.rmdir !== "function") return;
      try {
        await adapter.rmdir(stagePath, true);
      } catch {
        /* 临时目录清理失败不阻断主流程 */
      }
    },
  };
}
async function executeOrganizerFinal(plugin: Loose, plan: Loose) {
  const report = await executeOrganizerPlan(plan, createVaultOrganizerIO(plugin));
  report.targetPath = plan.targetPath;
  diag("organizer: 执行结束", {
    target: plan.targetPath,
    ok: report.ok,
    generated: report.generatedCount,
    errors: (report.errors || []).length,
    validationErrors: (report.validationErrors || []).length,
  });
  new ReportModal(plugin.app, report.ok ? "文档整理小助手 · 完成报告" : "文档整理小助手 · 失败报告", formatOrganizerReport(report)).open();
  if (report.ok) new obsidian.Notice(`一键整理完成：生成 ${report.generatedCount} 个文档`);
  else new obsidian.Notice("一键整理失败：未完成，详见报告", 6e3);
  return report;
}

export { createVaultOrganizerIO };
export async function runOrganizerForTarget(plugin: Loose, target: Loose) {
  try {
    diag("organizer: 开始", { target: target?.path || "", isFolder: isFolderTarget(target) });
    const settings = defaultOrganizerSettings(plugin);
    const collected = await collectSources(plugin.app, target, settings);
    const plan = planOrganizer({
      targetPath: collected.targetPath,
      isFolder: collected.isFolder,
      files: collected.files,
      existingPaths: collected.existingPaths,
      settings,
    });
    const finish = async (finalPlan: Loose) => {
      try {
        await executeOrganizerFinal(plugin, finalPlan);
      } catch (err: Loose) {
        diag("organizer: 执行异常", { error: errText(err) });
        new obsidian.Notice(`一键整理失败：${err?.message || String(err)}`, 8e3);
        const failReport = {
          ok: false,
          targetPath: plan.targetPath,
          generatedCount: 0,
          operations: plan.operations,
          skipped: plan.skipped,
          anomalies: plan.anomalies,
          cleanup: plan.cleanup,
          errors: [`执行异常：${err?.message || String(err)}`],
          validationErrors: [],
        };
        new ReportModal(plugin.app, "文档整理小助手 · 失败报告", formatOrganizerReport(failReport)).open();
      }
    };
    if (!settings.previewBeforeApply) {
      await finish(plan);
      return;
    }
    const apiKey = (typeof plugin.resolveApiKey === "function" ? plugin.resolveApiKey() : plugin.settings?.model?.apiKey) || "";
    const aiUnavailable = !apiKey
      ? "未配置 API Key"
      : !plugin.settings?.consentAccepted
        ? "尚未确认「已阅览发送范围说明」"
        : "";
    const modal = new OrganizerPreviewModal(plugin.app, plan, {
      aiUnavailable,
      onConfirm: finish,
      onAiAssist: async (localPlan: Loose) => {
        const res = await runOrganizerAiAssist(localPlan, {
          apiKey,
          consentAccepted: Boolean(plugin.settings?.consentAccepted),
          baseUrl: plugin.settings?.model?.baseUrl,
          model: plugin.settings?.model?.model,
        });
        if (res.errors && res.errors.length > 0) {
          new obsidian.Notice(res.errors.join("；"), 6e3);
          diag("organizer: AI 辅助有错误", { errors: res.errors });
          res.plan.anomalies = [...(res.plan.anomalies || []), ...res.errors.map((e: string) => `AI 辅助：${e}`)];
        }
        return res.plan;
      },
    });
    modal.open();
  } catch (err: Loose) {
    diag("organizer: 规划失败", { error: errText(err) });
    new obsidian.Notice(`一键整理失败：${err?.message || String(err)}`, 8e3);
  }
}
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
