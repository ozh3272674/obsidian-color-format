import { chunkMaxChars, completionBudget, splitBlock } from "./budget";
import { chapterSpansOf, segmentText } from "./segment";
import { assembleSystemPrompt, buildUserMessage } from "../prompt/assemble";
import { reapplyPunctGaps, splitByPunctGap } from "./localSegment";
import { chat } from "../ai/transport";
import { pickValidOutput } from "../ai/normalize";
import { diag } from "../debug/diag";
import { finalize } from "./controller";
function acceptOptionsFor(features: any) {
  const opts: any = {};
  if (features.mergeLines) opts.allowMergedHardBreak = true;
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
async function runPipeline(prepared: any, opts: any) {
  const maxChars = chunkMaxChars(opts.maxTokens);
  const retryRejected = Math.max(0, opts.retryRejected ?? 0);
  const chapterSpans = chapterSpansOf(prepared.plan.source, prepared.stats.chapterTitleLines);
  const segments = segmentText({
    text: prepared.plan.source,
    scope: opts.range,
    chapters: chapterSpans,
    targetChars: maxChars
  });
  const blockRange = new Map<any, any>(prepared.plan.blocks.map((b: any): [any, any] => [b.index, b]));
  const units: any[] = [];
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
    if (!units.some((u: any) => u.job.blockIndex === job.blockIndex)) {
      units.push({ job, from: 0, to: job.masked.length });
    }
  }
  const total = units.length;
  const gapOfBlock = /* @__PURE__ */ new Map();
  for (const job of prepared.jobs) {
    const chunks = splitBlock(job.masked, chunkMaxChars(opts.maxTokens));
    if (chunks.length <= 1) continue;
    const gaps: any[] = [];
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
      if (c.from <= u.from && u.to <= c.to) {
        idx = i;
      }
    }
    u.local = { gapAfter: gaps[idx] ?? "" };
  }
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
  const results: any[] = [];
  const failed: any[] = [];
  const skipped = prepared.skipped.map((s: any) => ({
    blockIndex: s.blockIndex,
    reason: s.reason
  }));
  const ordered = prepared.jobs;
  const idxOf = /* @__PURE__ */ new Map();
  ordered.forEach((j: any, i: any) => idxOf.set(j.blockIndex, i));
  const contextOf = (blockIndex: any) => {
    const at = idxOf.get(blockIndex);
    if (at === void 0) return { before: "", after: "" };
    const tail = (t: any, n: any) => t.split("\n").filter((x: any) => x.trim() !== "").slice(-n).join("\n");
    const head = (t: any, n: any) => t.split("\n").filter((x: any) => x.trim() !== "").slice(0, n).join("\n");
    return {
      before: at > 0 ? tail(ordered[at - 1].raw, 2) : "",
      after: at + 1 < ordered.length ? head(ordered[at + 1].raw, 2) : ""
    };
  };
  const acceptOpts = acceptOptionsFor(opts.features);
  let done = 0;
  let requests = 0;
  let attemptNo = 0;
  let aborted = false;
  let usage = { input: 0, cachedInput: 0, output: 0 };
  const piecesByBlock = /* @__PURE__ */ new Map();
  const spansByBlock = /* @__PURE__ */ new Map();
  const errorByBlock = /* @__PURE__ */ new Map();
  const rejectReasonByBlock = /* @__PURE__ */ new Map();
  const retriedBlocks: any[] = [];
  const jobOfBlock = /* @__PURE__ */ new Map();
  for (const u of units) jobOfBlock.set(u.job.blockIndex, u.job);
  const whereOf = (blockIndex: any) => {
    const job = jobOfBlock.get(blockIndex);
    if (!job) return "?";
    const head = job.raw.trim().replace(/\s+/g, "\u2423").slice(0, 16);
    return `\u884C${job.lineStart}-${job.lineEnd} ${job.chars}\u5B57 \u300C${head}\u2026\u300D`;
  };
  for (const unit of units) {
    const job = unit.job;
    if (opts.shouldAbort?.()) {
      aborted = true;
      break;
    }
    if (job.masked.trim().length === 0) {
      skipped.push({ blockIndex: job.blockIndex, reason: "\u7A7A\u767D\u5757\uFF0C\u672A\u53D1\u9001" });
      continue;
    }
    let error: any = null;
    let errorKind: any;
    const piece = job.masked.slice(unit.from, unit.to);
    const localParts = splitByPunctGap(piece);
    const bodyText = localParts.text;
    if (bodyText.trim() !== "") {
      const ctxFor = contextOf(job.blockIndex);
      attemptNo++;
      opts.onAttempt?.({
        blockIndex: job.blockIndex,
        chunkIndex: 0,
        chunkCount: 1,
        attempt: attemptNo
      });
      const res = await chat(
        {
          baseUrl: opts.model.baseUrl,
          apiKey: opts.model.apiKey,
          model: opts.model.model,
          system,
          // 按 ColorTxt 的写法组织 user 消息：正文夹在上/下文参考之间
          user: buildUserMessage({
            text: bodyText,
            contextBefore: ctxFor.before,
            contextAfter: ctxFor.after
          }),
          maxTokens: completionBudget(bodyText.length, opts.maxTokens),
          // 排版不需要思考过程：关掉它，把 token 全留给正文
          reasoning: false
        },
        opts.fetcher
      );
      requests += res.attempts;
      if (res.usage) {
        usage = {
          input: usage.input + res.usage.input,
          cachedInput: usage.cachedInput + res.usage.cachedInput,
          output: usage.output + res.usage.output
        };
      }
      if (!res.ok || typeof res.text !== "string") {
        error = res.error ?? "\u54CD\u5E94\u4E3A\u7A7A";
        errorKind = res.failureKind ?? "network";
      }
      if (error === null && typeof res.text === "string") {
        const headIn = /^\s*/.exec(bodyText)?.[0] ?? "";
        const tailIn = /\s*$/.exec(bodyText)?.[0] ?? "";
        const body = headIn + res.text.replace(/^\s+/, "").replace(/\s+$/, "") + tailIn;
        const acc = piecesByBlock.get(job.blockIndex) ?? [];
        acc.push(body);
        piecesByBlock.set(job.blockIndex, acc);
        const spans = spansByBlock.get(job.blockIndex) ?? [];
        spans.push({ from: unit.from, to: unit.to, text: body });
        spansByBlock.set(job.blockIndex, spans);
        done++;
        opts.onProgress?.(done, total, `\u5757#${job.blockIndex}`);
      }
      if (error !== null) {
        errorByBlock.set(job.blockIndex, { reason: error, kind: errorKind });
      }
    }
  }
  for (const [blockIndex, pieces] of piecesByBlock) {
    const job = jobOfBlock.get(blockIndex);
    if (!job) continue;
    const err = errorByBlock.get(blockIndex);
    if (err) {
      failed.push({ blockIndex, reason: err.reason, kind: err.kind });
      continue;
    }
    const spans = (spansByBlock.get(blockIndex) ?? []).slice().sort((a: any, b: any) => a.from - b.from);
    let joined: any;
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
  for (const [blockIndex, err] of errorByBlock) {
    if (!piecesByBlock.has(blockIndex)) {
      failed.push({ blockIndex, reason: err.reason, kind: err.kind });
      diag("\u5757\u5931\u8D25", {
        block: `#${blockIndex}`,
        kind: err.kind ?? "?",
        reason: err.reason,
        where: whereOf(blockIndex)
      });
    }
  }
  let fin = finalize(prepared, results, acceptOpts);
  for (const r of fin.rejected) {
    if (!rejectReasonByBlock.has(r.blockIndex)) rejectReasonByBlock.set(r.blockIndex, r.reason);
  }
  if (fin.rejected.length > 0) {
    diag("\u9996\u8F6E\u88AB\u62D2", {
      count: fin.rejected.length,
      detail: fin.rejected.slice(0, 20).map((r: any) => `#${r.blockIndex} ${r.reason} @${whereOf(r.blockIndex)}`)
    });
  }
  if (!aborted && retryRejected > 0) {
    const acceptedSoFar = new Set(fin.accepted);
    diag("retry: \u88AB\u62D2\u5757\u91CD\u6295\u5F00\u59CB", {
      maxRounds: retryRejected,
      blocks: [...rejectReasonByBlock.keys()].filter((i: any) => !acceptedSoFar.has(i) && !errorByBlock.has(i)).length,
      reasons: [...rejectReasonByBlock.entries()].filter(([i]: any) => !acceptedSoFar.has(i) && !errorByBlock.has(i)).slice(0, 8).map(([i, r]: any) => `#${i} ${r}`)
    });
    const unitCountByBlock = /* @__PURE__ */ new Map();
    for (const u of units) unitCountByBlock.set(u.job.blockIndex, (unitCountByBlock.get(u.job.blockIndex) ?? 0) + 1);
    for (let round = 1; round <= retryRejected; round++) {
      const pending = /* @__PURE__ */ new Map();
      for (const unit of units) {
        const idx = unit.job.blockIndex;
        if (acceptedSoFar.has(idx) || errorByBlock.has(idx)) continue;
        if ((unitCountByBlock.get(idx) ?? 0) > 1) continue;
        if (!rejectReasonByBlock.has(idx)) continue;
        if (!pending.has(idx)) pending.set(idx, unit);
      }
      if (pending.size === 0) break;
      for (const [blockIndex, unit] of pending) {
        if (opts.shouldAbort?.()) {
          aborted = true;
          break;
        }
        const job = unit.job;
        const piece = job.masked.slice(unit.from, unit.to);
        const bodyText = splitByPunctGap(piece).text;
        if (bodyText.trim() === "") continue;
        const lastReason = rejectReasonByBlock.get(blockIndex) ?? "\u672A\u77E5\u539F\u56E0";
        attemptNo++;
        opts.onAttempt?.({
          blockIndex,
          chunkIndex: 0,
          chunkCount: 1,
          attempt: attemptNo,
          retryReason: lastReason
        });
        const res = await chat(
          {
            baseUrl: opts.model.baseUrl,
            apiKey: opts.model.apiKey,
            model: opts.model.model,
            system,
            user: buildUserMessage({
              text: bodyText,
              contextBefore: contextOf(blockIndex).before,
              contextAfter: contextOf(blockIndex).after
            }),
            maxTokens: completionBudget(bodyText.length, opts.maxTokens),
            reasoning: false
          },
          opts.fetcher
        );
        requests += res.attempts;
        if (res.usage) {
          usage = {
            input: usage.input + res.usage.input,
            cachedInput: usage.cachedInput + res.usage.cachedInput,
            output: usage.output + res.usage.output
          };
        }
        if (!res.ok || typeof res.text !== "string") {
          errorByBlock.set(blockIndex, { reason: res.error ?? "\u54CD\u5E94\u4E3A\u7A7A", kind: res.failureKind ?? "network" });
          continue;
        }
        const headIn = /^\s*/.exec(bodyText)?.[0] ?? "";
        const tailIn = /\s*$/.exec(bodyText)?.[0] ?? "";
        const body = headIn + res.text.replace(/^\s+/, "").replace(/\s+$/, "") + tailIn;
        const picked = pickValidOutput(job, body, acceptOpts) ?? body;
        results.push({ blockIndex, output: reapplyPunctGaps(picked) });
        retriedBlocks.push(blockIndex);
        done++;
        opts.onProgress?.(done, total, `\u5757#${blockIndex} \u91CD\u8BD5`);
      }
      if (aborted) break;
      fin = finalize(prepared, results, acceptOpts);
      for (const r of fin.rejected) rejectReasonByBlock.set(r.blockIndex, r.reason);
      for (const i of fin.accepted) acceptedSoFar.add(i);
    }
  }
  return {
    preview: fin.text,
    accepted: fin.accepted,
    // 重投后通过的块，首轮的失败记录不该再出现在结果里：
    // 否则报告会同时说「块#0 被拒」和「块#0 已写入」，自相矛盾。
    // 日志里已经留下了「首轮被拒」这一行，追溯不受影响。
    rejected: [
      ...failed.filter((f: any) => !retriedBlocks.includes(f.blockIndex)),
      ...fin.rejected.filter((r: any) => !retriedBlocks.includes(r.blockIndex))
    ],
    skipped,
    replacements: fin.replacements,
    structureOk: fin.structureOk,
    aborted,
    requests,
    retriedBlocks,
    // H13：中止且已有通过校验的块 → 允许带着这部分进 Diff 审阅
    abortedWithPartial: aborted && fin.accepted.length > 0,
    usage
  };
}

export { acceptOptionsFor, runPipeline };
