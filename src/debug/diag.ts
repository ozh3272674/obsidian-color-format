var LOG_PATH = ".obsidian/plugins/color-format/diag.log";
function pad(n: any, width: any = 2) {
  return String(n).padStart(width, "0");
}
function stamp() {
  const d = /* @__PURE__ */ new Date();
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
}
function fmt(v: any) {
  let s: any;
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
function diag(tag: any, detail: any = {}) {
  const parts = Object.entries(detail).map(([k, v]: any) => `${k}=${fmt(v)}`);
  const line = `[${stamp()}] ${tag}${parts.length > 0 ? ` | ${parts.join(" ")}` : ""}
`;
  const app = (globalThis as any).app;
  try {
    const write = app?.vault?.adapter?.append;
    if (!write) return;
    void write.call(app?.vault?.adapter, LOG_PATH, line).catch(() => {
    });
  } catch {
  }
}
function errText(e: any) {
  if (e instanceof Error) return `${e.name}: ${e.message}`;
  return String(e);
}

export { LOG_PATH, pad, stamp, fmt, diag, errText };
