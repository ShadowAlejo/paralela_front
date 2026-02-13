import { store } from "./store.js";
import { navigate } from "./router.js";

export function requireAuth() {
  if (!store.token) {
    navigate("/login");
    return false;
  }
  return true;
}

export function requireRole(...rolesPermitidos) {
  if (!store.token) {
    navigate("/login");
    return false;
  }

  const rol = store.user?.rol;
  if (!rol || !rolesPermitidos.includes(rol)) {
    navigate("/403");
    return false;
  }

  return true;
}
