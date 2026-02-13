import { renderShell } from "../shared/layout.js";
import { el, loader, toast } from "../shared/components.js";
import {
  listUsuarios,
  listMaterias,
  listDocenteMateria,
  createDocenteMateria,
  deleteDocenteMateria
} from "../../services/apiAdmin.js";

export default function DocenteMateriaPage() {
  let rootRef = null;

  async function refresh() {
    const host = rootRef.querySelector("[data-host='list']");
    host.innerHTML = "";
    host.appendChild(loader("Cargando asignaciones..."));

    try {
      const items = await listDocenteMateria();
      host.innerHTML = "";

      if (!items || items.length === 0) {
        host.appendChild(el("div", { class: "card" }, [
          el("p", { class: "p" }, "No hay asignaciones docente ↔ materia.")
        ]));
        return;
      }

      const table = el("table", { class: "card", style: "width:100%; border-collapse:collapse;" });
      table.appendChild(el("thead", {}, el("tr", {}, [
        th("ID"), th("Docente"), th("Materia"), th("Fecha"), th("Acciones")
      ])));

      const tbody = el("tbody");
      items.forEach(x => {
        const docenteLabel = x.docente_nombre || x.docente_email || x.id_docente;
        const materiaLabel = x.materia_nombre || x.materia_codigo || x.id_materia;

        const btnDel = el("button", { class: "btn danger" }, "Eliminar");
        btnDel.addEventListener("click", async () => {
          const id = x.id_docente_materia;
          if (!id) {
            toast("Error", "No vino id_docente_materia desde el backend");
            return;
          }
          if (!confirm(`¿Eliminar asignación #${id}?`)) return;

          try {
            await deleteDocenteMateria(id);
            toast("OK", "Asignación eliminada");
            await refresh();
          } catch (e) {
            toast("Error", e.message || "No se pudo eliminar");
          }
        });

        tbody.appendChild(el("tr", {}, [
          td(x.id_docente_materia ?? ""),
          td(String(docenteLabel)),
          td(String(materiaLabel)),
          td(formatDate(x.fecha_asignacion)),
          el("td", { style: cellStyle() }, el("div", { class: "row" }, [btnDel]))
        ]));
      });

      table.appendChild(tbody);
      host.appendChild(table);
    } catch (e) {
      host.innerHTML = "";
      host.appendChild(el("div", { class: "card" }, [
        el("p", { class: "p", style: "color: var(--danger);" }, e.message || "Error cargando asignaciones")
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
    title: "Docente ↔ Materia",
    async render(root, ctx) {
      rootRef = root;
      const { content } = renderShell(root, { title: "Asignar Docente a Materia", path: ctx.path });

      const selDocente = el("select", {});
      const selMateria = el("select", {});
      const btnAsignar = el("button", { class: "btn" }, "Asignar");

      content.appendChild(el("div", { class: "card" }, [
        el("p", { class: "p" }, "Admin: asigna docentes a materias (tabla docente_materia)."),
        el("hr", { class: "sep" }),
        el("div", { class: "row" }, [selDocente, selMateria, btnAsignar])
      ]));

      content.appendChild(el("div", { "data-host": "list" }, ""));

      // Cargar selects
      try {
        selDocente.appendChild(el("option", { value: "" }, "Seleccione docente..."));
        const docentes = await listUsuarios({ rol: "DOCENTE" });
        (docentes || []).forEach(d => {
          selDocente.appendChild(el("option", { value: d.id_usuario }, `${d.nombre_completo} (${d.email})`));
        });

        selMateria.appendChild(el("option", { value: "" }, "Seleccione materia..."));
        const materias = await listMaterias();
        (materias || []).forEach(m => {
          selMateria.appendChild(el("option", { value: m.id_materia }, `${m.codigo} - ${m.nombre}`));
        });
      } catch (e) {
        toast("Error", e.message || "No se pudieron cargar listas base");
      }

      btnAsignar.addEventListener("click", async () => {
        const id_docente = Number(selDocente.value);
        const id_materia = Number(selMateria.value);

        if (!id_docente || !id_materia) {
          toast("Faltan datos", "Selecciona docente y materia");
          return;
        }

        btnAsignar.disabled = true;
        try {
          await createDocenteMateria({ id_docente, id_materia });
          toast("OK", "Asignación creada");
          await refresh();
        } catch (e) {
          toast("Error", e.message || "No se pudo asignar");
        } finally {
          btnAsignar.disabled = false;
        }
      });

      await refresh();
    },
    destroy() { rootRef = null; }
  };
}
