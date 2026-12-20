import { FEATURE_META } from "./data";
var DEFAULT_TAB = "ai";
var RISK_DETAIL: Record<string, string> = {
  dialogue: "\u6A21\u578B\u4F1A\u628A\u5BF9\u767D\u91CD\u65B0\u5F52\u4E00\u5230\u4E00\u79CD\u5F15\u53F7\u4F53\u7CFB\u3002\u591A\u5957\u5F15\u53F7\u6DF7\u7528\u7684\u7A3F\u5B50\u4F1A\u88AB\u7EDF\u4E00\uFF0C\u4F60\u539F\u6765\u7684\u5199\u6CD5\u4E0D\u4F1A\u4FDD\u7559\u3002",
  garble: "\u6A21\u578B\u6309\u4E0A\u4E0B\u6587\u731C\u539F\u672C\u7684\u5B57\u3002\u731C\u9519\u65F6\u5F97\u5230\u7684\u662F\u4E00\u53E5\u901A\u987A\u4F46\u610F\u601D\u4E0D\u5BF9\u7684\u8BDD\uFF0C\u4E14\u65E0\u6CD5\u4ECE\u7ED3\u679C\u53CD\u63A8\u539F\u5B57\u3002",
  maskedChars: "\u6309\u4E0A\u4E0B\u6587\u628A\u661F\u53F7\u731C\u56DE\u6C49\u5B57\u3002\u731C\u4E2D\u7684\u662F\u4E0E\u5426\u65E0\u6CD5\u5728\u7ED3\u679C\u91CC\u533A\u5206\uFF0C\u9700\u8981\u9010\u5904\u6838\u5BF9\u3002",
  watermark: "\u5220\u9664\u5939\u5728\u53E5\u5B50\u4E2D\u95F4\u7684\u9632\u76D7\u7248\u7B26\u53F7\u3002\u82E5\u7B26\u53F7\u672C\u8EAB\u6709\u610F\u4E49\uFF08\u5982\u4E66\u540D\u53F7\u5185\u7684\u88C5\u9970\uFF09\uFF0C\u4F1A\u4E00\u5E76\u88AB\u5220\u3002",
  ads: "\u5220\u9664\u6574\u884C\u7684\u7AD9\u70B9\u63A8\u5E7F\u4E0E\u5F15\u6D41\u6587\u6848\u3002\u884C\u5185\u6709\u6B63\u6587\u7684\u4F5C\u8005\u6309\u8BED\u4E5F\u53EF\u80FD\u88AB\u5224\u4E3A\u7AD9\u5BA3\u800C\u6574\u884C\u5220\u6389\u3002"
};
function riskOf(f: any) {
  if (!f.risky) return void 0;
  return { label: "\u4F1A\u6539\u539F\u6587", detail: RISK_DETAIL[f.key] ?? "\u8FD9\u4E00\u6B65\u7684\u6539\u52A8\u65E0\u6CD5\u4ECE\u7ED3\u679C\u53CD\u63A8\u539F\u6587\u3002" };
}
function featureControl(f: any) {
  const suffix = f.risky ? "\uFF08\u9ED8\u8BA4\u5173\u95ED\uFF09" : "";
  return {
    kind: "toggle",
    path: `features.${f.key}`,
    // 名称不带编号：表格只有「功能名 / 功能介绍 / 功能开关」三列，
    // 编号既不属于任何一列，又会把功能名挤成"H03 补标点"这种非名称形态。
    // H 编号仍保留在 FeatureMeta.code 里，供开发与文档对账，只是不显示。
    name: f.name,
    desc: `${f.desc}${suffix}`,
    risk: riskOf(f),
    after: "save"
  };
}
function featurePromptControl(f: any) {
  return {
    kind: "prompt",
    path: `taskPrompts.${f.key}`,
    promptKey: f.key,
    name: `${f.name} \xB7 \u63D0\u793A\u8BCD`,
    desc: `\u6A21\u578B\u6267\u884C\u300C${f.name}\u300D\u65F6\u4F1A\u770B\u5230\u8FD9\u6BB5\u4EFB\u52A1\u63CF\u8FF0\u3002\u9ED8\u8BA4\u53EA\u8BFB\uFF0C\u70B9\u53F3\u4FA7\u300C\u7F16\u8F91\u300D\u53EF\u6539\u5199\u3002`,
    rows: 5,
    after: "save"
  };
}
function featureWithPrompt(f: any) {
  const head = featureControl(f);
  if (f.engine !== "ai") return [head];
  return [head, featurePromptControl(f)];
}
function featurePickControl(f: any) {
  return {
    kind: "pick",
    path: "oneClickPicks",
    pickKey: f.key,
    name: f.name,
    desc: `勾选后「一键美化」（选区/整篇）只执行勾选且已启用的子项（${f.code}）；全部不勾选 = 使用全部已启用功能。`
  };
}
var RULE_FEATURES = FEATURE_META.filter((f: any) => f.engine === "rule");
var AI_FEATURES = FEATURE_META.filter((f: any) => f.engine === "ai");
var PALETTE_RULE_CONTROLS = [
  {
    kind: "toggle",
    path: "readerPalette.crossLine",
    name: "\u5F15\u53F7\u4E0E\u62EC\u53F7\u8DE8\u884C\u5339\u914D",
    desc: "\u5F00\u542F\uFF1A\u4E00\u5BF9\u5F15\u53F7/\u62EC\u53F7\u5206\u5904\u4E24\u884C\u65F6\u4ECD\u7B97\u4E00\u5BF9\uFF0C\u7B2C\u4E8C\u884C\u63A5\u7740\u4E0A\u8272\u3002\u5173\u95ED\uFF1A\u6BCF\u884C\u5355\u72EC\u7B97\uFF0C\u884C\u5C3E\u6CA1\u95ED\u5408\u7684\u5F15\u53F7/\u62EC\u53F7\u53EA\u5F71\u54CD\u672C\u884C\u3002",
    after: "save"
  }
];
function buildLayout() {
  return [
    {
      id: "ai",
      title: "AI",
      lead: "\u6392\u7248\u529F\u80FD\u5168\u90E8\u7ECF\u8FC7\u6A21\u578B\u5904\u7406\u3002\u8FD9\u4E00\u9875\u586B\u4E0D\u901A\uFF0C\u540E\u9762\u6240\u6709\u547D\u4EE4\u90FD\u8DD1\u4E0D\u8D77\u6765\u3002",
      sections: [
        {
          id: "ai-model",
          title: "\u63A5\u53E3\u4E0E\u6A21\u578B",
          desc: "\u53EA\u652F\u6301\u517C\u5BB9 OpenAI \u5BF9\u8BDD\u63A5\u53E3\u7684\u670D\u52A1\u3002\u5730\u5740\u586B\u5230\u57DF\u540D\u6216 /v1 \u90FD\u884C\uFF0C\u63D2\u4EF6\u4F1A\u81EA\u5DF1\u62FC /chat/completions\u3002",
          controls: [
            {
              kind: "text",
              path: "model.baseUrl",
              name: "\u63A5\u53E3\u5730\u5740",
              desc: "\u4F8B\u5982 https://api.deepseek.com",
              placeholder: "https://api.deepseek.com",
              after: "save"
            },
            {
              kind: "password",
              path: "model.apiKey",
              name: "API Key",
              desc: "\u4FDD\u5B58\u5728 Obsidian \u7684\u7CFB\u7EDF\u5BC6\u94A5\u5E93\uFF08secretStorage\uFF09\u4E2D\uFF0C\u4E0D\u4F1A\u5199\u8FDB data.json\uFF0C\u91CD\u5F00 Obsidian \u81EA\u52A8\u6062\u590D\uFF0C\u4E5F\u4E0D\u968F\u5E93\u7684\u4E91\u540C\u6B65\u5916\u6CC4\u3002\u586B\u5B8C\u70B9\u300C\u68C0\u6D4B\u300D\u9A8C\u8BC1\u662F\u5426\u53EF\u7528\uFF1B\u901A\u8FC7\u540E\u672C\u6846\u8F6C\u4E3A\u53EA\u8BFB\uFF0C\u60F3\u6362\u4E00\u4E2A\u70B9\u300C\u5220\u9664\u300D\u5373\u53EF\u91CD\u65B0\u586B\u5199\u3002",
              placeholder: "sk-...",
              readOnlyWhenVerified: true,
              actions: [
                { id: "test-key", label: "\u68C0\u6D4B", tooltip: "\u771F\u7684\u53D1\u4E00\u6B21\u8BF7\u6C42\u9A8C\u8BC1 Key \u662F\u5426\u53EF\u7528\uFF08\u4E0D\u6D88\u8017 token\uFF09" }
              ],
              after: "save"
            },
            {
              kind: "dropdown",
              path: "model.model",
              name: "\u6A21\u578B\u540D",
              desc: "\u5148\u586B\u597D Key\uFF0C\u70B9\u300C\u62C9\u53D6\u6A21\u578B\u300D\u4ECE\u670D\u52A1\u7AEF\u53D6\u5019\u9009\u6E05\u5355\uFF1B\u4E5F\u53EF\u4EE5\u5148\u9009\u9ED8\u8BA4\u7684 deepseek-chat\u3002",
              optionsFrom: "modelList",
              actions: [
                { id: "fetch-models", label: "\u62C9\u53D6\u6A21\u578B", tooltip: "\u4ECE\u63A5\u53E3\u5730\u5740\u53D6\u6A21\u578B\u6E05\u5355\uFF08GET /models\uFF09" }
              ],
              after: "save"
            }
          ]
        },
        {
          id: "ai-budget",
          title: "\u8BF7\u6C42\u89C4\u6A21",
          desc: "\u6B63\u6587\u4F1A\u88AB\u5207\u6210\u591A\u6BB5\u5206\u591A\u6B21\u53D1\u9001\uFF0C\u8FD9\u91CC\u7684\u4E0A\u9650\u662F**\u6BCF\u4E00\u6BB5**\u7684\uFF0C\u4E0D\u662F\u6574\u7BC7\u7684\u3002",
          controls: [
            {
              kind: "number",
              path: "maxTokens",
              name: "\u5355\u6BB5\u8F93\u51FA\u4E0A\u9650",
              desc: "\u5355\u4F4D tokens\u3002\u8C03\u5C0F\u66F4\u5B89\u5168\uFF0C\u8C03\u5927\u66F4\u5FEB\u4F46\u66F4\u5BB9\u6613\u88AB\u6A21\u578B\u622A\u65AD",
              min: 512,
              max: 32768,
              step: 256,
              after: "save"
            }
          ]
        },
        {
          id: "ai-price",
          title: "Token \u82B1\u8D39\u4E0E\u8D26\u6237\u4F59\u989D",
          // 只读面板：花费三格 + 中英价格档位 + 官方余额，渲染在单价控件之上
          panels: ["cost-balance"],
          desc: "\u82B1\u8D39\u7531\u672C\u63D2\u4EF6\u6309\u6BCF\u6B21\u8BF7\u6C42\u7684 usage \u8BB0\u8D26\uFF08\u8BB0\u4E0B\u65F6\u523B\uFF09\uFF0C\u5355\u4EF7\u4E0E\u5CF0\u8C37\u6863\u4F4D**\u81EA\u52A8\u83B7\u53D6**\uFF1B\u4F59\u989D\u6765\u81EA\u5B98\u65B9\u63A5\u53E3\uFF0C\u53EF\u624B\u52A8\u5237\u65B0\uFF0C\u4E5F\u53EF\u6309\u95F4\u9694\u81EA\u52A8\u5237\u65B0\u3002",
          // 单价三项：仅是**手工覆盖**，默认全 0 即走自动价
          controls: [
            {
              kind: "number",
              path: "tokenPrice.output",
              name: "\u8F93\u51FA\u4EF7\uFF08\u624B\u5DE5\u8986\u76D6\uFF09",
              desc: "\u7559 0 \u5373\u6309\u6A21\u578B\u81EA\u52A8\u5339\u914D\u5B98\u65B9\u4EF7\u683C\u8868\u3002\u5355\u4F4D\uFF1A\u5143 / \u767E\u4E07 Token",
              min: 0,
              max: 1e5,
              step: 0.01,
              after: "save"
            },
            {
              kind: "number",
              path: "tokenPrice.inputMiss",
              name: "\u8F93\u5165\u4EF7\uFF08\u672A\u547D\u4E2D\u7F13\u5B58\uFF0C\u624B\u5DE5\u8986\u76D6\uFF09",
              desc: "\u7559 0 \u5373\u81EA\u52A8\u3002\u624B\u586B\u540E**\u4E0D\u533A\u5206**\u9AD8\u5CF0 / \u7A7A\u95F2\u65F6\u6BB5",
              min: 0,
              max: 1e5,
              step: 0.01,
              after: "save"
            },
            {
              kind: "number",
              path: "tokenPrice.inputHit",
              name: "\u8F93\u5165\u4EF7\uFF08\u7F13\u5B58\u547D\u4E2D\uFF0C\u624B\u5DE5\u8986\u76D6\uFF09",
              desc: "\u7559 0 \u5373\u81EA\u52A8\uFF1B\u53EA\u586B\u672A\u547D\u4E2D\u4EF7\u65F6\uFF0C\u547D\u4E2D\u90E8\u5206\u4E5F\u6309\u8BE5\u4EF7\u8BA1",
              min: 0,
              max: 1e5,
              step: 0.01,
              after: "save"
            },
            {
              kind: "number",
              path: "balanceRefreshMinutes",
              name: "\u4F59\u989D\u81EA\u52A8\u5237\u65B0\u95F4\u9694",
              desc: "\u5355\u4F4D\u5206\u949F\uFF0C0 \u8868\u793A\u4E0D\u81EA\u52A8\u5237\u65B0\uFF08\u4ECD\u53EF\u70B9\u6309\u94AE\u624B\u52A8\u5237\u65B0\uFF09\uFF1B\u9ED8\u8BA4 30",
              min: 0,
              max: 1440,
              step: 5,
              after: "save"
            },
            {
              kind: "toggle",
              path: "balanceRefreshOnStart",
              name: "\u542F\u52A8\u65F6\u67E5\u4E00\u6B21\u4F59\u989D",
              desc: "Obsidian \u542F\u52A8\u540E\u81EA\u52A8\u5411\u5B98\u65B9\u63A5\u53E3\u8981\u4E00\u6B21\u4F59\u989D",
              after: "save"
            }
          ]
        },
        {
          id: "ai-consent",
          title: "\u53D1\u9001\u8303\u56F4\u786E\u8BA4",
          desc: "\u52FE\u4E0A\u4E4B\u540E\u624D\u4F1A\u771F\u6B63\u53D1\u8BF7\u6C42\uFF1A\u5168\u6587\u5904\u7406\u4F1A\u628A\u6B63\u6587\u5206 N \u6BB5\u53D1 N \u6B21\uFF0C\u8FD9\u4EF6\u4E8B\u5FC5\u987B\u4F60\u81EA\u5DF1\u70B9\u8FC7\u5934\u3002",
          controls: [
            {
              kind: "toggle",
              path: "consentAccepted",
              name: "\u5DF2\u9605\u8BFB\u53D1\u9001\u8303\u56F4\u8BF4\u660E",
              desc: "\u786E\u8BA4\u77E5\u6089\u5168\u6587\u5904\u7406\u4F1A\u628A\u6B63\u6587\u5207\u6210\u591A\u6BB5\u53D1\u9001",
              after: "save"
            }
          ]
        }
      ]
    },
    {
      id: "organizer",
      title: "文档整理小助手",
      lead: "在左侧文件栏右键 **.md 文件或文件夹** 选择「一键整理」，按《文档处理要求》拆分多章合集 / 规范化单章文件名；仅桌面端可用。",
      sections: [
        {
          id: "organizer-options",
          title: "执行选项",
          controls: [
            {
              kind: "toggle",
              path: "docOrganizer.previewBeforeApply",
              name: "执行前先预览",
              desc: "默认开启：先列出将拆分/重命名的文档、标题、覆盖项、异常与备份位置，确认后才写入。关闭后点击「一键整理」将直接执行并弹出报告。",
              after: "save"
            },
            {
              kind: "toggle",
              path: "docOrganizer.recursive",
              name: "文件夹递归子目录",
              desc: "右键文件夹时递归处理其下所有子目录的 Markdown 文档；关闭则只处理当前文件夹第一层。",
              after: "save"
            },
            {
              kind: "text",
              path: "docOrganizer.backupDir",
              name: "备份目录",
              desc: "删除或覆盖前先把源文件与将被覆盖的目标备份到该目录（相对库根路径，或绝对路径）；默认在库根 _backups/doc-organizer（不在插件目录内）。",
              placeholder: "_backups/doc-organizer",
              after: "save"
            }
          ]
        },
        {
          id: "organizer-rules",
          title: "整理规则（只读说明）",
          controls: [],
          info: [
            {
              name: "适用范围与拆分",
              desc: "仅处理 .md 与文件夹（当前不处理 .txt）。多章合集按「第N章 / 12 章 / Chapter N / 序章·前言·引子·楔子」标题标记拆分；单章文件按标题规范化文件名并同步 H1。"
            },
            {
              name: "命名与保护",
              desc: "标题规范为「第N章 标题」或「第0章 序章 XX / 第0章 前言 XX」；英文 Chapter N 保留原标记。正文原样保留，模板残留默认清理、删除/覆盖前备份并移入 Obsidian 回收站，校验失败整体回滚。"
            },
            {
              name: "AI 辅助（手动）",
              desc: "默认完全本地执行；仅在预览弹窗中手动勾选「AI 辅助判断」时，才会对本地无法确定的缺失标题等少量片段调用已配置模型（需 API Key 与发送确认）。"
            }
          ]
        }
      ]
    },
    {
      // 产品名：外部的两个「小助手」——脏文本处理（会写文件）与上色（只改显示）。
      // 设置页 tab 条上必须一眼能认出来点哪个，不能只写「排版 / 配色」这类内部术语。
      id: "typeset",
      title: "\u810F\u6587\u672C\u5904\u7406\u5C0F\u52A9\u624B",
      lead: "\u8FD9\u4E00\u7C7B**\u4F1A\u6539\u5199\u539F\u6587**\uFF1A\u6267\u884C\u540E\u7ED3\u679C\u5199\u8FDB .md \u6587\u4EF6\uFF0C\u5173\u6389\u63D2\u4EF6\u4E5F\u4ECD\u5728\u3002\u914D\u8272\u5199\u5165\u7684\u662F\u5185\u8054 HTML\uFF0C\u4E5F\u5728\u6587\u4EF6\u91CC\uFF0C\u4F46\u6587\u5B57\u5185\u5BB9\u4E0D\u53D8\u3002",
      sections: [
        {
          id: "typeset-rule",
          title: "\u7EAF\u89C4\u5219\u5B9E\u73B0",
          collapsible: true,
          summary: `${RULE_FEATURES.length} \u9879 \xB7 \u4E0D\u6D88\u8017 token`,
          desc: "\u8FD9\u4E9B\u529F\u80FD\u7531\u56FA\u5B9A\u89C4\u5219\u5B8C\u6210\uFF1A\u4E0D\u8054\u7F51\u3001\u4E0D\u6D88\u8017 token\u3001\u7ED3\u679C\u53EF\u590D\u73B0\uFF0C\u540C\u4E00\u6BB5\u6587\u5B57\u5904\u7406\u591A\u5C11\u6B21\u7ED3\u679C\u90FD\u4E00\u6837\u3002",
          controls: [
            ...RULE_FEATURES.map(featureControl),
            // 2026-12-11（用户 m10886 第 3 项）：从右栏「从h1开始」按钮整条迁来的
            // 「自动标注标题」。它也是纯规则（只补 `#`、不发请求），所以排在规则分节最后。
            {
              kind: "toggle",
              path: "autoNumberHeadings",
              name: "\u81EA\u52A8\u6807\u6CE8\u6807\u9898",
              desc: "\u4E00\u952E\u7F8E\u5316\u65F6\uFF0C\u628A\u6B63\u6587\u91CC\u5E26\u7F16\u53F7\u7684\u884C\uFF08\u7B2CX\u7AE0 / \u4E00\u3001 / 1.1 / \uFF081\uFF09 / \u2460\uFF09\u81EA\u52A8\u8865\u6210\u6807\u9898\uFF0C\u6309\u5C42\u7EA7\u987A\u5E8F\u7ED9 h1\u3001h2\u2026\uFF1B\u4E0D\u8054\u7F51\u3001\u4E0D\u6D88\u8017 token\u3002\u6CE8\u610F\u4E0E\u5185\u90E8\u56FA\u5B9A\u7684\u300C\u7AE0\u8282\u6807\u9898\u4FDD\u62A4\u300D\u4E0D\u540C\uFF1A\u90A3\u4E00\u4E2A\u628A\u7AE0\u8282\u540D**\u4E0D\u53D1\u7ED9\u6A21\u578B**\uFF08\u4E0D\u63D0\u4F9B\u5F00\u5173\uFF09\uFF0C\u8FD9\u4E00\u4E2A\u628A\u5B83**\u5199\u6210\u6807\u9898**\u3002",
              risk: {
                label: "\u4F1A\u6539\u539F\u6587",
                detail: "\u7ED9\u5E26\u7F16\u53F7\u7684\u884C\u8865 `#`\uFF0C\u6807\u9898\u5C42\u7EA7\u4F1A\u53D8\uFF1B\u53EF\u5728\u300C\u4ECEh1\u5F00\u59CB\u300D\u65C1\u7684\u300C\u91CD\u7F6E\u300D\u91CC\u6539\u56DE\uFF0C\u6216 Ctrl+Z \u64A4\u9500\u3002"
              },
              after: "save"
            }
          ]
        },
        {
          id: "typeset-review",
          title: "写回前审阅",
          controls: [
            {
              kind: "toggle",
              path: "requireReview",
              name: "写回前先审阅",
              desc: "默认开启：AI 一键美化完成后先打开审阅窗，由你确认后才写回；关闭后直接写回（仍可按 Ctrl+Z 整体撤销）。",
              after: "save"
            }
          ]
        },
        {
          id: "typeset-oneclick",
          title: "一键美化包含项",
          collapsible: true,
          defaultCollapsed: true,
          summary: `${FEATURE_META.length} 项 · 空选=全部启用项`,
          desc: "控制「一键美化」/选区美化 / 整篇美化执行哪些子任务；这里只决定包含项，功能本身仍需在下面「纯规则实现」「依赖 AI 参与」中启用。",
          controls: FEATURE_META.map(featurePickControl)
        },
        {
          id: "typeset-ai",
          title: "\u4F9D\u8D56 AI \u53C2\u4E0E",
          collapsible: true,
          // 首次进入收起：9 行功能 + 9 个提示词按钮，是整页最重的一块。
          // 大多数人只想决定「开不开」，不想先翻一屏配置细节。
          defaultCollapsed: true,
          summary: `${AI_FEATURES.length} \u9879 \xB7 \u6D88\u8017 token \xB7 ${AI_FEATURES.filter((f: any) => f.risky).length} \u9879\u4F1A\u6539\u539F\u6587`,
          desc: "\u8FD9\u4E9B\u529F\u80FD\u9700\u8981\u6A21\u578B\u7406\u89E3\u4E0A\u4E0B\u6587\u624D\u80FD\u505A\u5BF9\u3002\u89C4\u5219\u505A\u4E0D\u5230\u2014\u2014\u6BD4\u5982\u300C\u54EA\u4E00\u53E5\u662F\u88AB\u786C\u65AD\u5F00\u7684\u300D\u8FD9\u7C7B\u8BED\u4E49\u5224\u65AD\u8D85\u51FA\u6B63\u5219\u7684\u80FD\u529B\u3002\u4EE3\u4EF7\u662F\u4F1A\u6D88\u8017 token\uFF0C\u4E14\u7ED3\u679C\u53D7\u6A21\u578B\u72B6\u6001\u5F71\u54CD\uFF0C\u53EF\u80FD\u8BEF\u5224\u3002\u5EFA\u8BAE\u9996\u6B21\u4F7F\u7528\u65F6\u4FDD\u6301\u5BA1\u9605\u3002",
          controls: AI_FEATURES.flatMap(featureWithPrompt)
        },
        {
          id: "typeset-skill",
          title: "\u667A\u80FD\u6392\u7248\u63D0\u793A\u8BCD\uFF08\u6574\u7BC7\uFF09",
          desc: "\u4E0A\u9762\u6BCF\u4E2A AI \u529F\u80FD\u5404\u81EA\u6709\u4E00\u6BB5\u4EFB\u52A1\u63CF\u8FF0\uFF0C\u6539\u7684\u662F\u300C\u8FD9\u4E00\u6B21\u505A\u4EC0\u4E48\u300D\uFF1B\u8FD9\u4E00\u9879\u6574\u4F53\u66FF\u6362\u6A21\u578B\u7684**\u6280\u80FD\u603B\u5219**\uFF08\u884C\u4E3A\u51C6\u5219\u3001\u786C\u6027\u7EA6\u675F\u3001\u6B63\u53CD\u4F8B\uFF09\uFF0C\u7559\u7A7A\u5373\u7528\u5185\u7F6E\u3002\u4E0A\u9650 32000 \u5B57\u3002\u6539\u8FD9\u91CC\u7B49\u4E8E\u6539\u6A21\u578B\u7684\u884C\u4E3A\u51C6\u5219\uFF0C\u5EFA\u8BAE\u5148\u5C0F\u6BB5\u8BD5\u9A8C\u3002",
          controls: [
            {
              kind: "textarea",
              path: "skillSmartFormat",
              name: "\u81EA\u5B9A\u4E49\u6280\u80FD\u63D0\u793A\u8BCD",
              desc: "\u7559\u7A7A = \u4F7F\u7528\u5185\u7F6E\u6280\u80FD\u63D0\u793A\u8BCD\uFF1B\u586B\u5199\u540E\u6574\u7BC7\u66FF\u6362",
              placeholder: "\u7559\u7A7A\u4F7F\u7528\u5185\u7F6E\u63D0\u793A\u8BCD",
              rows: 10,
              after: "save"
            }
          ]
        }
      ]
    },
    {
      id: "palette",
      title: "\u6DF1\u5EA6\u7F8E\u5316\u5C0F\u52A9\u624B",
      lead: "\u8FD9\u4E00\u7C7B**\u53EA\u7ED9\u6587\u5B57\u52A0\u6807\u8BB0\u3001\u4E0D\u6539\u5B57**\uFF1A\u914D\u8272\u5199\u6210 Markdown \u539F\u751F\u7684 `==\u516D\u8272\u9AD8\u4EAE==`\uFF0C\u6587\u5B57\u4E00\u4E2A\u5B57\u90FD\u4E0D\u52A8\uFF0C\u6CA1\u6709\u5185\u8054 HTML\u3002\u5165\u53E3\u662F\u5DE6\u4FA7 ribbon \u4E0E\u53F3\u680F\u9762\u677F\u3002",
      sections: [
        {
          // 上色规则：B 族「按字符上色」的判定行为。
          // 排版照「脏文本处理小助手」：名称 + 一句话介绍 + 右侧开关，一律走 toggle 控件。
          // 2026-12-10 从右栏面板挪来（原「匹配方式」分节）——它管的是上色规则本身，
          // 不是配色，放在右栏会让「右栏只管颜色」这条判据破例。
          id: "palette-rule",
          title: "\u4E0A\u8272\u89C4\u5219",
          collapsible: true,
          summary: "1 \u9879 \xB7 \u53EA\u5F71\u54CD\u663E\u793A",
          desc: "B \u65CF\u6309\u5B57\u7B26\u5224\u5B9A\u5F15\u53F7\u3001\u62EC\u53F7\u3001\u6570\u5B57\u7B49\u5E76\u4E0A\u8272\u3002\u8FD9\u91CC\u8C03\u7684\u662F**\u600E\u4E48\u5224\u5B9A**\uFF0C\u4E0D\u6539\u53D8\u4EFB\u4F55\u989C\u8272\u53D6\u503C\uFF0C\u4E5F\u4E0D\u5199\u8FDB .md \u6B63\u6587\u3002",
          controls: [PALETTE_RULE_CONTROLS[0]]
        },
        {
          id: "palette-brief",
          title: "\u8FD9\u4E00\u9875\u7BA1\u4EC0\u4E48",
          desc: "A \u65CF\u914D\u8272\u677F\u51B3\u5B9A\u6807\u9898/\u6B63\u6587/\u80CC\u666F\u7684\u989C\u8272\uFF0CB \u65CF\u4E0A\u8272\u6309\u5B57\u7B26\u7ED9\u5F15\u53F7\u3001\u6570\u5B57\u3001\u6807\u70B9\u7B49\u4E0A\u8272\u3002\u4E24\u8005\u7684\u7EC6\u8282\u5728\u53F3\u680F\u9762\u677F\u91CC\u76F4\u63A5\u8C03\uFF0C\u6539\u5B8C\u7ACB\u523B\u53EF\u89C1\uFF0C\u4E0D\u9700\u8981\u56DE\u8BBE\u7F6E\u9875\u3002",
          controls: [],
          info: [
            {
              name: "A \u65CF \xB7 \u914D\u8272\u677F",
              desc: "\u4E5D\u4E2A\u8272\u4F4D\uFF08\u6807\u9898/\u6B63\u6587/\u80CC\u666F \xD7 \u4E3B/\u6B21/\u8F85\uFF09\uFF0C\u53F3\u680F\u53D6\u8272\u540E\u70B9\u300C\u5E94\u7528\u300D\u5199\u8FDB .md \u7684\u5185\u8054 HTML"
            },
            {
              name: "B \u65CF \xB7 \u5B57\u7B26\u4E0A\u8272",
              desc: "\u5F15\u53F7 / \u62EC\u53F7 / \u6807\u70B9 / \u6570\u5B57 / \u5B57\u6BCD / \u7279\u6B8A\u8BB0\u53F7\u6309\u5B57\u7B26\u4E0A\u8272\uFF0C\u53EA\u5F71\u54CD\u663E\u793A"
            }
          ]
        }
      ]
    },
    {
      id: "about",
      title: "\u5173\u4E8E",
      lead: "\u8FD9\u4E2A\u63D2\u4EF6\u505A\u4E86\u4EC0\u4E48\u3001\u53C2\u8003\u4E86\u8C01\u3001\u53BB\u54EA\u53CD\u9988\u3002",
      sections: [
        {
          id: "about-credits",
          title: "\u81F4\u8C22",
          desc: "\u6392\u7248\u5185\u6838\u79FB\u690D\u81EA\u4E0B\u9762\u8FD9\u4E9B\u9879\u76EE\uFF0C\u6309\u5404\u81EA\u8BB8\u53EF\u8BC1\u4F7F\u7528\u3002",
          controls: [],
          info: [
            {
              name: "ColorTxt\uFF08\u5F69\u8BFB\uFF09",
              desc: "\u53C2\u8003\u5176 AI \u667A\u80FD\u6392\u7248\u7684\u63D0\u793A\u8BCD\u7EC4\u7EC7\u3001\u5206\u6BB5\u9884\u7B97\u516C\u5F0F\u3001\u4FDD\u771F\u6821\u9A8C\u4E0E\u300C\u7684/\u5730/\u5F97\u300D\u52A9\u8BCD\u8FD8\u539F\u601D\u8DEF\uFF1B\u7ED3\u6784\u5C42\u4E3A\u539F\u521B\u5B9E\u73B0",
              link: { label: "GitHub", url: "https://github.com/ssnangua/ColorTxt" }
            },
            {
              name: "obsidian-editing-toolbar",
              desc: "\u4EC5\u53C2\u8003\u56DB\u4E2A\u8BBE\u8BA1\u8303\u5F0F\uFF08\u547D\u4EE4\u5373\u539F\u5B50\u64CD\u4F5C\u3001\u63CF\u8FF0\u5373\u6570\u636E\u3001\u6E32\u67D3\u6309 id \u5206\u53D1\u3001\u53C2\u6570\u7528 Modal \u627F\u8F7D\uFF09\uFF0C\u672A\u590D\u5236\u4EFB\u4F55\u4EE3\u7801",
              link: { label: "GitHub", url: "https://github.com/PKM-er/obsidian-editing-toolbar" }
            },
            {
              name: "easy-typing-obsidian",
              desc: "\u53C2\u8003\u5176\u8BBE\u7F6E\u9875\u7684\u7248\u5F0F\u7EC4\u7EC7\u65B9\u5F0F\uFF1Ahero \u533A \u2192 tab \u6761 \u2192 \u5361\u7247\u5F0F\u5206\u8282",
              link: { label: "GitHub", url: "https://github.com/obsidian-community/easy-typing-obsidian" }
            },
            {
              name: "find-replace-regex",
              desc: "\u67E5\u627E\u66FF\u6362\u529F\u80FD\u7684\u5339\u914D\u5668 API \u5F62\u6001\u66FE\u53C2\u8003\u6B64\u9879\u76EE\uFF1B\u8BE5\u529F\u80FD\u5DF2\u968F\u8303\u56F4\u6536\u7F29\u79FB\u9664\uFF0C\u4FDD\u7559\u81F4\u8C22\u4EE5\u8BB0\u6765\u6E90",
              link: { label: "GitHub", url: "https://github.com/thejusticeman/obsidian-find-replace-regex" }
            },
            {
              name: "OpenCC\uFF08opencc-js\uFF09",
              desc: "\u7B80\u7E41\u8F6C\u6362\u4F7F\u7528\u7684\u8BCD\u8868\u4E0E\u8F6C\u6362\u987A\u5E8F\u66FE\u53C2\u8003 OpenCC\uFF1B\u8BE5\u529F\u80FD\u5DF2\u968F\u8303\u56F4\u6536\u7F29\u79FB\u9664",
              link: { label: "GitHub", url: "https://github.com/BYVoid/OpenCC" }
            }
          ]
        },
        {
          id: "about-author",
          title: "\u4F5C\u8005",
          desc: "\u672C\u63D2\u4EF6\u7531\u9879\u76EE\u6240\u6709\u8005\u81EA\u7528\u5F00\u53D1\uFF0C\u6682\u672A\u516C\u5F00\u4ED3\u5E93\u3002",
          controls: [],
          info: [
            {
              name: "\u4F5C\u8005",
              desc: "GitHub\uFF1A@ozh3272674",
              link: { label: "GitHub", url: "https://github.com/ozh3272674" }
            }
          ]
        },
        {
          id: "about-feedback",
          title: "\u53CD\u9988",
          desc: "\u4ED3\u5E93\u5C1A\u672A\u516C\u5F00\uFF0C\u53CD\u9988\u5165\u53E3\u5148\u7559\u7A7A\u5360\u4F4D\uFF1A\u6309\u94AE\u6837\u5F0F\u5B8C\u6574\u4F46\u70B9\u4E0D\u52A8\uFF0C\u7B49\u4ED3\u5E93\u516C\u5F00\u540E\u586B\u5165\u94FE\u63A5\u5373\u53EF\u751F\u6548\u3002",
          controls: [],
          info: [
            {
              name: "\u95EE\u9898\u53CD\u9988",
              desc: "\u4ED3\u5E93\u516C\u5F00\u540E\u6B64\u5904\u6253\u5F00 Issues \u9875\u9762",
              // 用户明确要求：链接可以先留空占位，样式要完整
              link: { label: "\u6253\u5F00 Issues", url: "" }
            }
          ]
        }
      ]
    }
  ];
}
function allControls(tabs: any = buildLayout()) {
  return tabs.flatMap((t: any) => t.sections.flatMap((s: any) => s.controls));
}
function getByPath(obj: any, path: any) {
  return path.split(".").reduce((acc: any, k: any) => {
    if (acc && typeof acc === "object" && k in acc) {
      return acc[k];
    }
    return void 0;
  }, obj);
}
function setByPath(obj: any, path: any, value: any) {
  const keys = path.split(".");
  const last = keys.pop();
  if (!last) return false;
  let cur: any;
  let node = obj;
  for (const k of keys) {
    if (!node || typeof node !== "object") return false;
    cur = node;
    node = cur[k];
  }
  if (!node || typeof node !== "object") return false;
  node[last] = value;
  return true;
}
function optionsFor(c: any, runtime: any = {}) {
  if (c.optionsFrom === "modelList") {
    const list = runtime.modelList ?? [];
    const base = list.length > 0 ? list : ["deepseek-chat", "deepseek-reasoner"];
    return base.map((m: any) => ({ value: m, label: m }));
  }
  return c.options ?? [];
}
var SETTINGS_TABS = buildLayout();
var PALETTE_PATHS = /* @__PURE__ */ new Set(["readerPalette.crossLine"]);

export { DEFAULT_TAB, RISK_DETAIL, riskOf, featureControl, featurePromptControl, featureWithPrompt, RULE_FEATURES, AI_FEATURES, PALETTE_RULE_CONTROLS, buildLayout, allControls, getByPath, setByPath, optionsFor, SETTINGS_TABS, PALETTE_PATHS };
