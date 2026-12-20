/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
import { DEFAULT_PALETTE, pickPalette, pickPresets, pickSwitches } from "./readerPalette";
let DEFAULT_PALETTE_STATE = {
  light: { ...DEFAULT_PALETTE.light },
  dark: { ...DEFAULT_PALETTE.dark },
  switches: {},
  selectedId: { light: "builtin-light", dark: "builtin-dark" },
  presets: [],
  crossLine: true,
  headingStyle: "digit",
  headingLevel: { enabled: true }
};
function pickPaletteState(raw: Loose) {
  const o = raw ?? {};
  const sel = o.selectedId ?? {};
  const pickId = (v: Loose) => typeof v === "string" && v.trim() ? v.trim() : null;
  return {
    light: pickPalette(o.light, "light"),
    dark: pickPalette(o.dark, "dark"),
    switches: pickSwitches(o.switches),
    selectedId: {
      light: pickId(sel.light) ?? DEFAULT_PALETTE_STATE.selectedId.light,
      dark: pickId(sel.dark) ?? DEFAULT_PALETTE_STATE.selectedId.dark
    },
    presets: pickPresets(o.presets),
    crossLine: o.crossLine !== false,
    headingStyle: pickHeadingStyle(o.headingStyle),
    headingLevel: pickHeadingLevel(o.headingLevel)
  };
}
function pickHeadingLevel(raw: Loose) {
  const o = raw ?? {};
  return { enabled: o.enabled !== false };
}
function pickHeadingStyle(raw: Loose) {
  return raw === "chinese" || raw === "digit" || raw === "plain" ? raw : "digit";
}
function toPaletteDiskShape(state: Loose) {
  return {
    light: { ...state.light },
    dark: { ...state.dark },
    switches: { ...state.switches },
    selectedId: { ...state.selectedId },
    presets: state.presets.map((p: Loose) => ({ ...p, palette: { ...p.palette } })),
    crossLine: state.crossLine !== false,
    headingStyle: state.headingStyle ?? "digit",
    headingLevel: { enabled: state.headingLevel?.enabled !== false }
  };
}
let PaletteStore = class {
  // 参数属性在 `erasableSyntaxOnly` 下不允许（tsconfig 开了），显式声明字段
  plugin: Loose;
  constructor(plugin: Loose) {
    this.plugin = plugin;
  }
  async read() {
    const raw = await this.plugin.loadData();
    return pickPaletteState(raw?.readerPalette);
  }
  /** 只更新 readerPalette 这一块，其余键原样保留 */
  async write(state: Loose) {
    const raw = await this.plugin.loadData() ?? {};
    raw.readerPalette = toPaletteDiskShape(state);
    await this.plugin.saveData(raw);
  }
};

export { DEFAULT_PALETTE_STATE, pickPaletteState, pickHeadingLevel, pickHeadingStyle, toPaletteDiskShape, PaletteStore };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
