import { CONFIG } from "../config.js";
import { store } from "./store.js";

export async function http(path, { method = "GET", headers = {}, body = null, token = null } = {}) {
  const url = CONFIG.apiBaseUrl + path;

  const h = { ...headers };
  const hasBody = body !== null && body !== undefined;

  if (hasBody && !h["Content-Type"]) h["Content-Type"] = "application/json";

  const t = token ?? store.token;
  if (t) h["Authorization"] = "Bearer " + t;

  const res = await fetch(url, {
    method,
    headers: h,
    body: hasBody ? JSON.stringify(body) : null
  });

  const text = await res.text();
  const data = text ? safeJsonParse(text) : null;

  if (!res.ok) {
    // Convención típica: 401 => token inválido/expirado
    if (res.status === 401) {
      store.clear();
    }
    const msg = (data && (data.message || data.error)) ? (data.message || data.error) : `HTTP ${res.status}`;
    const err = new Error(msg);
    err.status = res.status;
    err.data = data;
    throw err;
  }

  return data;
}

function safeJsonParse(text) {
  try { return JSON.parse(text); } catch { return { message: text }; }
}
