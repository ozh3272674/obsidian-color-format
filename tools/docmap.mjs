// 由 src/parts/order.json 生成 docs/模块地图.md（分块 → 原模块路径 → 行数）
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const order = JSON.parse(fs.readFileSync(path.join(root, "src/parts/order.json"), "utf8"));

const byModule = new Map();
for (const p of order) {
  const list = byModule.get(p.module) ?? [];
  list.push(p);
  byModule.set(p.module, list);
}

const totalLines = order.reduce((n, p) => n + p.lines, 0);
const rows = order
  .map(
    (p) =>
      `| ${String(p.index).padStart(3, "0")} | \`${p.module}\` | ${p.lines} | ${p.startLine} | \`${p.file}\` |`,
  )
  .join("\n");

const dupes = [...byModule.entries()].filter(([, v]) => v.length > 1);

const md = `# 模块地图（从构建产物还原）

> 自动生成，请勿手改。重新生成：\`node tools/docmap.mjs\`
> 来源：部署产物 \`main.js\`（325,022 B / 7,440 行，sha256 \`7b6eeeff9f53f147\`），esbuild 未压缩、保留 53 个 \`// src/<path>\` 标记。

- 分块总数：**${order.length}**
- 去重后的模块数：**${byModule.size}**
- 分块源码合计：**${totalLines}** 行

## 分块清单（按产物中的顺序）

| 序号 | 原模块路径 | 行数 | 产物起始行 | 源文件 |
|---|---|---|---|---|
${rows}

## 被切成多块的模块

${dupes.length === 0 ? "无" : dupes.map(([m, v]) => `- \`${m}\`：${v.map((x) => `${String(x.index).padStart(3, "0")}（${x.lines} 行）`).join(" + ")}`).join("\n")}

这些是 esbuild 因循环依赖或初始化顺序把同一模块拆成多段（多为「导出表声明」+「实现体」两段）。阶段二把它们合并回单文件时必须保持段序，否则初始化顺序改变。

## 按目录归类

${[...new Set(order.map((p) => p.module.replace(/^src\//, "").split("/")[0]))]
  .map((dir) => {
    const list = order.filter((p) => p.module.replace(/^src\//, "").startsWith(dir + "/"));
    const lines = list.reduce((n, p) => n + p.lines, 0);
    return `- \`src/${dir}/\`：${list.length} 块 / ${lines} 行`;
  })
  .join("\n")}
`;

fs.mkdirSync(path.join(root, "docs"), { recursive: true });
fs.writeFileSync(path.join(root, "docs", "模块地图.md"), md, "utf8");
console.log(`docs/模块地图.md 已生成：${order.length} 块 / ${byModule.size} 模块 / ${totalLines} 行`);
