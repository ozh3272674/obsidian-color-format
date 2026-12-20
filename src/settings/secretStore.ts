/* eslint-disable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call -- 历史代码使用宽松类型别名 Loose，动态字段访问无法在短期内全部收窄 */
let API_KEY_SECRET_ID = "color-format-api-key";
function readStoredKey(store: Loose) {
  if (!store) return "";
  try {
    const v = store.getSecret(API_KEY_SECRET_ID);
    return typeof v === "string" ? v.trim() : "";
  } catch {
    return "";
  }
}
function writeStoredKey(store: Loose, key: Loose) {
  if (!store) return false;
  try {
    store.setSecret(API_KEY_SECRET_ID, key);
    // B-37：写入后读回一致才认可；宿主静默失败时返回 false 触发降级提示。
    if (typeof store.getSecret === "function") {
      const back = store.getSecret(API_KEY_SECRET_ID);
      if (typeof back !== "string" || back !== key) return false;
    }
    return true;
  } catch {
    return false;
  }
}

export { API_KEY_SECRET_ID, readStoredKey, writeStoredKey };
/* eslint-enable @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call -- 恢复规则检查 */
