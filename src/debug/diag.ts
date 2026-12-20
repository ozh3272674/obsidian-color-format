/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
let LOG_PATH = "plugins/color-format/diag.log";
function currentHostApp() {
  try {
    if (typeof window !== "undefined") {
      const hostApp = (window as Loose).app;
      if (hostApp) return hostApp;
    }
  } catch {
    /* 忽略宿主环境差异 */
  }
  return null;
}
function diagLogPath(app: Loose = currentHostApp()) {
  try {
    const pluginDir = app?.plugins?.plugins?.["color-format"]?.manifest?.dir;
    if (typeof pluginDir === "string" && pluginDir.trim()) return `${pluginDir.replace(/\\/g, "/").replace(/\/+$/, "")}/diag.log`;
    const configDir = app?.vault?.configDir;
    if (typeof configDir === "string" && configDir.trim()) return `${configDir.replace(/\\/g, "/").replace(/\/+$/, "")}/plugins/color-format/diag.log`;
  } catch {
          /* 忽略非关键错误 */
        }
  return LOG_PATH;
}
function pad(n: Loose, width: Loose = 2) {
  return String(n).padStart(width, "0");
}
function stamp() {
  const d = /* @__PURE__ */ new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
}
function fmt(v: Loose) {
  let s: Loose;
  if (typeof v === "string") s = v;
  else if (v instanceof Error) s = `${v.name}: ${v.message}`;
  else {
    try {
      s = JSON.stringify(v) ?? String(v);
    } catch {
      s = String(v);
    }
  }
  s = s.replace(/\s+/g, " ");
  return s.length > 160 ? `${s.slice(0, 160)}\u2026` : s;
}
function diag(tag: Loose, detail: Loose = {}) {
  const parts = Object.entries(detail).map(([k, v]: Loose) => `${k}=${fmt(v)}`);
  const line = `[${stamp()}] ${tag}${parts.length > 0 ? ` | ${parts.join(" ")}` : ""}
`;
  const app = currentHostApp();
  try {
    const adapter = app?.vault?.adapter;
    const path = diagLogPath(app);
    // B-38：路径由宿主 manifest.dir/configDir 派生；旧宿主无 adapter.append 时回退 write。
    if (typeof adapter?.append === "function") {
      void adapter.append(path, line).catch(() => {
      });
      return;
    }
    if (typeof adapter?.write === "function") {
      void (async () => {
        let prev = "";
        try {
          if (typeof adapter.read === "function") prev = String((await adapter.read(path)) ?? "");
        } catch {
          /* 忽略非关键错误 */
        }
        await adapter.write(path, prev + line);
      })().catch(() => {
      });
    }
  } catch {
          /* 忽略非关键错误 */
        }
}
function errText(e: Loose) {
  if (e instanceof Error) return `${e.name}: ${e.message}`;
  return String(e);
}

export { LOG_PATH, diagLogPath, pad, stamp, fmt, diag, errText };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
