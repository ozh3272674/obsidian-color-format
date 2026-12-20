/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { chunkMaxChars, completionBudget, splitBlock } from "./budget";
import { chapterSpansOf, segmentText } from "./segment";
import { assembleSystemPrompt, buildUserMessage } from "../prompt/assemble";
import { reapplyPunctGaps, splitByPunctGap } from "./localSegment";
import { chat } from "../ai/transport";
import { pickValidOutput } from "../ai/normalize";
import { diag } from "../debug/diag";
import { finalize } from "./controller";
function acceptOptionsFor(features: Loose) {
  const opts: Loose = {};
  const allowDelete = features.ads || features.watermark;
  if (allowDelete) {
    opts.maxShrink = 0.5;
    opts.allowSubsequence = true;
  }
  if (allowDelete) return opts;
  if (features.garble && features.maskedChars) {
    opts.minSimilarity = 0.96;
    opts.maxShrink = 0.01;
  } else if (features.garble) {
    opts.minSimilarity = 0.98;
    opts.maxShrink = 0.01;
  } else if (features.maskedChars) {
    opts.minSimilarity = 0.97;
    opts.maxShrink = 0.01;
  }
  return opts;
}

function buildRunUnits(prepared: Loose, opts: Loose) {
  const maxChars = chunkMaxChars(opts.maxTokens);
  const chapterSpans = chapterSpansOf(prepared.plan.source, prepared.stats.chapterTitleLines);
  const segments = segmentText({
    text: prepared.plan.source,
    scope: opts.range,
    chapters: chapterSpans,
    targetChars: maxChars
  });
  const blockRange = new Map<Loose, Loose>(prepared.plan.blocks.map((b: Loose): [Loose, Loose] => [b.index, b]));
  const units: Loose[] = [];
  for (const seg of segments) {
    for (const job of prepared.jobs) {
      const b = blockRange.get(job.blockIndex);
      if (!b) continue;
      const from = Math.max(seg.from, b.from);
      const to = Math.min(seg.to, b.to);
      if (to <= from) continue;
      units.push({ job, from: from - b.from, to: to - b.from });
    }
  }
  for (const job of prepared.jobs) {
    if (!units.some((u: Loose) => u.job.blockIndex === job.blockIndex)) {
      units.push({ job, from: 0, to: job.masked.length });
    }
  }
  const gapOfBlock = new Map<Loose, Loose>();
  for (const job of prepared.jobs) {
    const chunks = splitBlock(job.masked, chunkMaxChars(opts.maxTokens));
    if (chunks.length <= 1) continue;
    const gaps: Loose[] = [];
    for (let i = 0; i + 1 < chunks.length; i++) {
      gaps.push(job.masked.slice(chunks[i].to, chunks[i + 1].from));
    }
    gaps.push("");
    gapOfBlock.set(job.blockIndex, gaps);
  }
  for (const u of units) {
    const gaps = gapOfBlock.get(u.job.blockIndex);
    if (!gaps) continue;
    const chunks = splitBlock(u.job.masked, chunkMaxChars(opts.maxTokens));
    let idx = 0;
    for (const [i, c] of chunks.entries()) {
      if (c.from <= u.from && u.to <= c.to) idx = i;
    }
    u.local = { gapAfter: gaps[idx] ?? "" };
  }
  return { units, total: units.length };
}

function buildContextOf(ordered: Loose[]) {
  const idxOf = new Map<Loose, Loose>();
  ordered.forEach((j: Loose, i: Loose) => idxOf.set(j.blockIndex, i));
  return (blockIndex: Loose) => {
    const at = idxOf.get(blockIndex);
    if (at === void 0) return { before: "", after: "" };
    const tail = (t: Loose, n: Loose) => t.split("\n").filter((x: Loose) => x.trim() !== "").slice(-n).join("\n");
    const head = (t: Loose, n: Loose) => t.split("\n").filter((x: Loose) => x.trim() !== "").slice(0, n).join("\n");
    return {
      before: at > 0 ? tail(ordered[at - 1].raw, 2) : "",
      after: at + 1 < ordered.length ? head(ordered[at + 1].raw, 2) : ""
    };
  };
}

