var LOG_PATH = ".obsidian/plugins/color-format/diag.log";
function diagLogPath(app: Loose = (globalThis as Loose).app) {
  try {
    const pluginDir = app?.plugins?.plugins?.["color-format"]?.manifest?.dir;
    if (typeof pluginDir === "string" && pluginDir.trim()) return `${pluginDir.replace(/\\/g, "/").replace(/\/+$/, "")}/diag.log`;
    const configDir = app?.vault?.configDir;
    if (typeof configDir === "string" && configDir.trim()) return `${configDir.replace(/\\/g, "/").replace(/\/+$/, "")}/plugins/color-format/diag.log`;
  } catch {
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
  const app = (globalThis as Loose).app;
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
        }
        await adapter.write(path, prev + line);
      })().catch(() => {
      });
    }
  } catch {
  }
}
function errText(e: Loose) {
  if (e instanceof Error) return `${e.name}: ${e.message}`;
  return String(e);
}

export { LOG_PATH, diagLogPath, pad, stamp, fmt, diag, errText };
