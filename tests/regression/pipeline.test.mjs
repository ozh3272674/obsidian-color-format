import { test } from "node:test";
import assert from "node:assert/strict";
import { loadMain } from "../_harness.mjs";

const cf = loadMain();

test("diffLines: 标记增删改并生成 hunks", () => {
  const r = cf.diffLines("甲\n乙\n丙\n", "甲\n乙改\n丙\n丁\n");
  assert.equal(r.identical, false);
  assert.ok(r.lines.some((l) => l.kind === "del" && l.text === "乙"));
  assert.ok(r.lines.some((l) => l.kind === "add" && l.text === "乙改"));
  assert.ok(r.hunks.length >= 1);
  assert.equal(typeof cf.describeDiff(r), "string");
  assert.match(cf.describeDiff(r), /处差异/);
});

test("diffLines: ignoreWhitespace 时只差空白的行视为 equal", () => {
  const r = cf.diffLines("甲 乙\n", "甲  乙\n", { ignoreWhitespace: true });
  assert.equal(r.identical, true);
  assert.equal(r.added, 0);
  assert.equal(r.removed, 0);
});

test("foldUnchanged: 折叠远离差异的未更改行", () => {
  const before = Array.from({ length: 20 }, (_, i) => `行${i}`).join("\n") + "\n";
  const after = before.replace("行10", "行十");
  const r = cf.diffLines(before, after);
  const folded = cf.foldUnchanged(r, 2);
  assert.ok(folded.lines.length < r.lines.length);
  assert.ok(folded.foldedAbove.size >= 1);
});

test("prepare: 生成正文块与统计，纯保护区时无 jobs", () => {
  const p = cf.prepare("第一段\n\n第二段\n");
  assert.equal(p.jobs.length, 1);
  assert.equal(p.plan.blocks.length, 1);
  assert.equal(p.skipped.length, 0);
  const onlyHeading = cf.prepare("# 只有标题\n");
  assert.equal(onlyHeading.jobs.length, 0);
});

test("acceptModelOutput: 原样输出通过；改写核心字序拒绝", () => {
  const p = cf.prepare("这是一句话。\n");
  const job = p.jobs[0];
  const ok = cf.acceptModelOutput(job, job.masked);
  assert.equal(ok.ok, true);
  const bad = cf.acceptModelOutput(job, "这是一句话改了。");
  assert.equal(bad.ok, false);
});

test("acceptModelOutput: 占位符缺失被拒", () => {
  const p = cf.prepare("这是 **加粗** 正文。\n");
  const job = p.jobs[0];
  const first = String.fromCharCode(0xe000);
  const bad = cf.acceptModelOutput(job, job.masked.replace(first, ""));
  assert.equal(bad.ok, false);
});

test("acceptModelOutput: 行尾空格/硬换行合并不在结构闸门内", () => {
  const p = cf.prepare("第一行  \n第二行\n");
  const job = p.jobs[0];
  const merged = cf.acceptModelOutput(job, "第一行第二行\n");
  assert.equal(merged.ok, true);
});

test("pickValidOutput: 从代码块/带前缀输出中挑出合法候选", () => {
  const p = cf.prepare("正文\n");
  const job = p.jobs[0];
  const fenced = "```text\n正文\n```";
  assert.equal(cf.pickValidOutput(job, fenced), "正文");
  const prefixed = "以下是结果：\n正文";
  assert.equal(cf.pickValidOutput(job, prefixed), "正文");
  const bad = "完全不同的内容";
  assert.equal(cf.pickValidOutput(job, bad), null);
});

test("finalize/decideOutcome: 通过块生成写回 changes", () => {
  const p = cf.prepare("正文。\n");
  const fin = cf.finalize(p, [{ blockIndex: p.jobs[0].blockIndex, output: "正文！" }]);
  assert.equal(fin.structureOk, true);
  assert.ok(fin.accepted.includes(p.jobs[0].blockIndex));
  const outcome = cf.decideOutcome(fin, p);
  assert.equal(outcome.kind, "write");
  assert.ok(outcome.changes.length > 0);
});

test("B-21: 连续列表/引用行合并为一个块并保护行前缀", () => {
  const src = "- 甲，乙\n> 丙。\n";
  const plan = cf.slice(src);
  assert.equal(plan.blocks.length, 1);
  assert.equal(plan.source.slice(plan.blocks[0].from, plan.blocks[0].to), "- 甲，乙\n> 丙。");
  const prepared = cf.prepare(src);
  assert.equal(prepared.jobs.length, 1);
  const job = prepared.jobs[0];
  assert.equal(job.masked.includes("- "), false);
  assert.equal(job.tokens.filter((t) => /prefix/.test(t.kind)).length, 2);
  const out = job.masked.replace("，", "！").replace("。", "？");
  const fin = cf.finalize(prepared, [{ blockIndex: job.blockIndex, output: out }]);
  assert.equal(fin.structureOk, true);
  assert.equal(fin.text, "- 甲！乙\n> 丙？\n");
});

