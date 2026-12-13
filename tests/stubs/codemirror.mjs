// @codemirror 最小桩：产物只用 RangeSetBuilder / Decoration / ViewPlugin。
// 不模拟真实渲染，仅保证模块可装载、插件可 onload。

export const RangeSetBuilder = class {
  constructor() {
    this.ranges = [];
  }
  add(from, to, value) {
    this.ranges.push({ from, to, value });
  }
  finish() {
    return this.ranges;
  }
};

export const Decoration = {
  mark(spec) {
    return { spec, range: (from, to) => ({ from, to, spec }) };
  },
  widget(spec) {
    return { spec, range: (pos) => ({ from: pos, to: pos, spec }) };
  },
  line(spec) {
    return { spec, range: (pos) => ({ from: pos, to: pos, spec }) };
  },
  set(ranges) {
    return { ranges, empty: ranges.length === 0 };
  },
};

export const ViewPlugin = {
  fromClass(cls) {
    return { __viewPlugin: cls };
  },
  define(spec) {
    return spec;
  },
};

export const EditorView = {
  decorations: { from: (value) => ({ value }) },
  theme: () => ({}),
  baseTheme: () => ({}),
};
