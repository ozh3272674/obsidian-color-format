// src/settings/secretStore.ts
var API_KEY_SECRET_ID = "color-format-api-key";
function readStoredKey(store) {
  if (!store) return "";
  try {
    const v = store.getSecret(API_KEY_SECRET_ID);
    return typeof v === "string" ? v.trim() : "";
  } catch {
    return "";
  }
}
function writeStoredKey(store, key) {
  if (!store) return false;
  try {
    store.setSecret(API_KEY_SECRET_ID, key);
    return true;
  } catch {
    return false;
  }
}