test("B-30: 大文档仅中间改动时 diff 仍保持正确行号与增删数", () => {
  const beforeLines = Array.from({ length: 2000 }, (_, i) => `行${i}`);
  const afterLines = beforeLines.slice();
  afterLines[1000] = "行1000改";
  const r = cf.diffLines(beforeLines.join("\n") + "\n", afterLines.join("\n") + "\n");
  assert.equal(r.added, 1);
  assert.equal(r.removed, 1);
  assert.equal(r.identical, false);
  const del = r.lines.find((l) => l.kind === "del");
  const add = r.lines.find((l) => l.kind === "add");
  assert.equal(del.beforeLine, 1001);
  assert.equal(add.afterLine, 1001);
  assert.equal(r.lines[r.lines.length - 1].beforeLine, 2000);
});

test("B-33: finalize 同一 blockIndex 重复结果只计一次（以后一次为准）", () => {
  const p = cf.prepare("正文。\n");
  const idx = p.jobs[0].blockIndex;
  const fin = cf.finalize(p, [
    { blockIndex: idx, output: "完全不同的内容" },
    { blockIndex: idx, output: "正文！" },
  ]);
  assert.equal(fin.structureOk, true);
  assert.deepEqual(fin.accepted, [idx]);
});

test("decideOutcome: 无通过块返回 skip；有通过但无变化返回 no-change", () => {
  const p = cf.prepare("正文。\n");
  const none = cf.decideOutcome({
    aborted: false, structureOk: true, accepted: [], rejected: [], replacements: new Map(), skipped: [], requests: 0,
  }, p);
  assert.equal(none.kind, "skip");
  assert.equal(none.reason, "no-accepted");
  const base = {
    aborted: false, structureOk: true, accepted: [0], rejected: [], replacements: new Map([[0, "正文。"]]), skipped: [], requests: 1,
  };
  const same = cf.decideOutcome(base, p);
  assert.equal(same.kind, "skip");
  assert.equal(same.reason, "no-change");
});

test("decideOutcome: 中止且无部分结果返回 aborted skip", () => {
  const p = cf.prepare("正文。\n");
  const out = cf.decideOutcome({
    aborted: true, abortedWithPartial: false, structureOk: true, accepted: [], rejected: [], replacements: new Map(), skipped: [], requests: 0,
  }, p);
  assert.equal(out.kind, "skip");
  assert.equal(out.reason, "aborted");
});

test("D-08: 中止且有部分结果仍返回 write，保持审阅窗流程", () => {
  const p = cf.prepare("正文。\n");
  const out = cf.decideOutcome({
    aborted: true, abortedWithPartial: true, structureOk: true,
    accepted: [0], rejected: [], replacements: new Map([[0, "正文！"]]), skipped: [], requests: 1,
  }, p);
  assert.equal(out.kind, "write");
  assert.equal(out.changes.length, 1);
});

test("gate: resolveCommitRange 文档指纹相同才放行", () => {
  const fp = cf.fingerprint;
  assert.equal(cf.resolveCommitRange({ docBefore: "甲", docNow: "甲", fingerprint: fp }).ok, true);
  assert.equal(cf.resolveCommitRange({ docBefore: "甲", docNow: "乙", fingerprint: fp }).ok, false);
});

test("gate: checkSelectionSpan 跨度异常拒绝", () => {
  assert.equal(cf.checkSelectionSpan("甲乙", 0, 2).ok, true);
  assert.equal(cf.checkSelectionSpan("甲乙", 0, 5).ok, false);
});

test("fingerprint: 同文本稳定、不同文本不同", () => {
  assert.equal(cf.fingerprint("甲乙"), cf.fingerprint("甲乙"));
  assert.notEqual(cf.fingerprint("甲乙"), cf.fingerprint("甲丙"));
});

test("localSegment: splitByPunctGap 在句末标点+单空格处切段", () => {
  const line = "第一句话。 第二句话。 第三句话。";
  const parts = cf.splitByPunctGap(line, { minParaLen: 1, minHits: 1 });
  assert.ok(parts.text.includes("第一句话。\n\n第二句话。\n\n第三句话。"));
  const re = cf.reapplyPunctGaps(parts.text, parts.breakOffsets ?? []);
  assert.equal(typeof re, "string");
});