function accumulateUsage(usage: Loose, delta: Loose) {
  if (!delta) return usage;
  return {
    input: usage.input + delta.input,
    cachedInput: usage.cachedInput + delta.cachedInput,
    output: usage.output + delta.output
  };
}

function restoreBodyBoundary(bodyText: Loose, text: Loose) {
  const headIn = /^\s*/.exec(bodyText)?.[0] ?? "";
  const tailIn = /\s*$/.exec(bodyText)?.[0] ?? "";
  return headIn + text.replace(/^\s+/, "").replace(/\s+$/, "") + tailIn;
}

function requestBody(opts: Loose, system: Loose, bodyText: Loose, ctx: Loose) {
  return chat(
    {
      baseUrl: opts.model.baseUrl,
      apiKey: opts.model.apiKey,
      model: opts.model.model,
      system,
      // 按 ColorTxt 的写法组织 user 消息：正文夹在上/下文参考之间
      user: buildUserMessage({
        text: bodyText,
        contextBefore: ctx.before,
        contextAfter: ctx.after
      }),
      maxTokens: completionBudget(bodyText.length, opts.maxTokens),
      // 排版不需要思考过程：关掉它，把 token 全留给正文
      reasoning: false
    },
    opts.fetcher
  );
}

function createRunState(units: Loose[]) {
  const jobOfBlock = new Map<Loose, Loose>();
  for (const u of units) jobOfBlock.set(u.job.blockIndex, u.job);
  return {
    jobOfBlock,
    done: 0,
    requests: 0,
    attemptNo: 0,
    aborted: false,
    usage: { input: 0, cachedInput: 0, output: 0 },
    piecesByBlock: new Map<Loose, Loose>(),
    spansByBlock: new Map<Loose, Loose>(),
    errorByBlock: new Map<Loose, Loose>(),
    rejectReasonByBlock: new Map<Loose, Loose>(),
    retriedBlocks: [] as Loose[]
  };
}

function makeWhereOf(jobOfBlock: Loose) {
  return (blockIndex: Loose) => {
    const job = jobOfBlock.get(blockIndex);
    if (!job) return "?";
    const head = job.raw.trim().replace(/\s+/g, "␣").slice(0, 16);
    return `行${job.lineStart}-${job.lineEnd} ${job.chars}字 「${head}…」`;
  };
}

async function runInitialRequests(
  state: Loose,
  units: Loose[],
  total: Loose,
  opts: Loose,
  system: Loose,
  contextOf: Loose,
  results: Loose[],
  failed: Loose[],
  skipped: Loose[]
) {
  for (const unit of units) {
    const job = unit.job;
    if (opts.shouldAbort?.()) {
      state.aborted = true;
      break;
    }
    if (job.masked.trim().length === 0) {
      skipped.push({ blockIndex: job.blockIndex, reason: "空白块，未发送" });
      continue;
    }
    let error: Loose = null;
    let errorKind: Loose;
    const piece = job.masked.slice(unit.from, unit.to);
    const bodyText = splitByPunctGap(piece).text;
    if (bodyText.trim() !== "") {
      const ctxFor = contextOf(job.blockIndex);
      state.attemptNo++;
      opts.onAttempt?.({
        blockIndex: job.blockIndex,
        chunkIndex: 0,
        chunkCount: 1,
        attempt: state.attemptNo
      });
      const res = await requestBody(opts, system, bodyText, ctxFor);
      state.requests += res.attempts;
      state.usage = accumulateUsage(state.usage, res.usage);
      if (!res.ok || typeof res.text !== "string") {
        error = res.error ?? "响应为空";
        errorKind = res.failureKind ?? "network";
      }
      if (error === null && typeof res.text === "string") {
        const body = restoreBodyBoundary(bodyText, res.text);
        const acc = state.piecesByBlock.get(job.blockIndex) ?? [];
        acc.push(body);
        state.piecesByBlock.set(job.blockIndex, acc);
        const spans = state.spansByBlock.get(job.blockIndex) ?? [];
        spans.push({ from: unit.from, to: unit.to, text: body });
        state.spansByBlock.set(job.blockIndex, spans);
        state.done++;
        opts.onProgress?.(state.done, total, `块#${job.blockIndex}`);
      }
      if (error !== null) {
        state.errorByBlock.set(job.blockIndex, { reason: error, kind: errorKind });
      }
    }
  }
}

