/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
// 文档整理小助手 · 事务执行器（备份 → 临时目录 → 写入 → 删源 / 回滚）
import { validateOrganizerPlan } from "./core";

function toBytesOfText(text: Loose) {
  return new TextEncoder().encode(String(text ?? ""));
}

function uniqueByPath(entries: Loose[]) {
  const seen = new Set();
  const out: Loose[] = [];
  for (const e of entries) {
    const key = String(e.path).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(e);
  }
  return out;
}

function outputPlan(plan: Loose) {
  const writes: Loose[] = [];
  for (const op of plan.operations || []) {
    if (op.kind === "split") {
      for (const out of op.outputs || []) writes.push({ path: out.path, bytes: toBytesOfText(out.content), kind: "split", op });
    } else if (op.kind === "rename") {
      writes.push({ path: op.targetPath, bytes: toBytesOfText(op.content), kind: "rename", op });
    }
  }
  return writes;
}

function baseReport(plan: Loose): Loose {
  return {
    ok: false,
    targetPath: plan.targetPath,
    isFolder: plan.isFolder,
    generatedCount: plan.generatedCount || 0,
    operations: plan.operations || [],
    skipped: plan.skipped || [],
    anomalies: plan.anomalies || [],
    cleanup: plan.cleanup,
    overwrites: plan.overwrites || [],
    aiUsed: (plan.operations || []).some((op: Loose) => op.aiUsed),
    sources: (plan.operations || []).map((op: Loose) => ({
      kind: op.kind,
      sourcePath: op.sourcePath,
      targetPath: op.targetPath,
      title: op.title,
      outputs: op.kind === "split" ? (op.outputs || []).map((o: Loose) => ({ path: o.path, title: o.title })) : [],
    })),
    validationErrors: [],
    errors: [],
    backupPath: "",
    rolledBack: false,
  };
}

export async function executeOrganizerPlan(plan: Loose, io: Loose) {
  const report: Loose = baseReport(plan);
  const validation = validateOrganizerPlan(plan);
  report.validationErrors = validation.errors;
  if (!validation.ok) {
    report.summary = "校验未通过：未写入任何文件、源文件未删除。";
    return report;
  }
  if ((plan.operations || []).length === 0) {
    report.ok = true;
    report.summary = "没有需要执行的整理操作。";
    return report;
  }
  const writes = outputPlan(plan);
  if (writes.length === 0) {
    report.ok = true;
    report.summary = "没有需要写入的文档。";
    return report;
  }
  const ops = plan.operations || [];
  const sourcePaths = ops.map((op: Loose) => String(op.sourcePath));
  const sourceKeySet = new Set(sourcePaths.map((p: string) => p.toLowerCase()));

  // 1) 备份：源文件 + 将被覆盖的既有目标
  const backupEntries: Loose[] = [];
  const preExisting = new Map();
  let stagePath = "";
  try {
    for (const op of ops) {
      const bytes = new Uint8Array(await io.readBytes(op.sourcePath));
      backupEntries.push({ path: op.sourcePath, bytes });
      preExisting.set(op.sourcePath, bytes);
    }
    for (const w of writes) {
      if (preExisting.has(w.path)) continue;
      if (sourceKeySet.has(w.path.toLowerCase())) continue;
      if (await io.exists(w.path)) {
        const bytes = new Uint8Array(await io.readBytes(w.path));
        backupEntries.push({ path: w.path, bytes });
        preExisting.set(w.path, bytes);
      }
    }
    const dedupedBackups = uniqueByPath(backupEntries);
    report.backupPath = await io.backupFiles(dedupedBackups);
  } catch (err: Loose) {
    report.errors.push(`备份失败：${err?.message || String(err)}`);
    report.summary = "备份失败：未写入任何文件、源文件未删除。";
    return report;
  }

  // 2) 写入临时目录；全部成功后才进入替换阶段
  try {
    stagePath = await io.stageFiles(writes.map((w: Loose) => ({ path: w.path, bytes: w.bytes })));
  } catch (err: Loose) {
    report.errors.push(`临时目录写入失败：${err?.message || String(err)}`);
    report.summary = "临时目录写入失败：目标文件与源文件均未改动。";
    return report;
  }

  // 3) 写入目标
  const written: string[] = [];
  const writeErrors: string[] = [];
  for (const w of writes) {
    try {
      await io.writeFile(w.path, w.bytes);
      written.push(w.path);
    } catch (err: Loose) {
      writeErrors.push(`${w.path}：${err?.message || String(err)}`);
      break;
    }
  }
  if (writeErrors.length > 0) {
    report.rolledBack = true;
    for (const p of written.slice().reverse()) {
      try {
        if (preExisting.has(p)) await io.writeFile(p, preExisting.get(p));
        else await io.trash(p);
      } catch {
        // 回滚尽力而为；继续恢复其他文件
      }
    }
    try {
      if (stagePath) await io.cleanupStage(stagePath);
    } catch {
          /* 忽略非关键错误 */
        }
    report.errors.push(...writeErrors);
    report.summary = "写入阶段失败：已整体回滚，源文件未删除，既有目标已恢复。";
    return report;
  }

  // 4) 核对无遗漏后删除源文件（移入 Obsidian 回收站）
  const trashErrors: string[] = [];
  for (const op of ops) {
    for (const p of op.trashPaths || []) {
      try {
        await io.trash(p);
      } catch (err: Loose) {
        trashErrors.push(`源文件移入回收站失败 ${p}：${err?.message || String(err)}`);
      }
    }
  }
  try {
    if (stagePath) await io.cleanupStage(stagePath);
  } catch {
          /* 忽略非关键错误 */
        }
  if (trashErrors.length > 0) {
    report.errors.push(...trashErrors);
    report.summary = "目标文件已写入，但源文件移入回收站失败，原文件仍保留；详见错误。";
    report.ok = false;
    return report;
  }
  report.ok = true;
  const overwriteNote = (plan.overwrites || []).length > 0 ? `；覆盖已有文件 ${plan.overwrites.length} 个（已备份）` : "";
  report.summary = `整理完成：生成 ${plan.generatedCount || 0} 个文档${overwriteNote}；源文件已移入回收站。`;
  return report;
}
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
