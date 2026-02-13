import { http } from "../core/http.js";

export function login(body) {
  return http("/auth/login", { method: "POST", body, token: "" });
}

export function logout() {
  return http("/auth/logout", { method: "POST" });
}

// Opcional si tu backend lo ofrece
export function me() {
  return http("/auth/me", { method: "GET" });
}

export function changePassword(body) {
  // body: { currentPassword, newPassword }
  return http("/auth/password", { method: "PUT", body });
}
