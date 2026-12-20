var API_KEY_SECRET_ID = "color-format-api-key";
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
