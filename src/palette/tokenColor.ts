/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
let QUOTE_PAIRS: [string, string][] = [
  ['"', '"'],
  ["\uFF02", "\uFF02"],
  ["\u300C", "\u300D"],
  ["\u300E", "\u300F"],
  ["\u201C", "\u201D"],
  ["\u2018", "\u2019"]
];
let QUOTE_OPEN = new Map(
  QUOTE_PAIRS.map(([open, close]: Loose) => [open, close])
);
let BRACKET_PAIRS: [string, string][] = [
  ["(", ")"],
  ["\uFF08", "\uFF09"],
  ["\u3014", "\u3015"],
  ["\uFE5D", "\uFE5E"],
  ["[", "]"],
  ["\uFF3B", "\uFF3D"],
  ["\u3010", "\u3011"],
  ["\u3016", "\u3017"],
  ["{", "}"],
  ["\uFF5B", "\uFF5D"],
  ["\u300A", "\u300B"],
  ["\u3008", "\u3009"],
  ["\uFF1C", "\uFF1E"],
  ["\xAB", "\xBB"],
  ["\u2039", "\u203A"]
];
let BRACKET_OPEN = new Map(BRACKET_PAIRS);
let QUOTE_CHARS = /* @__PURE__ */ new Set<string>();
for (const [open, close] of QUOTE_PAIRS) {
  QUOTE_CHARS.add(open);
  QUOTE_CHARS.add(close);
}
let BRACKET_CHARS = /* @__PURE__ */ new Set<string>();
for (const [open, close] of BRACKET_PAIRS) {
  BRACKET_CHARS.add(open);
  BRACKET_CHARS.add(close);
}
function isNumberChar(ch: Loose) {
  const c = ch.codePointAt(0) ?? 0;
  return c >= 48 && c <= 57 || // 0-9
  c >= 65296 && c <= 65305 || // ０-９
  "\xB2\xB3\xB9\xBA\xBC\xBD\xBE".includes(ch) || c >= 8304 && c <= 8351 || // 上下标 ⁰⁴-⁹ⁿ ₀-₉
  c >= 8528 && c <= 8542 || // ⅐-⅞
  c >= 8544 && c <= 8555 || // Ⅰ-Ⅻ
  c >= 8560 && c <= 8569 || // ⅰ-ⅹ
  c >= 9312 && c <= 9371 || // ①-⑳ ⑴-⒇ ⒈-⒛
  c >= 10102 && c <= 10111 || // ❶-❿
  c >= 12832 && c <= 12841;
}
function isLetterChar(ch: Loose) {
  const c = ch.codePointAt(0) ?? 0;
  if (c >= 65 && c <= 90 || c >= 97 && c <= 122) return true;
  if (c >= 65313 && c <= 65338) return true;
  if (c >= 65345 && c <= 65370) return true;
  if (c >= 192 && c <= 255 && c !== 215 && c !== 247) return true;
  if (c >= 256 && c <= 383) return true;
  if (c >= 384 && c <= 591) return true;
  return false;
}
function isCombiningMark(ch: Loose) {
  const c = ch.codePointAt(0) ?? 0;
  return c >= 768 && c <= 879;
}
let SPECIAL_CHARS = new Set<string>(
  Array.from(
    // 圆点/星号/花纹
    "\xB7\u2022\u25AA\u2025\u2237*\uFF0A\u2732\u2748\u203B\u273F\u2740\u25B3\u25B2\u25BD\u25BC\u25CB\u25CF\u25C7\u25C6\u25A1\u25A0\u2606\u2605\u25B7\u25B6\u25C1\u25C0\u25CE\u25C8\u25A3\u25D0\u25D1\u25EE\u25EA\u2664\u2660\u2661\u2665\u2764\u2765\u10E6\u2662\u2666\u2667\u2663\u2600\u263D\u263E\u2640\u2642\u2625\u262F\u2611\u2612\u221A\xD7\u2714\u2718\u2716\u271A\u2669\u266A\u266B\u266C\u266D\u266F\u266E\xA7\xB6\u2016\xAE\xA9\u2122\u2116\u32A4\u32A5\u32A6\u32A7\u32A8\u32A3\u272A\u3231\u33C2\u33D8\u2191\u2197\u2192\u2198\u2193\u2199\u2190\u2196\u2195\u2194\u27B7\u27B9\u2709/\\\uFF0F\uFF5C\u2032\u2033\xB0\u2103\u2109%\u2030\uFF05$\xA5\uFFE5\xA3\u20AC\uFFE0\u0E3F\uFFE1\u338E\u338F\u339C\u339D\u339E\u33A1\u33C4\u33D5\u33D2\u33D1\u03BC\u2236\u2235\u2234\u2211\u220F\u2205\u2299\u2264\u2266\u2265\u2267\u2260\u2261\u2248\u226E\u226F\uFF0B\uFF0D\xF7\uFF1D\xB1"
  )
);
let PUNCT_CHARS = new Set<string>(
  Array.from('\uFF0C\u3002\u3001\uFF1B\uFF1A\uFF01\uFF1F,.;:!?\u2026\u2014\u2013\u2015\uFF5E~\xB7\u300C\u300D\u300E\u300F\uFF08\uFF09()\u3010\u3011\u300A\u300B\u3014\u3015\uFE5D\uFE5E\u3016\u3017\uFF5B\uFF5D{}[]\uFF1C\uFF1E\u3008\u3009\xAB\xBB\u2039\u203A"\uFF02\u201C\u201D\u2018\u2019')
);
function isUnitPrefix(ch: Loose) {
  return ch === "\u03BC" || ch === "\xB5";
}
let NUMBER_SUFFIX = new Set(
  Array.from("\xB3\xB2\xB9\u2070\u2074\u2075\u2076\u2077\u2078\u2079%\u2030\uFF05\u2103\u2109\u2032\u2033\u338E\u338F\u339C\u339D\u339E\u33A1")
);
let WORD_LINK_CHARS = new Set(
  // 故意不收三种：
  //   · `-` 由上面「字母之间的撇号/连字符」那条专门处理，两边都得是字母
  //     （don't、co-op），不会把「3-4」这种算式粘成一个词；
  //   · `.` 与 `,` 在 scanWord 里单独判：数字之间当小数点/千分位，
  //     出现在 `@`/`/` 之后的点当域名分隔（someone@example.com）。
  Array.from("@:/_?&=+#%~")
);
function isWordChar(ch: Loose) {
  return isLetterChar(ch) || isNumberChar(ch);
}
function scanWord(chars: Loose, start: Loose) {
  let j = start + 1;
  while (j < chars.length) {
    const c = chars[j] ?? "";
    if (isLetterChar(c) || isNumberChar(c) || isCombiningMark(c) || NUMBER_SUFFIX.has(c)) {
      j += 1;
      continue;
    }
    if ((c === "'" || c === "\u2019" || c === "-") && isLetterChar(chars[j + 1] ?? "")) {
      j += 2;
      continue;
    }
    if (c === "." || c === ",") {
      const prev = chars[j - 1] ?? "";
      const next = chars[j + 1] ?? "";
      if (isNumberChar(prev) && isNumberChar(next)) {
        j += 1;
        continue;
      }
      if (c === "." && isWordChar(prev) && isWordChar(next)) {
        const sofar = chars.slice(start, j).join("");
        if (sofar.includes("@") || sofar.includes("/")) {
          j += 1;
          continue;
        }
      }
      break;
    }
    if (WORD_LINK_CHARS.has(c) && isWordChar(chars[j - 1] ?? "") && isWordChar(chars[j + 1] ?? "")) {
      j += 1;
      continue;
    }
    if (c === ":" && chars[j + 1] === "/" && chars[j + 2] === "/" && isWordChar(chars[j - 1] ?? "")) {
      const after = chars[j + 3] ?? "";
      if (isWordChar(after)) {
        j += 3;
        continue;
      }
    }
    break;
  }
  return j;
}
function newColorState(): { quoteClose: string | null; bracketStack: string[] } {
  return { quoteClose: null, bracketStack: [] };
}
function pushSegment(out: Loose, text: Loose, key: Loose) {
  if (!text) return;
  const last = out[out.length - 1];
  if (last && last.key === key) {
    last.text += text;
    return;
  }
  out.push({ text, key });
}
function colorizeLine(text: Loose, state: Loose = newColorState()) {
  const out: Loose[] = [];
  const bracketStack = state.bracketStack;
  let quoteClose = state.quoteClose;
  const inside = () => {
    if (quoteClose !== null) return "txtrQuoteInner";
    if (bracketStack.length > 0) return "txtrBracketInner";
    return "bodyText";
  };
  const chars: string[] = Array.from(text as string);
  let i = 0;
  while (i < chars.length) {
    const ch = chars[i] ?? "";
    if (QUOTE_CHARS.has(ch)) {
      if (quoteClose === null && QUOTE_OPEN.has(ch)) {
        quoteClose = QUOTE_OPEN.get(ch) ?? null;
        pushSegment(out, ch, inside());
        i += 1;
        continue;
      }
      if (quoteClose !== null && ch === quoteClose) {
        const key = inside();
        quoteClose = null;
        pushSegment(out, ch, key);
        i += 1;
        continue;
      }
      pushSegment(out, ch, "bodyText");
      i += 1;
      continue;
    }
    if (BRACKET_CHARS.has(ch)) {
      const close = BRACKET_OPEN.get(ch);
      if (close) {
        bracketStack.push(close);
        pushSegment(out, ch, inside());
        i += 1;
        continue;
      }
      if (bracketStack[bracketStack.length - 1] === ch) {
        const key = inside();
        bracketStack.pop();
        pushSegment(out, ch, key);
        i += 1;
        continue;
      }
      pushSegment(out, ch, "bodyText");
      i += 1;
      continue;
    }
    if (isNumberChar(ch) || isLetterChar(ch) || isUnitPrefix(ch) && isLetterChar(chars[i + 1] ?? "")) {
      const end = scanWord(chars, i);
      const word = chars.slice(i, end).join("");
      const hasLetter = [...word].some(isLetterChar);
      const key = inside() === "bodyText" ? hasLetter ? "txtrEnglish" : "txtrNumber" : inside();
      pushSegment(out, word, key);
      i = end;
      continue;
    }
    if (SPECIAL_CHARS.has(ch)) {
      pushSegment(out, ch, inside());
      i += 1;
      continue;
    }
    if (PUNCT_CHARS.has(ch)) {
      pushSegment(out, ch, inside());
      i += 1;
      continue;
    }
    pushSegment(out, ch, inside());
    i += 1;
  }
  state.quoteClose = quoteClose;
  return out;
}

export { QUOTE_PAIRS, QUOTE_OPEN, BRACKET_PAIRS, BRACKET_OPEN, QUOTE_CHARS, BRACKET_CHARS, isNumberChar, isLetterChar, isCombiningMark, SPECIAL_CHARS, PUNCT_CHARS, isUnitPrefix, NUMBER_SUFFIX, WORD_LINK_CHARS, isWordChar, scanWord, newColorState, pushSegment, colorizeLine };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
