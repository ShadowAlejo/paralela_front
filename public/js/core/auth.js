import { store } from "./store.js";
import { login as apiLogin, logout as apiLogout, me as apiMe } from "../services/apiAuth.js";

export async function login(email, password) {
  const data = await apiLogin({ email, password });

  // Esperado: { token, user: { id, rol, nombre_completo, email } }
  store.token = data.token || "";
  store.user = data.user || null;

  return store.user;
}

export async function logout() {
  try {
    await apiLogout();
  } finally {
    store.clear();
  }
}

export function isAuthenticated() {
  return Boolean(store.token);
}

export function getCurrentUser() {
  return store.user;
}

export async function syncMe() {
  // Opcional: si backend provee /auth/me para validar token y recuperar user
  const data = await apiMe();
  if (data && data.user) store.user = data.user;
  return store.user;
}
