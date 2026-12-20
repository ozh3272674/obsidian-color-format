/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
function range(from: Loose, to: Loose = from) {
  const out: Loose[] = [];
  const start = Date.UTC(Number(from.slice(0, 4)), Number(from.slice(5, 7)) - 1, Number(from.slice(8, 10)));
  const end = Date.UTC(Number(to.slice(0, 4)), Number(to.slice(5, 7)) - 1, Number(to.slice(8, 10)));
  for (let t = start; t <= end; t += 864e5) {
    const d = new Date(t);
    const m = String(d.getUTCMonth() + 1).padStart(2, "0");
    const day = String(d.getUTCDate()).padStart(2, "0");
    out.push(`${d.getUTCFullYear()}-${m}-${day}`);
  }
  return out;
}
let HOLIDAYS = {
  2026: {
    issuer: "\u56FD\u52A1\u9662\u529E\u516C\u5385",
    source: "\u5173\u4E8E 2026 \u5E74\u90E8\u5206\u8282\u5047\u65E5\u5B89\u6392\u7684\u901A\u77E5\uFF082025-11-04\uFF09",
    off: [
      // 元旦：1月1日（周四）至3日（周六）放假调休，共3天
      ...range("2026-01-01", "2026-01-03"),
      // 春节：2月15日（农历腊月二十八、周日）至23日（农历正月初七、周一），共9天
      ...range("2026-02-15", "2026-02-23"),
      // 清明节：4月4日（周六）至6日（周一），共3天
      ...range("2026-04-04", "2026-04-06"),
      // 劳动节：5月1日（周五）至5日（周二），共5天
      ...range("2026-05-01", "2026-05-05"),
      // 端午节：6月19日（周五）至21日（周日），共3天
      ...range("2026-06-19", "2026-06-21"),
      // 中秋节：9月25日（周五）至27日（周日），共3天
      ...range("2026-09-25", "2026-09-27"),
      // 国庆节：10月1日（周四）至7日（周三），共7天
      ...range("2026-10-01", "2026-10-07")
    ]
  },
  2027: {
    issuer: "\u56FD\u52A1\u9662\u529E\u516C\u5385",
    source: "\u5173\u4E8E 2027 \u5E74\u90E8\u5206\u8282\u5047\u65E5\u5B89\u6392\u7684\u901A\u77E5\uFF082026-11-05\uFF09",
    off: [
      // 元旦：1月1日（周五）至3日（周日），共3天
      ...range("2027-01-01", "2027-01-03"),
      // 春节：2月5日（农历除夕、周五）至13日（农历正月初八、周六），共9天
      ...range("2027-02-05", "2027-02-13"),
      // 清明节：4月3日（周六）至5日（周一），共3天
      ...range("2027-04-03", "2027-04-05"),
      // 劳动节：5月1日（周六）至5日（周三），共5天
      ...range("2027-05-01", "2027-05-05"),
      // 端午节：6月9日（周三），共1天
      ...range("2027-06-09"),
      // 中秋节：9月15日（周三），共1天
      ...range("2027-09-15"),
      // 国庆节：10月1日（周五）至7日（周四），共7天
      ...range("2027-10-01", "2027-10-07")
    ]
  }
};
let OFF_SET = new Set(Object.values(HOLIDAYS).flatMap((y: Loose) => y.off));
function isHoliday(day: Loose) {
  return OFF_SET.has(day);
}

export { range, HOLIDAYS, OFF_SET, isHoliday };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