test("localSegment: isBreakAt 只认句末标点后单一空白", () => {
  const line = "第一句。 第二句";
  assert.ok(cf.isBreakAt(line, line.indexOf(" 第二句")) > 0);
  assert.equal(cf.isBreakAt(line, line.indexOf("第二句")), 0);
  assert.equal(cf.isBreakAt("第一句。  第二句", 7), 0);
});

test("segmentText: 短文本单段；长文本按预算拆分；章节切段", () => {
  const one = cf.segmentText({ text: "短文本", scope: "document" });
  assert.equal(one.length, 1);
  const long = "甲".repeat(2000);
  const many = cf.segmentText({ text: long, scope: "document", targetChars: 100 });
  assert.ok(many.length > 1);
  const chapters = cf.segmentText({
    text: "# 一\n正文\n# 二\n正文\n",
    scope: "document",
    chapters: [{ from: 0, to: 3, title: "# 一" }, { from: 8, to: 11, title: "# 二" }],
  });
  assert.ok(chapters.some((s) => s.chapterTitle === "# 一"));
  assert.ok(chapters.some((s) => s.chapterTitle === "# 二"));
});

test("chunker: splitBlock 覆盖全文", () => {
  const text = "甲。".repeat(100);
  const parts = cf.splitBlock(text, 30);
  assert.equal(parts[0].from, 0);
  assert.equal(parts[parts.length - 1].to, text.length);
});

test("runPipeline: 假 fetcher 返回原样文本时完成一轮并记录请求", async () => {
  const prepared = cf.prepare("这是一段正文。\n");
  const calls = [];
  const fetcher = async (url, init) => {
    calls.push({ url, init });
    const body = JSON.parse(init.body);
    const user = body.messages.find((m) => m.role === "user").content;
    const m = /【待校对正文】\n([\s\S]*?)\n\n（只输出上方/.exec(user);
    const text = m ? m[1] : "这是一段正文。";
    return {
      status: 200,
      text: JSON.stringify({
        choices: [{ message: { content: text }, finish_reason: "stop" }],
        usage: { prompt_tokens: 10, completion_tokens: 5 },
      }),
    };
  };
  const result = await cf.runPipeline(prepared, {
    fetcher,
    model: { baseUrl: "https://api.deepseek.com", apiKey: "sk-test-123456", model: "deepseek-chat" },
    maxTokens: 4096,
    features: { punctuation: true },
    range: "document",
    retryRejected: 0,
    skill: "",
    taskPrompts: {},
  });
  assert.equal(calls.length, 1);
  assert.equal(calls[0].url, "https://api.deepseek.com/chat/completions");
  assert.equal(result.structureOk, true);
  assert.ok(result.accepted.length >= 1);
  assert.equal(result.aborted, false);
});

test("P5-2: runPipeline 单块跨多 unit 时按区间请求并拼接结果", async () => {
  const text = "第一句话。第二句话。第三句话。第四句话。第五句话。\n";
  const prepared = cf.prepare(text, { maxTokens: 12 });
  assert.equal(prepared.jobs.length, 1);
  const calls = [];
  const fetcher = async (url, init) => {
    calls.push(url);
    const body = JSON.parse(init.body);
    const user = body.messages.find((m) => m.role === "user").content;
    const m = /【待校对正文】\n([\s\S]*?)\n\n（只输出上方/.exec(user);
    const out = m ? m[1] : "";
    return {
      status: 200,
      text: JSON.stringify({ choices: [{ message: { content: out }, finish_reason: "stop" }] }),
    };
  };
  const result = await cf.runPipeline(prepared, {
    fetcher,
    model: { baseUrl: "https://api.deepseek.com", apiKey: "sk-test-123456", model: "deepseek-chat" },
    maxTokens: 12,
    features: { punctuation: true },
    range: "document",
    retryRejected: 0,
    skill: "",
    taskPrompts: {},
  });
  assert.ok(calls.length > 1);
  assert.equal(result.structureOk, true);
  assert.deepEqual(result.accepted, [0]);
  assert.ok(result.preview.includes("第五句话。"));
});