async function retryRejectedBlocks(
  prepared: Loose,
  fin: Loose,
  state: Loose,
  units: Loose[],
  total: Loose,
  opts: Loose,
  system: Loose,
  contextOf: Loose,
  whereOf: Loose,
  acceptOpts: Loose,
  retryRejected: Loose,
  results: Loose[]
) {
  const acceptedSoFar = new Set(fin.accepted);
  diag("retry: 被拒块重投开始", {
    maxRounds: retryRejected,
    blocks: [...state.rejectReasonByBlock.keys()].filter((i: Loose) => !acceptedSoFar.has(i) && !state.errorByBlock.has(i)).length,
    reasons: [...state.rejectReasonByBlock.entries()].filter(([i]: Loose) => !acceptedSoFar.has(i) && !state.errorByBlock.has(i)).slice(0, 8).map(([i, r]: Loose) => `#${i} ${r}`)
  });
  const unitCountByBlock = new Map<Loose, Loose>();
  for (const u of units) unitCountByBlock.set(u.job.blockIndex, (unitCountByBlock.get(u.job.blockIndex) ?? 0) + 1);
  for (let round = 1; round <= retryRejected; round++) {
    const pending = new Map<Loose, Loose>();
    for (const unit of units) {
      const idx = unit.job.blockIndex;
      if (acceptedSoFar.has(idx) || state.errorByBlock.has(idx)) continue;
      if ((unitCountByBlock.get(idx) ?? 0) > 1) continue;
      if (!state.rejectReasonByBlock.has(idx)) continue;
      if (!pending.has(idx)) pending.set(idx, unit);
    }
    if (pending.size === 0) break;
    for (const [blockIndex, unit] of pending) {
      if (opts.shouldAbort?.()) {
        state.aborted = true;
        break;
      }
      const job = unit.job;
      const piece = job.masked.slice(unit.from, unit.to);
      const bodyText = splitByPunctGap(piece).text;
      if (bodyText.trim() === "") continue;
      const lastReason = state.rejectReasonByBlock.get(blockIndex) ?? "未知原因";
      state.attemptNo++;
      opts.onAttempt?.({
        blockIndex,
        chunkIndex: 0,
        chunkCount: 1,
        attempt: state.attemptNo,
        retryReason: lastReason
      });
      const res = await requestBody(opts, system, bodyText, contextOf(blockIndex));
      state.requests += res.attempts;
      state.usage = accumulateUsage(state.usage, res.usage);
      if (!res.ok || typeof res.text !== "string") {
        state.errorByBlock.set(blockIndex, { reason: res.error ?? "响应为空", kind: res.failureKind ?? "network" });
        continue;
      }
      const body = restoreBodyBoundary(bodyText, res.text);
      const picked = pickValidOutput(job, body, acceptOpts) ?? body;
      results.push({ blockIndex, output: reapplyPunctGaps(picked) });
      state.retriedBlocks.push(blockIndex);
      state.done++;
      opts.onProgress?.(state.done, total, `块#${blockIndex} 重试`);
    }
    if (state.aborted) break;
    fin = finalize(prepared, results, acceptOpts);
    for (const r of fin.rejected) state.rejectReasonByBlock.set(r.blockIndex, r.reason);
    for (const i of fin.accepted) acceptedSoFar.add(i);
  }
  return fin;
}

