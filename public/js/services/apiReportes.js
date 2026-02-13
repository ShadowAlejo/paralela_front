import { http } from "../core/http.js";

// Reporte de sesión completa (agregados)
export function reporteSesion(id_sesion) {
  return http(`/reportes/sesiones/${id_sesion}`, { method: "GET" });
}

// Reporte de un alumno en una sesión
export function reporteAlumnoEnSesion(id_sesion, id_estudiante) {
  return http(`/reportes/sesiones/${id_sesion}/alumnos/${id_estudiante}`, { method: "GET" });
}
