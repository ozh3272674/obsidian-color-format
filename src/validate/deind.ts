/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
let PARTICLES = /* @__PURE__ */ new Set(["\u7684", "\u5730", "\u5F97"]);
let isParticle = (ch: Loose) => PARTICLES.has(ch);
function particlePositions(s: Loose) {
  const out: Loose[] = [];
  for (let i = 0; i < s.length; i++) if (isParticle(s[i])) out.push(i);
  return out;
}
function coreAfter(s: Loose, from: Loose, count2: Loose) {
  let out = "";
  for (let i = from; i < s.length && out.length < count2; i++) {
    if (/[\p{P}\p{S}\p{Z}\s]/u.test(s[i])) continue;
    out += s[i];
  }
  return out;
}
function revertParticleSubstitutions(orig: Loose, next: Loose) {
  const po = particlePositions(orig);
  const pn = particlePositions(next);
  if (po.length === 0 || po.length !== pn.length) {
    return { text: next, fixed: 0, aligned: false };
  }
  const arr = next.split("");
  let fixed = 0;
  for (let k = 0; k < po.length; k++) {
    const i = po[k];
    const j = pn[k];
    if (arr[j] === orig[i]) continue;
    if (!isParticle(arr[j])) continue;
    if (coreAfter(orig, i + 1, 4) !== coreAfter(next, j + 1, 4)) continue;
    arr[j] = orig[i];
    fixed++;
  }
  return { text: arr.join(""), fixed, aligned: true };
}

export { PARTICLES, isParticle, particlePositions, coreAfter, revertParticleSubstitutions };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-return -- 恢复规则检查 */
