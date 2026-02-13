import { http } from "../core/http.js";

// ----- Materias -----
export function listMaterias() {
  return http("/admin/materias", { method: "GET" });
}

export function createMateria(body) {
  // body: { nombre, codigo, descripcion }
  return http("/admin/materias", { method: "POST", body });
}

export function updateMateria(id_materia, body) {
  return http(`/admin/materias/${id_materia}`, { method: "PUT", body });
}

export function deleteMateria(id_materia) {
  return http(`/admin/materias/${id_materia}`, { method: "DELETE" });
}

// ----- Usuarios -----
export function listUsuarios({ rol = "", q = "" } = {}) {
  const params = new URLSearchParams();
  if (rol) params.set("rol", rol);
  if (q) params.set("q", q);
  const qs = params.toString() ? `?${params.toString()}` : "";
  return http(`/admin/usuarios${qs}`, { method: "GET" });
}

export function createUsuario(body) {
  // body: { nombre_completo, email, password, rol }
  return http("/admin/usuarios", { method: "POST", body });
}

export function updateUsuario(id_usuario, body) {
  // body: { nombre_completo?, email?, activo?, rol? }
  return http(`/admin/usuarios/${id_usuario}`, { method: "PUT", body });
}

export function setUsuarioActivo(id_usuario, activo) {
  return http(`/admin/usuarios/${id_usuario}/activo`, { method: "PATCH", body: { activo } });
}

export function deleteUsuario(id_usuario) {
  return http(`/admin/usuarios/${id_usuario}`, { method: "DELETE" });
}

// ----- IA: Modelos -----
export function listarModelosIA() {
  return http("/admin/ia/modelos", { method: "GET" });
}

export function entrenarModeloIA(body) {
  // body ejemplo: { nombre_base, descripcion } o { dataset_id, nombre_base, ... }
  return http("/admin/ia/modelos/train", { method: "POST", body });
}

export function activarModeloIA(id_modelo) {
  return http(`/admin/ia/modelos/${id_modelo}/activar`, { method: "POST" });
}

export function desactivarModeloIA(id_modelo) {
  return http(`/admin/ia/modelos/${id_modelo}/desactivar`, { method: "POST" });
}

// Probar modelo (predicción): recibe features/landmarks y devuelve predicción
export function predecirIA(body) {
  // body ejemplo: { ear_ojos, mar_boca, pitch_cabeza } o { landmarks:[...] }
  return http("/admin/ia/predict", { method: "POST", body });
}

// Lista asignaciones (opcional: filtros ?id_docente=&id_materia=)
export function listDocenteMateria({ id_docente = "", id_materia = "" } = {}) {
  const params = new URLSearchParams();
  if (id_docente) params.set("id_docente", id_docente);
  if (id_materia) params.set("id_materia", id_materia);
  const qs = params.toString() ? `?${params.toString()}` : "";
  return http(`/admin/docente-materia${qs}`, { method: "GET" });
}

// Crear asignación docente_materia
export function createDocenteMateria(body) {
  // body: { id_docente, id_materia }
  return http("/admin/docente-materia", { method: "POST", body });
}

// Eliminar asignación por id_docente_materia (recomendado)
export function deleteDocenteMateria(id_docente_materia) {
  return http(`/admin/docente-materia/${id_docente_materia}`, { method: "DELETE" });
}

/* =========================
   Inscripciones estudiante ↔ materia
   ========================= */

export function listInscripciones({ id_estudiante = "", id_materia = "" } = {}) {
  const params = new URLSearchParams();
  if (id_estudiante) params.set("id_estudiante", id_estudiante);
  if (id_materia) params.set("id_materia", id_materia);
  const qs = params.toString() ? `?${params.toString()}` : "";
  return http(`/admin/inscripciones${qs}`, { method: "GET" });
}

export function createInscripcion(body) {
  // body: { id_estudiante, id_materia }
  return http("/admin/inscripciones", { method: "POST", body });
}

export function deleteInscripcion(id_inscripcion) {
  return http(`/admin/inscripciones/${id_inscripcion}`, { method: "DELETE" });
}