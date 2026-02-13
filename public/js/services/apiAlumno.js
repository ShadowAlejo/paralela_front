import { http } from "../core/http.js";

// Bandeja: sesiones disponibles para el estudiante (por inscripciones)
export function inboxClases() {
  return http("/alumno/inbox", { method: "GET" });
}

// Unirse por código: crea/actualiza asistencia, retorna datos de sesión
export function unirsePorCodigo(codigo_acceso) {
  return http("/alumno/sesiones/join", { method: "POST", body: { codigo_acceso } });
}

// Marcar salida (si tu backend lo implementa)
export function marcarSalida(id_sesion) {
  return http(`/alumno/sesiones/${id_sesion}/leave`, { method: "POST" });
}

// Enviar métrica (inserta en metricas_tiempo_real)
export function enviarMetrica(body) {
  // body esperado: { id_sesion, timestamp, ear_ojos, mar_boca, pitch_cabeza, prediccion_ia }
  return http("/alumno/metricas", { method: "POST", body });
}

// Historial (asistencia / sesiones)
export function historial() {
  return http("/alumno/historial", { method: "GET" });
}