async function runPipeline(prepared: Loose, opts: Loose) {
  const retryRejected = Math.max(0, opts.retryRejected ?? 0);
  const { units, total } = buildRunUnits(prepared, opts);
  opts.onTotal?.(total);
  const system = assembleSystemPrompt({
    features: opts.features,
    range: opts.range,
    skill: opts.skill,
    taskPrompts: opts.taskPrompts,
    // HTML 清理关掉时，必须显式告诉模型保留标签，否则它会当垃圾删掉
    keepHtml: !opts.features.htmlClean,
    // 本次管线总会附带相邻块参考，因此这里恒为 true，
    // 让 system prompt 里带上「参考仅供理解、勿写入输出」的约束。
    contextBefore: units.length > 0 ? "has-context" : ""
  });
  const results: Loose[] = [];
  const failed: Loose[] = [];
  const skipped = prepared.skipped.map((s: Loose) => ({
    blockIndex: s.blockIndex,
    reason: s.reason
  }));
  const contextOf = buildContextOf(prepared.jobs);
  const acceptOpts = acceptOptionsFor(opts.features);
  const state: Loose = createRunState(units);
  const whereOf = makeWhereOf(state.jobOfBlock);
  await runInitialRequests(state, units, total, opts, system, contextOf, results, failed, skipped);
  for (const [blockIndex, pieces] of state.piecesByBlock) {
    const job = state.jobOfBlock.get(blockIndex);
    if (!job) continue;
    const err = state.errorByBlock.get(blockIndex);
    if (err) {
      failed.push({ blockIndex, reason: err.reason, kind: err.kind });
      continue;
    }
    const spans = (state.spansByBlock.get(blockIndex) ?? []).slice().sort((a: Loose, b: Loose) => a.from - b.from);
    let joined: Loose;
    if (spans.length > 0) {
      joined = spans[0].text;
      for (let i = 1; i < spans.length; i++) {
        const gap = job.masked.slice(spans[i - 1].to, spans[i].from);
        joined += gap + spans[i].text;
      }
    } else {
      joined = pieces.join("");
    }
    const picked = pickValidOutput(job, joined, acceptOpts) ?? joined;
    results.push({ blockIndex, output: reapplyPunctGaps(picked) });
  }
  for (const [blockIndex, err] of state.errorByBlock) {
    if (!state.piecesByBlock.has(blockIndex)) {
      failed.push({ blockIndex, reason: err.reason, kind: err.kind });
      diag("块失败", {
        block: `#${blockIndex}`,
        kind: err.kind ?? "?",
        reason: err.reason,
        where: whereOf(blockIndex)
      });
    }
  }
  let fin = finalize(prepared, results, acceptOpts);
  for (const r of fin.rejected) {
    if (!state.rejectReasonByBlock.has(r.blockIndex)) state.rejectReasonByBlock.set(r.blockIndex, r.reason);
  }
  if (fin.rejected.length > 0) {
    diag("首轮被拒", {
      count: fin.rejected.length,
      detail: fin.rejected.slice(0, 20).map((r: Loose) => `#${r.blockIndex} ${r.reason} @${whereOf(r.blockIndex)}`)
    });
  }
  if (!state.aborted && retryRejected > 0) {
    fin = await retryRejectedBlocks(prepared, fin, state, units, total, opts, system, contextOf, whereOf, acceptOpts, retryRejected, results);
  }
  return {
    preview: fin.text,
    accepted: fin.accepted,
    // 重投后通过的块，首轮的失败记录不该再出现在结果里：
    // 否则报告会同时说「块#0 被拒」和「块#0 已写入」，自相矛盾。
    // 日志里已经留下了「首轮被拒」这一行，追溯不受影响。
    rejected: [
      ...failed.filter((f: Loose) => !state.retriedBlocks.includes(f.blockIndex)),
      ...fin.rejected.filter((r: Loose) => !state.retriedBlocks.includes(r.blockIndex))
    ],
    skipped,
    replacements: fin.replacements,
    structureOk: fin.structureOk,
    aborted: state.aborted,
    requests: state.requests,
    retriedBlocks: state.retriedBlocks,
    // H13：中止且已有通过校验的块 → 允许带着这部分进 Diff 审阅
    abortedWithPartial: state.aborted && fin.accepted.length > 0,
    usage: state.usage
  };
}

export { acceptOptionsFor, runPipeline };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
