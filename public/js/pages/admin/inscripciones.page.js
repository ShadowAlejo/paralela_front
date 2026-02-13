import { renderShell } from "../shared/layout.js";
import { el, loader, toast } from "../shared/components.js";
import {
  listUsuarios,
  listMaterias,
  listInscripciones,
  createInscripcion,
  deleteInscripcion
} from "../../services/apiAdmin.js";

export default function InscripcionesPage() {
  let rootRef = null;

  async function refresh() {
    const host = rootRef.querySelector("[data-host='list']");
    host.innerHTML = "";
    host.appendChild(loader("Cargando inscripciones..."));

    try {
      const items = await listInscripciones();
      host.innerHTML = "";

      if (!items || items.length === 0) {
        host.appendChild(el("div", { class: "card" }, [
          el("p", { class: "p" }, "No hay inscripciones estudiante ↔ materia.")
        ]));
        return;
      }

      const table = el("table", { class: "card", style: "width:100%; border-collapse:collapse;" });
      table.appendChild(el("thead", {}, el("tr", {}, [
        th("ID"), th("Estudiante"), th("Materia"), th("Fecha"), th("Acciones")
      ])));

      const tbody = el("tbody");
      items.forEach(x => {
        const estLabel = x.estudiante_nombre || x.estudiante_email || x.id_estudiante;
        const matLabel = x.materia_nombre || x.materia_codigo || x.id_materia;

        const btnDel = el("button", { class: "btn danger" }, "Eliminar");
        btnDel.addEventListener("click", async () => {
          const id = x.id_inscripcion;
          if (!id) {
            toast("Error", "No vino id_inscripcion desde el backend");
            return;
          }
          if (!confirm(`¿Eliminar inscripción #${id}?`)) return;

          try {
            await deleteInscripcion(id);
            toast("OK", "Inscripción eliminada");
            await refresh();
          } catch (e) {
            toast("Error", e.message || "No se pudo eliminar");
          }
        });

        tbody.appendChild(el("tr", {}, [
          td(x.id_inscripcion ?? ""),
          td(String(estLabel)),
          td(String(matLabel)),
          td(formatDate(x.fecha_inscripcion)),
          el("td", { style: cellStyle() }, el("div", { class: "row" }, [btnDel]))
        ]));
      });

      table.appendChild(tbody);
      host.appendChild(table);
    } catch (e) {
      host.innerHTML = "";
      host.appendChild(el("div", { class: "card" }, [
        el("p", { class: "p", style: "color: var(--danger);" }, e.message || "Error cargando inscripciones")
      ]));
    }
  }

  function cellStyle() {
    return "padding:10px; border-bottom:1px solid var(--border);";
  }
  function th(text) {
    return el("th", { style: "text-align:left; padding:10px; border-bottom:1px solid var(--border);" }, text);
  }
  function td(text) {
    return el("td", { style: cellStyle() }, String(text ?? ""));
  }
  function formatDate(d) {
    if (!d) return "";
    try { return new Date(d).toLocaleString(); } catch { return String(d); }
  }

  return {
    title: "Inscripciones",
    async render(root, ctx) {
      rootRef = root;
      const { content } = renderShell(root, { title: "Inscripciones Estudiante a Materia", path: ctx.path });

      const selEst = el("select", {});
      const selMateria = el("select", {});
      const btnInscribir = el("button", { class: "btn" }, "Inscribir");

      content.appendChild(el("div", { class: "card" }, [
        el("p", { class: "p" }, "Admin: inscribe estudiantes a materias (tabla inscripciones_estudiante)."),
        el("hr", { class: "sep" }),
        el("div", { class: "row" }, [selEst, selMateria, btnInscribir])
      ]));

      content.appendChild(el("div", { "data-host": "list" }, ""));

      // Cargar selects
      try {
        selEst.appendChild(el("option", { value: "" }, "Seleccione estudiante..."));
        const ests = await listUsuarios({ rol: "ESTUDIANTE" });
        (ests || []).forEach(s => {
          selEst.appendChild(el("option", { value: s.id_usuario }, `${s.nombre_completo} (${s.email})`));
        });

        selMateria.appendChild(el("option", { value: "" }, "Seleccione materia..."));
        const materias = await listMaterias();
        (materias || []).forEach(m => {
          selMateria.appendChild(el("option", { value: m.id_materia }, `${m.codigo} - ${m.nombre}`));
        });
      } catch (e) {
        toast("Error", e.message || "No se pudieron cargar listas base");
      }

      btnInscribir.addEventListener("click", async () => {
        const id_estudiante = Number(selEst.value);
        const id_materia = Number(selMateria.value);

        if (!id_estudiante || !id_materia) {
          toast("Faltan datos", "Selecciona estudiante y materia");
          return;
        }

        btnInscribir.disabled = true;
        try {
          await createInscripcion({ id_estudiante, id_materia });
          toast("OK", "Inscripción creada");
          await refresh();
        } catch (e) {
          toast("Error", e.message || "No se pudo inscribir");
        } finally {
          btnInscribir.disabled = false;
        }
      });

      await refresh();
    },
    destroy() { rootRef = null; }
  };
}
