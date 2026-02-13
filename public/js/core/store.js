import { CONFIG } from "../config.js";

export const store = {
  get token() { return localStorage.getItem(CONFIG.storageTokenKey) || ""; },
  set token(v) { localStorage.setItem(CONFIG.storageTokenKey, v || ""); },

  get user() {
    const raw = localStorage.getItem(CONFIG.storageUserKey);
    return raw ? JSON.parse(raw) : null;
  },
  set user(v) {
    if (!v) localStorage.removeItem(CONFIG.storageUserKey);
    else localStorage.setItem(CONFIG.storageUserKey, JSON.stringify(v));
  },

  clear() {
    localStorage.removeItem(CONFIG.storageTokenKey);
    localStorage.removeItem(CONFIG.storageUserKey);
  }
};