test("P5-2/B-32: 单块跨多 unit 被拒后不重投", async () => {
  const text = "第一句话。第二句话。第三句话。第四句话。第五句话。\n";
  const prepared = cf.prepare(text, { maxTokens: 12 });
  let unitCalls = 0;
  const echoFetcher = async (url, init) => {
    unitCalls += 1;
    const body = JSON.parse(init.body);
    const user = body.messages.find((m) => m.role === "user").content;
    const m = /【待校对正文】\n([\s\S]*?)\n\n（只输出上方/.exec(user);
    const out = m ? m[1] : "";
    return {
      status: 200,
      text: JSON.stringify({ choices: [{ message: { content: out }, finish_reason: "stop" }] }),
    };
  };
  const baseOpts = {
    model: { baseUrl: "https://api.deepseek.com", apiKey: "sk-test-123456", model: "deepseek-chat" },
    maxTokens: 12,
    features: { punctuation: true },
    range: "document",
    retryRejected: 0,
    skill: "",
    taskPrompts: {},
  };
  await cf.runPipeline(prepared, { ...baseOpts, fetcher: echoFetcher });
  const expectedCalls = unitCalls;
  assert.ok(expectedCalls > 1);
  let badCalls = 0;
  const badFetcher = async (url, init) => {
    badCalls += 1;
    if (badCalls === 1) {
      return {
        status: 200,
        text: JSON.stringify({ choices: [{ message: { content: "完全不同的内容" }, finish_reason: "stop" }] }),
      };
    }
    return echoFetcher(url, init);
  };
  const rejected = await cf.runPipeline(prepared, { ...baseOpts, fetcher: badFetcher, retryRejected: 2 });
  assert.equal(badCalls, expectedCalls);
  assert.equal(rejected.accepted.length, 0);
  assert.ok(rejected.rejected.length > 0);
});

test("pickValidOutput: 首轮被拒后重投一次可恢复（假 fetcher 第一次乱改、第二次原样）", async () => {
  const prepared = cf.prepare("这是一段正文。\n");
  let n = 0;
  const fetcher = async () => {
    n += 1;
    const text = n === 1 ? "完全被改写的另一段" : "这是一段正文。";
    return {
      status: 200,
      text: JSON.stringify({ choices: [{ message: { content: text }, finish_reason: "stop" }] }),
    };
  };
  const result = await cf.runPipeline(prepared, {
    fetcher,
    model: { baseUrl: "https://api.deepseek.com", apiKey: "sk-test-123456", model: "deepseek-chat" },
    maxTokens: 4096,
    features: { punctuation: true },
    range: "document",
    retryRejected: 1,
    skill: "",
    taskPrompts: {},
  });
  assert.equal(n, 2);
  assert.equal(result.structureOk, true);
  assert.equal(result.rejected.length, 0);
});

test("T-05: attributeDocDiffs 定位破坏文档结构的块并可回退；无差异返回 null", () => {
  const p = cf.prepare("正文。\n");
  const idx = p.jobs[0].blockIndex;
  const repl = new Map([[idx, "正文。\n\n- 列表项"]]);
  const diffs = cf.diffStructure(p.plan.source, cf.reflow(p.plan, repl).text, ["hardBreak"]);
  assert.ok(diffs.some((d) => d.key === "listItem"), JSON.stringify(diffs));
  const attr = cf.attributeDocDiffs(p, [idx], repl, diffs);
  assert.deepEqual(attr.drop, [idx]);
  assert.match(attr.detail, /listItem/);
  assert.equal(cf.attributeDocDiffs(p, [idx], repl, []), null);
});

test("T-06: runPipeline 应中止时不发请求；部分完成后中止保留已完成块", async () => {
  const source = "# 第1章 A\n\n正文一。\n\n# 第2章 B\n\n正文二。\n";
  const prepared = cf.prepare(source);
  assert.ok(prepared.jobs.length >= 2);
  const base = {
    model: { baseUrl: "https://api.deepseek.com", apiKey: "sk-test-123456", model: "deepseek-chat" },
    maxTokens: 4096,
    features: { punctuation: true },
    range: "document",
    retryRejected: 0,
    skill: "",
    taskPrompts: {},
  };
  let calls = 0;
  const fetcher = async () => {
    calls += 1;
    return { status: 200, text: JSON.stringify({ choices: [{ message: { content: "x" }, finish_reason: "stop" }] }) };
  };
  const none = await cf.runPipeline(prepared, { ...base, fetcher, shouldAbort: () => true });
  assert.equal(calls, 0);
  assert.equal(none.aborted, true);
  assert.equal(none.accepted.length, 0);
  assert.equal(none.abortedWithPartial, false);

  let doneCalls = 0;
  const echoFetcher = async (_url, init) => {
    doneCalls += 1;
    const body = JSON.parse(init.body);
    const user = body.messages.find((m) => m.role === "user").content;
    const m = /【待校对正文】\n([\s\S]*?)\n\n（只输出上方/.exec(user);
    return { status: 200, text: JSON.stringify({ choices: [{ message: { content: m ? m[1] : "" }, finish_reason: "stop" }] }) };
  };
  const partial = await cf.runPipeline(prepared, { ...base, fetcher: echoFetcher, shouldAbort: () => doneCalls >= 1 });
  assert.equal(doneCalls, 1);
  assert.equal(partial.aborted, true);
  assert.equal(partial.accepted.length, 1);
  assert.equal(partial.abortedWithPartial, true);
});
