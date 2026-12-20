/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { slice, sliceStats } from "../struct/slicer";
import { chunkMaxChars, splitBlock } from "./budget";
import { checkPlaceholders, maskInline, unmask } from "../struct/mask";
import { revertParticleSubstitutions } from "../validate/deind";
import { validatePreserved } from "../validate/core";
import { countStructure, describeDiffs, validateStructure } from "../validate/structure";
import { reflow } from "../struct/reflow";
function prepare(text: Loose, opts: Loose = {}) {
  const plan = slice(text, { chapterTitles: opts.chapterTitles });
  const maxChars = chunkMaxChars(opts.maxTokens);
  const jobs: Loose[] = [];
  const skipped: Loose[] = [];
  for (const b of plan.blocks) {
    const raw = text.slice(b.from, b.to);
    // B-21：合并行列前缀作为占位符交给 maskInline，防止模型改写列表/引用前缀。
    const prefixRanges = (b.protectedRanges ?? []).map((r: Loose) => ({
      from: r.from - b.from,
      to: r.to - b.from,
      kind: r.reason === "list-marker" ? "list-prefix" : "quote-prefix"
    }));
    const m = maskInline(raw, prefixRanges);
    if (!m.ok) {
      skipped.push({ blockIndex: b.index, reason: m.reason ?? "\u906E\u7F69\u5931\u8D25" });
      continue;
    }
    jobs.push({
      blockIndex: b.index,
      lineStart: b.lineStart,
      lineEnd: b.lineEnd,
      raw,
      masked: m.masked,
      tokens: m.tokens,
      chunkCount: splitBlock(m.masked, maxChars).length,
      chars: raw.length
    });
  }
  return { plan, jobs, skipped, stats: sliceStats(plan) };
}
function acceptModelOutput(job: Loose, output: Loose, opts: Loose = {}) {
  const ph = checkPlaceholders(output, job.tokens, job.masked);
  if (!ph.ok) {
    return { ok: false, text: job.raw, reason: ph.reason, particleFixes: 0 };
  }
  const unmasked = unmask(output, job.tokens);
  const particles = revertParticleSubstitutions(job.raw, unmasked);
  const preserved = validatePreserved(job.raw, particles.text, opts);
  if (!preserved.ok) {
    return { ok: false, text: job.raw, reason: (preserved as Loose).reason ?? "校验未通过", particleFixes: particles.fixed };
  }
  const struct = validateStructure(
    job.raw,
    particles.text,
    opts.ignoreStructureKeys ?? []
  );
  if (!struct.ok) {
    return {
      ok: false,
      text: job.raw,
      reason: `\u7ED3\u6784 token \u53D8\u5316\uFF1A${describeDiffs(struct.diffs)}`,
      particleFixes: particles.fixed
    };
  }
  return { ok: true, text: particles.text, particleFixes: particles.fixed };
}
function finalize(prepared: Loose, results: Loose, opts: Loose = {}) {
  const byIndex = new Map(prepared.jobs.map((j: Loose) => [j.blockIndex, j]));
  const replacements = /* @__PURE__ */ new Map();
  const accepted: Loose[] = [];
  const rejected: Loose[] = [];
  // B-33：同一 blockIndex 多次结果（重投）以后一次为准，避免 accepted 重复计数。
  const uniqueResults = /* @__PURE__ */ new Map();
  for (const r of results) uniqueResults.set(r.blockIndex, r);
  for (const r of uniqueResults.values()) {
    const job = byIndex.get(r.blockIndex);
    if (!job) {
      rejected.push({ blockIndex: r.blockIndex, reason: "\u65E0\u5BF9\u5E94\u6B63\u6587\u5757" });
      continue;
    }
    const res = acceptModelOutput(job, r.output, opts);
    if (res.ok) {
      replacements.set(r.blockIndex, res.text);
      accepted.push(r.blockIndex);
    } else {
      rejected.push({ blockIndex: r.blockIndex, reason: res.reason ?? "\u6821\u9A8C\u672A\u901A\u8FC7" });
    }
  }
  const out = reflow(prepared.plan, replacements);
  const docCheck = validateStructure(prepared.plan.source, out.text, [
    ...opts.ignoreStructureKeys ?? [],
    "hardBreak"
  ]);
  if (docCheck.ok) {
    return { text: out.text, accepted, rejected, structureOk: true, replacements };
  }
  const attribution = attributeDocDiffs(prepared, accepted, replacements, docCheck.diffs);
  if (attribution) {
    const kept = new Set(accepted.filter((i: Loose) => !attribution.drop.includes(i)));
    const isolated = /* @__PURE__ */ new Map();
    for (const i of kept) {
      const t = replacements.get(i);
      if (t !== void 0) isolated.set(i, t);
    }
    const isolatedOut = reflow(prepared.plan, isolated);
    const recheck = validateStructure(prepared.plan.source, isolatedOut.text, [
      ...opts.ignoreStructureKeys ?? [],
      "hardBreak"
    ]);
    if (recheck.ok) {
      return {
        text: isolatedOut.text,
        accepted: [...kept],
        rejected: [
          ...rejected,
          ...attribution.drop.map((blockIndex: Loose) => ({
            blockIndex,
            reason: `\u6587\u6863\u7EA7\u7ED3\u6784\u6821\u9A8C\u88AB\u5757#${blockIndex}\u7834\u574F\uFF08${attribution.detail}\uFF09\uFF0C\u5DF2\u5355\u72EC\u56DE\u9000\u8BE5\u5757\uFF0C\u5176\u4F59\u7167\u5E38\u5199\u56DE`
          }))
        ],
        structureOk: true,
        replacements: isolated
      };
    }
  }
  return {
    text: prepared.plan.source,
    accepted: [],
    rejected: prepared.jobs.map((j: Loose) => ({
      blockIndex: j.blockIndex,
      reason: `\u6587\u6863\u7EA7\u7ED3\u6784\u6821\u9A8C\u672A\u901A\u8FC7\uFF08${describeDiffs(docCheck.diffs)}\uFF09\uFF0C\u65E0\u6CD5\u5F52\u56E0\u5230\u5355\u5757\uFF0C\u5DF2\u6574\u4F53\u653E\u5F03`
    })),
    structureOk: false,
    replacements: /* @__PURE__ */ new Map()
  };
}
function attributeDocDiffs(prepared: Loose, accepted: Loose, replacements: Loose, diffs: Loose) {
  if (diffs.length === 0 || accepted.length === 0) return null;
  const keys = new Set(diffs.map((d: Loose) => d.key));
  const suspects = /* @__PURE__ */ new Map();
  // B-31：原文结构计数只算一次，避免每个通过块重复扫描全文。
  const sourceCounts = countStructure(prepared.plan.source);
  for (const blockIndex of accepted) {
    const text = replacements.get(blockIndex);
    if (text === void 0) continue;
    const single = reflow(prepared.plan, /* @__PURE__ */ new Map([[blockIndex, text]]));
    const check = validateStructure(prepared.plan.source, single.text, [], sourceCounts);
    const hit = check.diffs.filter((d: Loose) => keys.has(d.key)).map((d: Loose) => d.key);
    if (hit.length > 0) suspects.set(blockIndex, hit);
  }
  if (suspects.size === 0) return null;
  const drop = [...suspects.keys()];
  const detail = [...new Set([...suspects.values()].flat())].join("\u3001");
  return { drop, detail };
}
function preflightReport(prepared: Loose) {
  const { stats, jobs, skipped } = prepared;
  const lines: Loose[] = [];
  lines.push(`\u6B63\u6587\u5757 ${stats.blockCount} \u4E2A\uFF0C\u5176\u4E2D\u53EF\u53D1\u9001 ${jobs.length} \u4E2A\u3001\u8DF3\u8FC7 ${skipped.length} \u4E2A`);
  lines.push(`\u5B57\u7B26\uFF1A\u5171 ${stats.totalChars}\uFF0C\u5176\u4E2D\u6B63\u6587 ${stats.bodyChars}\uFF08${pct(stats.bodyChars, stats.totalChars)}\uFF09`);
  lines.push(`\u5207\u7247 ${stats.spanCount} \u6BB5`);
  const reasons = Object.entries(stats.protectedReasons).filter(([, n]: Loose) => n > 0).sort((a: Loose, b: Loose) => b[1] - a[1]);
  if (reasons.length > 0) {
    lines.push("");
    lines.push("\u4FDD\u62A4\u533A\u5B57\u7B26\u5206\u5E03\uFF1A");
    for (const [k, n] of reasons) lines.push(`  ${String(k).padEnd(14, " ")} ${String(n)}`);
  }
  if (stats.chapterTitleLines.length > 0) {
    const total = stats.chapterTitleLines.length;
    lines.push("");
    lines.push(`\u8BC6\u522B\u4E3A\u7AE0\u8282\u540D\uFF08\u6574\u884C\u4FDD\u62A4\uFF0C\u4E0D\u53D1\u9001\u3001\u4E0D\u6392\u7248\uFF09\u5171 ${total} \u884C\uFF1A`);
    for (const t of stats.chapterTitleLines.slice(0, 8)) {
      lines.push(`  ${t.length > 30 ? `${t.slice(0, 30)}\u2026` : t}`);
    }
    if (total > 8) lines.push(`  \u2026\u53E6\u6709 ${total - 8} \u884C`);
    lines.push("  \u5982\u679C\u4F60\u4E0D\u5E0C\u671B\u8FD9\u4E9B\u884C\u88AB\u8DF3\u8FC7\uFF0C\u8BF7\u5728\u8BBE\u7F6E\u91CC\u5173\u95ED\u300C\u8BC6\u522B\u5E76\u4FDD\u62A4\u7AE0\u8282\u6807\u9898\u300D\u3002");
  }
  const multi = jobs.filter((j: Loose) => j.chunkCount > 1);
  if (multi.length > 0) {
    lines.push("");
    lines.push(`\u6709 ${multi.length} \u4E2A\u5757\u8D85\u8FC7\u5355\u6BB5\u4E0A\u9650\uFF0C\u5C06\u88AB\u7EE7\u7EED\u5207\u5757\uFF1A`);
    for (const j of multi.slice(0, 8)) lines.push(`  \u5757#${j.blockIndex}\uFF08${j.chars} \u5B57 \u2192 ${j.chunkCount} \u6BB5\uFF09`);
  }
  if (skipped.length > 0) {
    lines.push("");
    lines.push("\u8DF3\u8FC7\uFF1A");
    for (const s of skipped) lines.push(`  \u5757#${s.blockIndex}\uFF1A${s.reason}`);
  }
  const tokenTotal = jobs.reduce((n: Loose, j: Loose) => n + j.tokens.length, 0);
  lines.push("");
  lines.push(`\u884C\u5185 token \u5171 ${tokenTotal} \u4E2A\uFF0C\u5DF2\u88AB\u906E\u7F69\uFF08\u6A21\u578B\u770B\u4E0D\u5230\u5176\u539F\u6587\uFF09`);
  return lines.join("\n");
}
function selfCheck(text: Loose) {
  const prepared = prepare(text);
  const out = reflow(prepared.plan, /* @__PURE__ */ new Map()).text;
  if (out === text) {
    return { ok: true, message: `\u5F80\u8FD4\u4E00\u81F4\uFF1A${text.length} \u5B57\uFF0C${prepared.stats.blockCount} \u4E2A\u6B63\u6587\u5757` };
  }
  let i = 0;
  while (i < Math.min(out.length, text.length) && out[i] === text[i]) i++;
  return {
    ok: false,
    message: `\u5F80\u8FD4\u4E0D\u4E00\u81F4\uFF1A\u9996\u4E2A\u5DEE\u5F02\u5728\u7B2C ${i} \u5B57\u7B26\u9644\u8FD1
\u539F\u6587\uFF1A${JSON.stringify(text.slice(Math.max(0, i - 20), i + 20))}
\u8F93\u51FA\uFF1A${JSON.stringify(out.slice(Math.max(0, i - 20), i + 20))}`
  };
}
function pct(a: Loose, b: Loose) {
  if (b === 0) return "0%";
  return `${Math.round(a / b * 100)}%`;
}

export { prepare, acceptModelOutput, finalize, attributeDocDiffs, preflightReport, selfCheck, pct };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
