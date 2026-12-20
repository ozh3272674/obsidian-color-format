import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { loadMain, obsidianStub } from "../_harness.mjs";

const cf = loadMain();
const enc = new TextEncoder();
const bytesOf = (s) => enc.encode(s);
const settings = { previewBeforeApply: true, recursive: true, backupDir: "_backups/doc-organizer" };

function planSingle(path, text, existingPaths = []) {
  return cf.planOrganizer({
    targetPath: path,
    isFolder: false,
    files: [{ path, text }],
    existingPaths,
    settings,
  });
}
function planFolder(path, files, existingPaths = []) {
  return cf.planOrganizer({
    targetPath: path,
    isFolder: true,
    files: files.map(([p, text]) => ({ path: p, text })),
    existingPaths: existingPaths.length ? existingPaths : files.map(([p]) => p),
    settings,
  });
}

test("organizer: 中文数字与换行归一/编码探测", () => {
  assert.equal(cf.parseChineseNumber("一"), 1);
  assert.equal(cf.parseChineseNumber("十"), 10);
  assert.equal(cf.parseChineseNumber("十一"), 11);
  assert.equal(cf.parseChineseNumber("二十一"), 21);
  assert.equal(cf.parseChineseNumber("一百零二"), 102);
  assert.equal(cf.parseChineseNumber("两千"), 2000);
  assert.equal(cf.normalizeLineEndings("a\r\nb\rc\n\rd"), "a\nb\nc\nd");
  const utf = cf.decodeSourceBytes(bytesOf("第一段"));
  assert.equal(utf.text, "第一段");
  assert.equal(utf.encoding, "UTF-8");
});

test("organizer: 多章拆分、标题规范化、前置内容、清理与标题补全", () => {
  const src = [
    "---",
    "title: 下载元数据",
    "---",
    "【测试书】作者：某人",
    "——————",
    "第一章 下山",
    "",
    "　　正文甲。",
    "",
    "第 2 章：约定",
    "",
    "正文乙。",
    "",
    "引子 雪夜",
    "",
    "正文丙。",
    "",
    "第3章",
    "第3章：空山新雨后",
    "",
    "正文丁。",
    "",
    "第4章 尾声",
    "",
    "正文戊。",
    "",
  ].join("\n");
  const plan = planSingle("合集.md", src);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  assert.equal(plan.operations.length, 1);
  const op = plan.operations[0];
  assert.equal(op.kind, "split");
  assert.equal(op.sourcePath, "合集.md");
  assert.deepEqual(op.trashPaths, ["合集.md"]);
  assert.deepEqual(op.outputs.map((o) => o.title), [
    "第1章 下山",
    "第2章 约定",
    "第0章 序章 雪夜",
    "第3章 空山新雨后",
    "第4章 尾声",
  ]);
  assert.deepEqual(op.outputs.map((o) => o.path), [
    "第1章 下山.md",
    "第2章 约定.md",
    "第0章 序章 雪夜.md",
    "第3章 空山新雨后.md",
    "第4章 尾声.md",
  ]);
  assert.equal(op.outputs[0].content, "# 第1章 下山\n\n正文甲。\n");
  assert.equal(op.outputs[2].content, "# 第0章 序章 雪夜\n\n正文丙。\n");
  assert.equal(op.outputs[3].content, "# 第3章 空山新雨后\n\n正文丁。\n");
  assert.equal(plan.cleanup.frontmatterLines, 3);
  assert.equal(plan.cleanup.downloaderHeaders, 1);
  assert.equal(plan.cleanup.separators, 1);
});

test("organizer: 模板残留清理、硬折行、段首缩进与行尾空格", () => {
  const src = [
    "**标题 作者**",
    "",
    "第1章 开始",
    "",
    "1",
    "",
    "white",
    "",
    "Include front/back template",
    "",
    "2024年11月12日晚上8点31分",
    "",
    "——————",
    "",
    "　　第一段被硬  ",
    "折行。",
    "",
    "第二段  ",
    "",
    "第三段尾行两个空格  ",
    "续行。",
    "",
    "第2章 继续",
    "",
    "第二章正文。",
    "",
  ].join("\n");
  const plan = planSingle("清理.md", src);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  const out = plan.operations[0].outputs[0];
  assert.equal(out.content, "# 第1章 开始\n\n第一段被硬折行。\n\n第二段\n\n第三段尾行两个空格续行。\n");
  assert.equal(plan.cleanup.isolatedNumbers, 1);
  assert.equal(plan.cleanup.styleWords, 1);
  assert.equal(plan.cleanup.templateInstructions, 1);
  assert.equal(plan.cleanup.timestamps, 1);
  assert.equal(plan.cleanup.separators, 1);
  assert.equal(plan.cleanup.downloaderHeaders, 1);
});

test("organizer: 粘连标题拆分，前缀归入上一章", () => {
  const src = [
    "# 第1章 开始",
    "",
    "正文第一段。",
    "",
    '这是上一章末句  第2章 约定  "很真实。"陈旭泽评价道。',
    "",
    "后续正文。",
    "",
  ].join("\n");
  const plan = planSingle("粘连.md", src);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  const outs = plan.operations[0].outputs;
  assert.deepEqual(outs.map((o) => o.title), ["第1章 开始", "第2章 约定"]);
  assert.equal(outs[0].content, "# 第1章 开始\n\n正文第一段。\n\n这是上一章末句\n");
  assert.equal(outs[1].content, '# 第2章 约定\n\n"很真实。"陈旭泽评价道。\n\n后续正文。\n');
});

test("organizer: 无标题开头内容不丢弃，作为第0章序章保存", () => {
  const src = ["开头没有标题的内容。", "", "# 第1章 开始", "", "正文。", ""].join("\n");
  const plan = planSingle("开头.md", src);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  const outs = plan.operations[0].outputs;
  assert.deepEqual(outs.map((o) => o.title), ["第0章 序章", "第1章 开始"]);
  assert.equal(outs[0].content, "# 第0章 序章\n\n开头没有标题的内容。\n");
});

