import { http } from "../core/http.js";

// Lista materias del docente (para seleccionar al crear sesión)
export function listMisMaterias() {
  return http("/docente/materias", { method: "GET" });
}

// Crear sesión: { id_materia } -> devuelve { id_sesion, codigo_acceso, fecha_inicio, ... }
export function crearSesion(body) {
  return http("/docente/sesiones", { method: "POST", body });
}

// Finalizar sesión: set fecha_fin + estado FINALIZADA
export function finalizarSesion(id_sesion) {
  return http(`/docente/sesiones/${id_sesion}/finalizar`, { method: "POST" });
}

// Listar sesiones creadas por el docente
export function listarSesionesDocente() {
  return http("/docente/sesiones", { method: "GET" });
}