test("organizer: 重复标题加后缀并同步 H1；重号/缺号/数据问题进报告，不擅自改号", () => {
  const src = [
    "# 第1章 同一个标题",
    "甲。",
    "# 第1章 同一个标题",
    "乙。",
    "# 第3章 另一个标题",
    "丙。",
  ].join("\n");
  const plan = planSingle("重号.md", src);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  const outs = plan.operations[0].outputs;
  assert.deepEqual(outs.map((o) => o.title), ["第1章 同一个标题", "第1章 同一个标题（2）", "第3章 另一个标题"]);
  assert.deepEqual(outs.map((o) => o.path), ["第1章 同一个标题.md", "第1章 同一个标题（2）.md", "第3章 另一个标题.md"]);
  assert.match(outs[1].content, /^# 第1章 同一个标题（2）\n\n乙。\n$/);
  assert.ok(plan.anomalies.some((a) => a.includes("重复章号") && a.includes("1")));
  assert.ok(plan.anomalies.some((a) => a.includes("缺号") && a.includes("2")));
});

test("organizer: 显式版本标题保留双版本并加版本后缀", () => {
  const src = [
    "# 原版",
    "# 第1章 开始",
    "原版正文。",
    "2024修订版",
    "# 第1章 开始",
    "修订版正文。",
  ].join("\n");
  const plan = planSingle("多版本.md", src);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  const outs = plan.operations[0].outputs;
  assert.deepEqual(outs.map((o) => o.title), ["第1章 开始（原版）", "第1章 开始（2024修订版）"]);
  assert.deepEqual(outs.map((o) => o.content), [
    "# 第1章 开始（原版）\n\n原版正文。\n",
    "# 第1章 开始（2024修订版）\n\n修订版正文。\n",
  ]);
});

test("organizer: 文件夹递归自动判定——单章改名、多章拆分、区间/无关文件跳过", () => {
  const files = [
    ["作品/【娱乐圈的不正常系统】第一章 狐媚性奴杨幂.md", "# 第一章 狐媚性奴杨幂\n\n正文甲。\n"],
    ["作品/【书】12 章 偷窥妈妈.md", "# 12 章 偷窥妈妈\n\n正文十二。\n"],
    ["作品/第 2 章：约定.md", "# 第02章：约定\n\n正文乙。\n"],
    ["作品/Chapter 03: Intro.md", "# Chapter 03: Intro\n\nEnglish body.\n"],
    ["作品/第1-3章.md", "# 区间文件\n"],
    ["作品/普通文档.md", "普通内容。\n"],
    ["作品/子目录/合集.md", "第1章 开始\n甲。\n第2章 继续\n乙。\n"],
  ];
  const plan = planFolder("作品", files);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  const bySource = new Map(plan.operations.map((o) => [o.sourcePath, o]));
  const op1 = bySource.get("作品/【娱乐圈的不正常系统】第一章 狐媚性奴杨幂.md");
  assert.equal(op1.kind, "rename");
  assert.equal(op1.targetPath, "作品/第1章 狐媚性奴杨幂.md");
  assert.equal(op1.content, "# 第1章 狐媚性奴杨幂\n\n正文甲。\n");
  assert.equal(bySource.get("作品/【书】12 章 偷窥妈妈.md").targetPath, "作品/第12章 偷窥妈妈.md");
  assert.equal(bySource.get("作品/第 2 章：约定.md").targetPath, "作品/第2章 约定.md");
  assert.equal(bySource.get("作品/第 2 章：约定.md").content, "# 第2章 约定\n\n正文乙。\n");
  assert.equal(bySource.get("作品/Chapter 03: Intro.md").targetPath, "作品/Chapter 3 Intro.md");
  assert.equal(bySource.get("作品/Chapter 03: Intro.md").content, "# Chapter 3 Intro\n\nEnglish body.\n");
  const split = bySource.get("作品/子目录/合集.md");
  assert.equal(split.kind, "split");
  assert.deepEqual(split.outputs.map((o) => o.path), ["作品/子目录/第1章 开始.md", "作品/子目录/第2章 继续.md"]);
  assert.ok(plan.skipped.some((s) => s.path === "作品/第1-3章.md" && s.reason.includes("区间")));
  assert.ok(plan.skipped.some((s) => s.path === "作品/普通文档.md"));
});

test("organizer: 同一目录跨文件重名加后缀，校验通过且 H1 与文件名一致", () => {
  const files = [
    ["a/第一章 同名.md", "# 第一章 同名\n\n甲。\n"],
    ["a/第1章 同名.md", "# 第1章 同名\n\n乙。\n"],
  ];
  const plan = planFolder("a", files);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  const targets = plan.operations.filter((o) => o.kind === "rename").map((o) => o.targetPath).sort();
  assert.deepEqual(targets, ["a/第1章 同名（2）.md"]);
  const suffixed = plan.operations.find((o) => o.targetPath === "a/第1章 同名（2）.md");
  assert.match(suffixed.content, /^# 第1章 同名（2）\n\n/);
  assert.ok(plan.skipped.some((s) => s.path === "a/第1章 同名.md"));
});

test("organizer: 校验能拦住正文被篡改、伪造段落、重复段落与 H1 不一致", () => {
  const plan = planSingle("校验.md", "# 第1章 标题\n\n原文一段。\n\n原文二段。\n\n# 第2章 另一章\n\n原文三。\n");
  assert.equal(plan.validation.ok, true);
  const tampered = structuredClone(plan);
  tampered.operations[0].outputs[0].content = "# 第1章 标题\n\n原文一段。\n\n编造的内容。\n";
  const v1 = cf.validateOrganizerPlan(tampered);
  assert.equal(v1.ok, false);
  assert.ok(v1.errors.some((e) => e.includes("字符级") || e.includes("段落")));

  const dup = structuredClone(plan);
  dup.operations[0].outputs[0].content = "# 第1章 标题\n\n这是一段被错误重复写入的正文段落。\n\n这是一段被错误重复写入的正文段落。\n";
  const v2 = cf.validateOrganizerPlan(dup);
  assert.equal(v2.ok, false);
  assert.ok(v2.errors.some((e) => e.includes("重复段落")));

  const badName = structuredClone(plan);
  badName.operations[0].outputs[0].path = "作品/乱名.md";
  const v3 = cf.validateOrganizerPlan(badName);
  assert.equal(v3.ok, false);
});

test("organizer: 纯标点/省略号分隔段重复不触发重复段落校验（确认执行可点击）", () => {
  const src = [
    "# 第1章 开始",
    "",
    "正文甲。",
    "",
    "……………………………………………………",
    "",
    "“……”",
    "",
    "正文乙。",
    "",
    "……………………………………………………",
    "",
    "# 第2章 继续",
    "",
    "正文丙。",
    "",
    "# 第3章 再现",
    "",
    "……………………………………………………",
    "",
    "正文丁。",
    "",
  ].join("\n");
  const plan = planSingle("合集.md", src);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  assert.equal(plan.operations.length, 1);
  // 真正重复的正文段落仍然拦截
  const bad = structuredClone(plan);
  bad.operations[0].outputs[1].content = "# 第2章 继续\n\n这是一段被重复写入的较长正文内容。\n\n这是一段被重复写入的较长正文内容。\n";
  const v = cf.validateOrganizerPlan(bad);
  assert.equal(v.ok, false);
  assert.ok(v.errors.some((e) => e.includes("重复段落")));
});

test("organizer: 短对话/感叹/拟声重复段不触发重复段落校验（长正文重复仍拦截）", () => {
  const src = [
    "# 第1章 开始",
    "",
    "「啪啪啪……」",
    "",
    "正文甲内容在这里。",
    "",
    "「啪啪啪……」",
    "",
    "「嗯……」",
    "",
    "「干、干嘛？」",
    "",
    "# 第2章 继续",
    "",
    "「啊啊啊！！」",
    "",
    "正文乙内容在这里。",
    "",
    "「啊啊啊！！」",
    "",
    "「嗯……」",
    "",
  ].join("\n");
  const plan = planSingle("对话重复.md", src);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  assert.equal(plan.operations[0].kind, "split");
  assert.equal(plan.operations[0].outputs.length, 2);
});

test("organizer: AI 辅助任务仅标记缺失标题，手动应用建议后仍通过校验", () => {
  const src = "# 第1章\n\n这是正文，没有本地可确认标题。\n\n# 第2章 已有标题\n\n第二章正文。\n";
  const plan = planSingle("缺标题.md", src);
  assert.equal(plan.aiTasks.length, 1);
  assert.equal(plan.aiTasks[0].kind, "title");
  assert.equal(plan.operations[0].outputs[0].title, "第1章");
  const next = cf.applyOrganizerAiSuggestions(plan, [{ taskId: plan.aiTasks[0].id, title: "雪夜来客" }]);
  assert.equal(next.validation.ok, true, next.validation.errors.join("; "));
  assert.deepEqual(next.operations[0].outputs.map((o) => o.title), ["第1章 雪夜来客", "第2章 已有标题"]);
  assert.match(next.operations[0].outputs[0].content, /^# 第1章 雪夜来客\n\n/);
});

test("organizer: 执行器备份源与覆盖目标、临时目录校验后写入、源移入回收站", async () => {
  const splitSrc = "# 第1章 开始\n\n新正文。\n\n# 第2章 继续\n\n新二。\n";
  const plan = planSingle("作品/合集.md", splitSrc, ["作品/合集.md", "作品/第1章 开始.md"]);
  const files = new Map([
    ["作品/合集.md", splitSrc],
    ["作品/第1章 开始.md", "旧同名文件"],
  ]);
  const log = [];
  const io = {
    exists: async (p) => files.has(p),
    readBytes: async (p) => bytesOf(files.get(p)),
    writeFile: async (p, bytes) => { log.push(["write", p]); files.set(p, new TextDecoder().decode(bytes)); },
    trash: async (p) => { log.push(["trash", p]); files.delete(p); },
    backupFiles: async (entries) => { log.push(["backup", entries.map((e) => e.path)]); return ".obsidian/plugins/color-format/backups/doc-organizer/test"; },
    stageFiles: async (entries) => { log.push(["stage", entries.map((e) => e.path)]); return ".obsidian/plugins/color-format/tmp/test"; },
    cleanupStage: async (p) => { log.push(["cleanup", p]); },
  };
  const report = await cf.executeOrganizerPlan(plan, io);
  assert.equal(report.ok, true, report.errors.join("; "));
  assert.equal(files.get("作品/第1章 开始.md"), "# 第1章 开始\n\n新正文。\n");
  assert.equal(files.has("作品/合集.md"), false);
  const backup = log.find((x) => x[0] === "backup");
  assert.ok(backup && backup[1].includes("作品/合集.md") && backup[1].includes("作品/第1章 开始.md"));
  assert.ok(log.some((x) => x[0] === "stage"));
  assert.ok(log.some((x) => x[0] === "cleanup"));
  assert.ok(log.some((x) => x[0] === "trash" && x[1] === "作品/合集.md"));
  const text = cf.formatOrganizerReport(report);
  assert.match(text, /生成.*2/);
  assert.match(text, /第1章 开始/);
  assert.match(text, /备份/);
});

test("organizer: 写入阶段失败整体回滚，不删源、恢复已覆盖目标", async () => {
  const splitSrc = "# 第1章 开始\n\n新正文。\n\n# 第2章 继续\n\n新二。\n";
  const plan = planSingle("作品/合集.md", splitSrc, ["作品/合集.md", "作品/第1章 开始.md"]);
  const files = new Map([
    ["作品/合集.md", splitSrc],
    ["作品/第1章 开始.md", "旧同名文件"],
  ]);
  let writes = 0;
  const io = {
    exists: async (p) => files.has(p),
    readBytes: async (p) => bytesOf(files.get(p)),
    writeFile: async (p, bytes) => {
      writes += 1;
      if (p !== "作品/第2章 继续.md") files.set(p, new TextDecoder().decode(bytes));
      else throw new Error("disk full");
    },
    trash: async (p) => { files.delete(p); },
    backupFiles: async () => "backup/test",
    stageFiles: async () => "tmp/test",
    cleanupStage: async () => {},
  };
  const report = await cf.executeOrganizerPlan(plan, io);
  assert.equal(report.ok, false);
  assert.equal(files.get("作品/第1章 开始.md"), "旧同名文件");
  assert.ok(files.has("作品/合集.md"));
});

test("organizer: 校验失败时执行器零写入", async () => {
  const plan = planSingle("作品/合集.md", "# 第1章 开始\n\n新正文。\n\n# 第2章 继续\n\n新二。\n");
  plan.operations[0].outputs[0].content = "# 第1章 开始\n\n被篡改。\n";
  let touched = false;
  const io = {
    exists: async () => { touched = true; return false; },
    readBytes: async () => { touched = true; return bytesOf(""); },
    writeFile: async () => { touched = true; },
    trash: async () => { touched = true; },
    backupFiles: async () => { touched = true; return ""; },
    stageFiles: async () => { touched = true; return ""; },
    cleanupStage: async () => {},
  };
  const report = await cf.executeOrganizerPlan(plan, io);
  assert.equal(report.ok, false);
  assert.equal(touched, false);
});

test("organizer: 正文提及「第四章」不误判为新章节（文件名含章节号 + 纯文本首行标题）", () => {
  const name = "【作品】（第4章）.md";
  const src = [
    "第四章 傲娇毒舌jk美少女的初次调教  ",
    "　　旭日东升，美好的一天从万物复苏的早晨开始。  ",
    "　　于睡梦中逐渐苏醒，他首先感觉到的就是清晨的微风。  ",
    "　　　　　　　　　　　　———作者的话———  ",
    "　　时隔两个多月的第四章，希望大家能看得开心，也欢迎在下面评论提出建议  ",
    "与批评，我都会认真看完，然后在后面加以改进。  ",
  ].join("\n");
  const plan = planSingle(name, src);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  assert.equal(plan.operations.length, 1);
  const op = plan.operations[0];
  assert.equal(op.kind, "rename");
  assert.equal(op.targetPath, "第4章 傲娇毒舌jk美少女的初次调教.md");
  assert.match(op.content, /^# 第4章 傲娇毒舌jk美少女的初次调教\n\n/);
  assert.ok(op.content.includes("时隔两个多月的第四章"));
  assert.ok(op.content.includes("作者的话"));
  assert.equal(plan.anomalies.some((a) => a.includes("重复章号")), false);
});

test("organizer: 每行统一带两个半角空格时按残留处理，不把整章段落硬折行合并", () => {
  const src = "第1章 开始  \n第一段。  \n第二段。  \n第2章 继续  \n第三段。  \n";
  const plan = planSingle("全行尾空格.md", src);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  const outs = plan.operations[0].outputs;
  assert.equal(outs[0].content, "# 第1章 开始\n\n第一段。\n\n第二段。\n");
  assert.equal(outs[1].content, "# 第2章 继续\n\n第三段。\n");
});

test("organizer: 文件夹系列文档去除相似作品名前缀并把（1）（2）改为第N章", () => {
  const folder = "被洗脑成性爱人偶的妈妈和妹妹将我调教成绿帽奴的故事";
  const prefix = "【被洗脑成性爱人偶的妈妈和妹妹将我调教成受虐绿奴的故事】";
  const files = [
    [`${folder}/${prefix}（1）.md`, "（1）\n正文一。\n"],
    [`${folder}/${prefix}（2）（调教小男娘，雌化，连锁堕落，5w+）.md`, "（2）\n正文二。\n"],
    [`${folder}/${prefix}（3）（乱伦，受孕，母子，媚药）.md`, "正文三。\n"],
    [`${folder}/${prefix}番外一.md`, "番外（1）（卖淫，乱伦，小男娘，雌堕）\n\n番外正文。\n"],
  ];
  const plan = planFolder(folder, files);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  const byTarget = new Map(plan.operations.filter((o) => o.kind === "rename").map((o) => [o.targetPath, o]));
  assert.deepEqual([...byTarget.keys()].sort(), [
    `${folder}/第1章.md`,
    `${folder}/第2章 调教小男娘，雌化，连锁堕落，5w+.md`,
    `${folder}/第3章 乱伦，受孕，母子，媚药.md`,
    `${folder}/番外一.md`,
  ].sort());
  assert.equal(byTarget.get(`${folder}/第1章.md`).content, "# 第1章\n\n正文一。\n");
  assert.equal(byTarget.get(`${folder}/第2章 调教小男娘，雌化，连锁堕落，5w+.md`).content, "# 第2章 调教小男娘，雌化，连锁堕落，5w+\n\n正文二。\n");
  assert.equal(byTarget.get(`${folder}/第3章 乱伦，受孕，母子，媚药.md`).content, "# 第3章 乱伦，受孕，母子，媚药\n\n正文三。\n");
  assert.equal(byTarget.get(`${folder}/番外一.md`).content, "# 番外一\n\n番外正文。\n");
});

test("organizer: 文件夹系列番外N去除相似作品名前缀并保留番外N 副标题", () => {
  const folder = "被洗脑成性爱人偶的妈妈和妹妹将我调教成绿帽奴的故事";
  const prefix = "【被洗脑成性爱人偶的妈妈和妹妹将我调教成绿帽奴的故事】";
  const files = [
    [`${folder}/${prefix}番外二 沈妙的应酬（NTR,常识改变,自愿受孕）.md`, "番外（2）沈妙的应酬\n\n正文二。\n"],
    [`${folder}/${prefix}番外三 被删除的录像（解密篇，纯剧情）.md`, "番外三——被删除的记录\n\n正文三。\n"],
    [`${folder}/${prefix}番外四（番外标签）.md`, "正文四。\n"],
  ];
  const plan = planFolder(folder, files);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  const byTarget = new Map(plan.operations.filter((o) => o.kind === "rename").map((o) => [o.targetPath, o]));
  assert.deepEqual([...byTarget.keys()].sort(), [
    `${folder}/番外二 沈妙的应酬（NTR,常识改变,自愿受孕）.md`,
    `${folder}/番外三 被删除的录像（解密篇，纯剧情）.md`,
    `${folder}/番外四（番外标签）.md`,
  ].sort());
  assert.equal(byTarget.get(`${folder}/番外二 沈妙的应酬（NTR,常识改变,自愿受孕）.md`).content, "# 番外二 沈妙的应酬（NTR,常识改变,自愿受孕）\n\n正文二。\n");
  assert.equal(byTarget.get(`${folder}/番外三 被删除的录像（解密篇，纯剧情）.md`).content, "# 番外三 被删除的录像（解密篇，纯剧情）\n\n正文三。\n");
  assert.equal(byTarget.get(`${folder}/番外四（番外标签）.md`).content, "# 番外四（番外标签）\n\n正文四。\n");
});

test("organizer: 扩展特殊篇目标题（括号整题/外传/后记/尾声）且不碰不相似前缀", () => {
  const folderA = "黑丝女警队";
  const planA = planFolder(folderA, [
    [`${folderA}/【黑丝女警队】（番外篇一 紫韵失踪的神秘一周）.md`, "正文甲。\n"],
    [`${folderA}/【黑丝女警队】（新春特别篇一）.md`, "正文乙。\n"],
    [`${folderA}/【黑丝女警队】后记.md`, "后记正文。\n"],
    [`${folderA}/【黑丝女警队】番外（1）旧标题.md`, "正文丙。\n"],
  ]);
  assert.equal(planA.validation.ok, true, planA.validation.errors.join("; "));
  const byA = new Map(planA.operations.map((o) => [o.targetPath, o]));
  assert.deepEqual([...byA.keys()].sort(), [
    `${folderA}/番外篇一 紫韵失踪的神秘一周.md`,
    `${folderA}/新春特别篇一.md`,
    `${folderA}/后记.md`,
    `${folderA}/番外1 旧标题.md`,
  ].sort());
  assert.equal(byA.get(`${folderA}/番外篇一 紫韵失踪的神秘一周.md`).content, "# 番外篇一 紫韵失踪的神秘一周\n\n正文甲。\n");
  assert.equal(byA.get(`${folderA}/新春特别篇一.md`).content, "# 新春特别篇一\n\n正文乙。\n");
  assert.equal(byA.get(`${folderA}/后记.md`).content, "# 后记\n\n后记正文。\n");
  assert.equal(byA.get(`${folderA}/番外1 旧标题.md`).content, "# 番外1 旧标题\n\n正文丙。\n");

  const folderB = "某作品";
  const planB = planFolder(folderB, [
    [`${folderB}/【某作品】外传一 漂流的开始.md`, "外传正文。\n"],
    [`${folderB}/【某作品】尾声+完本感言.md`, "尾声正文。\n"],
    [`${folderB}/【其他作品】番外二 无关.md`, "无关正文。\n"],
  ]);
  assert.equal(planB.validation.ok, true, planB.validation.errors.join("; "));
  const byB = new Map(planB.operations.map((o) => [o.targetPath, o]));
  assert.deepEqual([...byB.keys()].sort(), [
    `${folderB}/外传一 漂流的开始.md`,
    `${folderB}/尾声+完本感言.md`,
  ].sort());
  assert.equal(planB.skipped.some((s) => s.path.endsWith("【其他作品】番外二 无关.md")), true);
});

test("organizer: 标题前作者的话与正文分界线不识别为第0章（单章改名并保留作者话）", () => {
  const src = [
    "这一章发完，接下来一两章我会整理之前的剧情，下一章更新前会说明投票。",
    "",
    "说回本章内容，主要是第一次尝试写综艺游戏，希望大家多提建议，谢谢支持！",
    "",
    "***********正*********文*********分*********界*********线*********",
    "",
    "　　　　　　　　　　　　第四章 跑男特辑之塞班岛",
    "",
    "　　正文第一段。",
    "",
    "　　正文第二段。",
  ].join("\n");
  const plan = planSingle("第4章 跑男特辑之塞班岛.md", src);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  assert.equal(plan.operations.length, 1);
  const op = plan.operations[0];
  assert.equal(op.kind, "rename");
  assert.equal(op.targetPath, "第4章 跑男特辑之塞班岛.md");
  assert.match(op.content, /^# 第4章 跑男特辑之塞班岛\n\n这一章发完/);
  assert.ok(op.content.includes("说回本章内容"));
  assert.ok(op.content.includes("正文第一段。"));
  assert.ok(op.content.includes("正文第二段。"));
  assert.equal(op.content.includes("正文分界线"), false);
  assert.equal(op.content.includes("***********正"), false);
  assert.equal(op.content.includes("第四章 跑男特辑之塞班岛"), false);
  assert.equal(plan.operations.some((o) => o.kind === "split" || (o.outputs || []).some((x) => x.title.includes("第0章"))), false);
  assert.ok(op.cleanup.separators >= 1);
});

test("organizer: 作者的话分隔线变体与多章合并（正文开始/正文/横线/不误合并叙事开头）", () => {
  const variants = [
    {
      name: "第5章 杀青宴.md",
      title: "第五章 杀青宴",
      divider: "—————————————————正文开始——————————————————",
      note: "最近一直在写别的东西，所以更新慢了些。下一章会恢复更新，谢谢大家支持！",
    },
    {
      name: "第6章 长夜.md",
      title: "第六章 长夜",
      divider: "——————————————————正文———————————————————",
      note: "这一章其实可以更早写完，但最近忙；下一章会补上，希望大家多多评论、支持，谢谢！",
    },
    {
      name: "第1章 开始.md",
      title: "第一章 开始",
      divider: "**********",
      note: "这一章更新晚了，抱歉，下一章一定加更，谢谢大家支持！",
    },
  ];
  for (const v of variants) {
    const src = [v.note, "", v.divider, "", `　　${v.title}`, "", "　　正文内容。", ""].join("\n");
    const plan = planSingle(v.name, src);
    assert.equal(plan.validation.ok, true, `${v.name}: ${plan.validation.errors.join("; ")}`);
    assert.equal(plan.operations.length, 1, v.name);
    assert.equal(plan.operations[0].kind, "rename", v.name);
    const content = plan.operations[0].content;
    assert.match(content, new RegExp(`^# ${v.name.replace(/\.md$/, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\n\\n`), v.name);
    assert.ok(content.includes(v.note), v.name);
    assert.ok(content.includes("正文内容。"), v.name);
    assert.equal(content.includes(v.divider), false, v.name);
  }

  // H1 已在首行、作者话与正文分界线在章内时同样清理分界线
  const h1First = planSingle("第4章 标题.md", [
    "# 第4章 标题",
    "",
    "作者的话：这一章更新晚了，谢谢大家。",
    "",
    "————正文分界线————",
    "",
    "正文段落。",
    "",
  ].join("\n"));
  assert.equal(h1First.validation.ok, true, h1First.validation.errors.join("; "));
  assert.equal(h1First.operations[0].content.includes("正文分界线"), false);
  assert.ok(h1First.operations[0].content.includes("作者的话"));

  // 叙事开头 + 普通装饰分割线：仍保留第0章，不误当成作者话
  const narrative = planSingle("合集.md", [
    "那是一个风雨交加的夜晚，少年站在山崖边。",
    "",
    "**********",
    "",
    "第一章 开始",
    "",
    "正文甲。",
    "",
    "第二章 继续",
    "",
    "正文乙。",
    "",
  ].join("\n"));
  assert.equal(narrative.validation.ok, true, narrative.validation.errors.join("; "));
  const titles = narrative.operations[0].outputs.map((o) => o.title);
  assert.deepEqual(titles, ["第0章 序章", "第1章 开始", "第2章 继续"]);

  // 多章合集：正文分界线前的作者话并入第一章，不产生第0章
  const multi = planSingle("合集二.md", [
    "更新说明：这一章写得慢，下一章会加更，谢谢大家支持！",
    "",
    "——————正文分界线——————",
    "",
    "第一章 开始",
    "",
    "正文甲。",
    "",
    "第二章 继续",
    "",
    "正文乙。",
    "",
  ].join("\n"));
  assert.equal(multi.validation.ok, true, multi.validation.errors.join("; "));
  assert.equal(multi.operations[0].kind, "split");
  assert.deepEqual(multi.operations[0].outputs.map((o) => o.title), ["第1章 开始", "第2章 继续"]);
  assert.ok(multi.operations[0].outputs[0].content.includes("更新说明"));
  assert.ok(multi.operations[0].outputs[0].content.includes("正文甲。"));
  assert.equal(multi.operations[0].outputs[0].content.includes("正文分界线"), false);
});

test("organizer: 设置默认值、旧配置兼容与设置页新 tab", () => {
  assert.equal(cf.DEFAULT_SETTINGS.docOrganizer.previewBeforeApply, true);
  assert.equal(cf.DEFAULT_SETTINGS.docOrganizer.recursive, true);
  assert.equal(cf.DEFAULT_SETTINGS.docOrganizer.backupDir, "_backups/doc-organizer");
  const merged = cf.mergeSettings({});
  assert.deepEqual(merged.docOrganizer, cf.DEFAULT_SETTINGS.docOrganizer);
  const migrated = cf.mergeSettings({ docOrganizer: { backupDir: ".obsidian/plugins/color-format/backups/doc-organizer" } });
  assert.equal(migrated.docOrganizer.backupDir, "_backups/doc-organizer");
  const dangerous = cf.mergeSettings({ docOrganizer: { backupDir: "D:/vault/.obsidian/plugins/foo/backups" } });
  assert.equal(dangerous.docOrganizer.backupDir, "_backups/doc-organizer");
  const absolute = cf.mergeSettings({ docOrganizer: { backupDir: "D:/备份/doc-organizer" } });
  assert.equal(absolute.docOrganizer.backupDir, "_backups/doc-organizer");
  const traversal = cf.mergeSettings({ docOrganizer: { backupDir: "../outside" } });
  assert.equal(traversal.docOrganizer.backupDir, "_backups/doc-organizer");
  const custom = cf.mergeSettings({ docOrganizer: { previewBeforeApply: false, recursive: false, backupDir: " 我的备份 " } });
  assert.equal(custom.docOrganizer.previewBeforeApply, false);
  assert.equal(custom.docOrganizer.recursive, false);
  assert.equal(custom.docOrganizer.backupDir, "我的备份");
  assert.deepEqual(cf.SETTINGS_TABS.map((t) => t.id), ["overview", "typeset", "palette", "organizer", "ai", "about"]);
  const tab = cf.SETTINGS_TABS.find((t) => t.id === "organizer");
  assert.equal(tab.title, "文档整理");
  const paths = tab.sections.flatMap((s) => s.controls).map((c) => c.path);
  assert.ok(paths.includes("docOrganizer.previewBeforeApply"));
  assert.ok(paths.includes("docOrganizer.recursive"));
  assert.ok(paths.includes("docOrganizer.backupDir"));
  assert.equal(cf.isFileExplorerMenuSource("file-explorer-context-menu"), true);
  assert.equal(cf.isFileExplorerMenuSource("file-explorer"), true);
  assert.equal(cf.isFileExplorerMenuSource("editor-menu"), false);
});

test("B-06/B-39: trashFile 不可用时拒绝硬删除源文件", async () => {
  let deleted = 0;
  const plugin = {
    app: {
      vault: {
        adapter: { getBasePath: () => ".", writeBinary: async () => {} },
        getAbstractFileByPath: () => ({ path: "作品/第1章.md" }),
        delete: async () => { deleted += 1; },
      },
    },
    settings: { docOrganizer: { backupDir: "_backups/doc-organizer" } },
  };
  const io = cf.createVaultOrganizerIO(plugin);
  await assert.rejects(() => io.trash("作品/第1章.md"), /无法移入回收站|回收站/);
  assert.equal(deleted, 0);
});

test("B-08: 正文行内「单空格 + 第N章」不误判为新章节", () => {
  const src = [
    "# 第1章 开始",
    "",
    "正文第一段。",
    "",
    "大家好 第四章 很好看  接下来是正文内容。",
    "",
    "后续正文。",
    "",
  ].join("\n");
  const plan = planSingle("第1章 开始.md", src);
  assert.ok(plan.validation.ok, plan.validation.errors.join("; "));
  const titles = plan.operations.flatMap((o) => o.outputs ? o.outputs.map((x) => x.title) : []);
  assert.equal(titles.some((t) => t.includes("第4章")), false);
  assert.equal(plan.operations.some((o) => o.kind === "split"), false);
});

test("B-09: 多章合集保留加粗的 **作者的话** 行", () => {
  const src = [
    "**作者的话**",
    "",
    "这一章更新晚了，谢谢大家支持！",
    "",
    "————正文分界线————",
    "",
    "第一章 开始",
    "",
    "正文甲。",
    "",
    "第二章 继续",
    "",
    "正文乙。",
    "",
  ].join("\n");
  const plan = planSingle("合集.md", src);
  assert.ok(plan.validation.ok, plan.validation.errors.join("; "));
  assert.equal(plan.operations[0].kind, "split");
  assert.ok(plan.operations[0].outputs[0].content.includes("**作者的话**"));
});

test("B-10: rename 保留合法 Markdown 分隔线（--- / *** / ___）", () => {
  const src = ["# 第一章 标题", "", "正文甲。", "", "---", "", "正文乙。", ""].join("\n");
  const plan = planSingle("旧名.md", src);
  assert.ok(plan.validation.ok, plan.validation.errors.join("; "));
  const op = plan.operations.find((o) => o.kind === "rename");
  assert.ok(op);
  assert.ok(op.content.includes("\n---\n"));
  assert.ok(op.content.includes("正文乙。"));
});

test("B-11: 正文以 # 开头的行不再触发 H1 数量校验失败", () => {
  const src = [
    "# 第1章 开始",
    "",
    "正文甲。",
    "",
    "# 这是正文里的井号行",
    "",
    "# 第2章 继续",
    "",
    "正文乙。",
    "",
  ].join("\n");
  const plan = planSingle("合集.md", src);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  assert.equal(plan.operations[0].kind, "split");
  assert.ok(plan.operations[0].outputs[0].content.includes("# 这是正文里的井号行"));
});

test("B-12: rename 的 H1 在末行且无结尾换行时校验通过", () => {
  const plan = planSingle("旧名.md", "第一章 标题");
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  const op = plan.operations.find((o) => o.kind === "rename");
  assert.ok(op);
  assert.equal(op.targetPath, "第1章 标题.md");
  assert.equal(op.content, "# 第1章 标题");
});

test("B-22（裁决-01）: 区间批量文件名内含多章时按拆分执行", () => {
  const src = ["# 第1章 开始", "", "正文一。", "", "# 第3章 结束", "", "正文三。", ""].join("\n");
  const plan = planSingle("第1-3章.md", src);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  assert.equal(plan.operations[0].kind, "split");
  assert.deepEqual(plan.operations[0].outputs.map((o) => o.title), ["第1章 开始", "第3章 结束"]);
});

test("B-45: 备份失败时执行器中止，不写入、不删源", async () => {
  const src = "# 第1章 开始\n\n新正文。\n\n# 第2章 继续\n\n新二。\n";
  const plan = planSingle("作品/合集.md", src);
  const files = new Map([["作品/合集.md", src]]);
  let wrote = 0;
  let trashed = 0;
  const io = {
    exists: async (p) => files.has(p),
    readBytes: async (p) => bytesOf(files.get(p)),
    writeFile: async () => { wrote += 1; },
    trash: async () => { trashed += 1; },
    backupFiles: async () => { throw new Error("disk full"); },
    stageFiles: async () => { throw new Error("不应进入临时写入阶段"); },
    cleanupStage: async () => {},
  };
  const report = await cf.executeOrganizerPlan(plan, io);
  assert.equal(report.ok, false);
  assert.equal(wrote, 0);
  assert.equal(trashed, 0);
  assert.equal(files.has("作品/合集.md"), true);
});

test("B-45: AI 辅助在未确认/无 Key 时拒绝，空任务不请求", async () => {
  const empty = await cf.runOrganizerAiAssist({ aiTasks: [] }, {});
  assert.equal(empty.used, false);
  assert.equal(empty.requests, 0);
  const task = { id: "t", sourcePath: "a.md", marker: "第1章", snippet: "正文" };
  await assert.rejects(() => cf.runOrganizerAiAssist({ aiTasks: [task] }, { consentAccepted: false, apiKey: "sk-x" }), /发送范围/);
  await assert.rejects(() => cf.runOrganizerAiAssist({ aiTasks: [task] }, { consentAccepted: true, apiKey: "" }), /API Key/);
});

test("organizer: 备份/临时目录走 Vault 适配器，备份清单改名 backup-manifest.json", async () => {
  assert.equal(cf.DEFAULT_ORGANIZER_BACKUP_DIR, "_backups/doc-organizer");
  assert.equal(cf.ORGANIZER_BACKUP_MANIFEST_NAME, "backup-manifest.json");
  const files = new Map();
  const dirs = new Set();
  const adapter = {
    async exists(p) { return files.has(p) || dirs.has(p); },
    async mkdir(p) { dirs.add(p); },
    async writeBinary(p, buf) { files.set(p, new Uint8Array(buf)); },
    async write(p, data) { files.set(p, data); },
    async readBinary(p) {
      const v = files.get(p);
      return v.buffer.slice(v.byteOffset, v.byteOffset + v.byteLength);
    },
    async rmdir(p, recursive) {
      for (const k of [...files.keys()]) {
        if (k === p || (recursive && k.startsWith(p + "/"))) files.delete(k);
      }
      for (const k of [...dirs]) {
        if (k === p || (recursive && k.startsWith(p + "/"))) dirs.delete(k);
      }
    },
  };
  const plugin = {
    app: { vault: { adapter } },
    settings: { docOrganizer: { backupDir: cf.DEFAULT_ORGANIZER_BACKUP_DIR } },
  };
  const io = cf.createVaultOrganizerIO(plugin);
  const backupDir = await io.backupFiles([{ path: "作品/第1章.md", bytes: bytesOf("正文") }]);
  assert.match(backupDir, /^_backups\/doc-organizer\/\d{8}-\d{6}-\d{3}$/);
  assert.ok(files.has(`${backupDir}/作品/第1章.md`));
  assert.ok(files.has(`${backupDir}/backup-manifest.json`));
  assert.equal(files.has(`${backupDir}/manifest.json`), false);
  const manifest = JSON.parse(files.get(`${backupDir}/backup-manifest.json`));
  assert.equal(manifest.files[0].path, "作品/第1章.md");
  const stageDir = await io.stageFiles([{ path: "作品/第1章.md", bytes: bytesOf("正文") }]);
  assert.match(stageDir, /^_backups\/doc-organizer\/\.tmp\/doc-organizer-/);
  assert.ok(files.has(`${stageDir}/作品/第1章.md`));
  await io.cleanupStage(stageDir);
  assert.equal(files.has(`${stageDir}/作品/第1章.md`), false);
});

test("organizer: 文件栏右键菜单注册——仅 .md/文件夹显示「一键整理」", () => {
  const handlers = [];
  const plugin = {
    registerEvent() {},
    app: {
      workspace: {
        on(name, cb) {
          if (name === "file-menu") handlers.push(cb);
          return { name };
        },
      },
    },
  };
  cf.registerOrganizerFileMenu(plugin);
  assert.equal(handlers.length, 1);
  const makeMenu = () => {
    const items = [];
    return {
      items,
      addItem(cb) {
        const item = {
          title: "",
          icon: "",
          click: null,
          setTitle(t) { this.title = t; return this; },
          setIcon(i) { this.icon = i; return this; },
          onClick(fn) { this.click = fn; return this; },
        };
        cb(item);
        items.push(item);
      },
    };
  };
  let menu = makeMenu();
  handlers[0](menu, new obsidianStub.TFile("a.md"), "file-explorer-context-menu");
  assert.equal(menu.items.length, 1);
  assert.equal(menu.items[0].title, "一键整理");
  assert.equal(menu.items[0].icon, "folder-tree");
  assert.equal(typeof menu.items[0].click, "function");

  menu = makeMenu();
  handlers[0](menu, new obsidianStub.TFolder("作品"), "file-explorer-context-menu");
  assert.equal(menu.items.length, 1);

  menu = makeMenu();
  handlers[0](menu, new obsidianStub.TFile("a.txt"), "file-explorer-context-menu");
  assert.equal(menu.items.length, 0);

  menu = makeMenu();
  handlers[0](menu, new obsidianStub.TFile("a.md"), "tab-header");
  assert.equal(menu.items.length, 0);
});

test("T-10: 回收站失败保留已写入目标并报告半完成态", async () => {
  const splitSrc = "# 第1章 开始\n\n新正文。\n\n# 第2章 继续\n\n新二。\n";
  const plan = planSingle("作品/合集.md", splitSrc);
  const files = new Map([["作品/合集.md", splitSrc]]);
  const io = {
    exists: async (p) => files.has(p),
    readBytes: async (p) => bytesOf(files.get(p)),
    writeFile: async (p, bytes) => { files.set(p, new TextDecoder().decode(bytes)); },
    trash: async () => { throw new Error("回收站不可用"); },
    backupFiles: async () => "backup/test",
    stageFiles: async () => "tmp/test",
    cleanupStage: async () => {},
  };
  const report = await cf.executeOrganizerPlan(plan, io);
  assert.equal(report.ok, false);
  assert.ok(report.errors.some((e) => e.includes("回收站")));
  assert.match(report.summary, /目标文件已写入/);
  assert.equal(files.has("作品/合集.md"), true);
  assert.equal(files.has("作品/第1章 开始.md"), true);
  assert.equal(files.has("作品/第2章 继续.md"), true);
});

test("T-10: 预览确认按钮仅在校验通过且有待执行操作时可点；校验失败禁用且不触发执行", () => {
  const src = "# 第1章 开始\n\n新正文。\n\n# 第2章 继续\n\n新二。\n";
  const plan = planSingle("作品/合集.md", src);
  assert.equal(plan.validation.ok, true);
  const confirmed = [];
  const modal = new cf.OrganizerPreviewModal({}, plan, {
    onConfirm: (p) => confirmed.push(p),
    onAiAssist: async (p) => p,
  });
  modal.render();
  let actions = [...obsidianStub.Setting.instances].reverse().find((s) => s._buttons.length > 0);
  let btn = actions._buttons.find((b) => b.text.includes("确认执行"));
  assert.ok(btn);
  assert.equal(btn.disabled, false);
  btn.click();
  assert.equal(confirmed.length, 1);
  assert.equal(confirmed[0], plan);

  const bad = { ...plan, validation: { ok: false, errors: ["校验失败"] } };
  let badConfirmed = 0;
  const modal2 = new cf.OrganizerPreviewModal({}, bad, {
    onConfirm: () => { badConfirmed += 1; },
    onAiAssist: async (p) => p,
  });
  modal2.render();
  actions = [...obsidianStub.Setting.instances].reverse().find((s) => s._buttons.length > 0);
  btn = actions._buttons.find((b) => b.text.includes("确认执行"));
  assert.ok(btn);
  assert.equal(btn.disabled, true);
  btn.click();
  assert.equal(badConfirmed, 0);
});

test("T-10: AI 辅助成功调用后应用标题建议并清理输出标记", async () => {
  const src = "# 第1章\n\n正文一。\n\n# 第2章 已有标题\n\n正文二。\n";
  const plan = planSingle("作品/合集.md", src);
  const task = (plan.aiTasks || [])[0];
  assert.ok(task, "应产生缺失标题 AI 任务");
  const res = await cf.runOrganizerAiAssist(plan, {
    consentAccepted: true,
    apiKey: "sk-test-123456",
    baseUrl: "https://api.example/v1",
    model: "m",
    fetcher: async () => ({
      status: 200,
      text: JSON.stringify({ choices: [{ message: { content: "风起" }, finish_reason: "stop" }] }),
    }),
  });
  assert.equal(res.used, true);
  assert.equal(res.requests, 1);
  assert.equal(res.errors.length, 0);
  assert.equal(res.suggestions[0].taskId, task.id);
  assert.equal(res.suggestions[0].title, "风起");
  assert.ok((res.plan.aiSuggestions || []).some((s) => s.taskId === task.id && s.title === "风起"));
  assert.equal(cf.cleanAiTitle("```\n标题：风起。\n```", "第1章"), "风起");
});

test("T-12: rename 模式正文内容保真、H1 末行无换行、分隔线保留", () => {
  const src = [
    "第一章 风起",
    "",
    "　　正文第一段。",
    "",
    "正文 **加粗** 与 `code`。",
    "",
    "---",
    "",
    "***",
    "",
    "___",
    "",
    "正文第二段。",
    "",
  ].join("\n");
  const plan = planSingle("旧名.md", src);
  assert.equal(plan.validation.ok, true, plan.validation.errors.join("; "));
  const op = plan.operations.find((o) => o.kind === "rename");
  assert.ok(op);
  assert.equal(op.targetPath, "第1章 风起.md");
  assert.equal(
    op.content,
    "# 第1章 风起\n\n　　正文第一段。\n\n正文 **加粗** 与 `code`。\n\n---\n\n***\n\n___\n\n正文第二段。\n"
  );
  const lastLine = planSingle("旧名2.md", "第一章 风起");
  assert.equal(lastLine.validation.ok, true, lastLine.validation.errors.join("; "));
  assert.equal(lastLine.operations.find((o) => o.kind === "rename").content, "# 第1章 风起");
});
