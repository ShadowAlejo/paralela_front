import { renderShell } from "../shared/layout.js";
import { el, toast, loader } from "../shared/components.js";
import { listMaterias, createMateria, updateMateria, deleteMateria } from "../../services/apiAdmin.js";

export default function MateriasPage() {
  let rootRef = null;

  async function refresh() {
    if (!rootRef) return;
    const host = rootRef.querySelector("[data-host='list']");
    host.innerHTML = "";
    host.appendChild(loader("Cargando materias..."));

    try {
      const items = await listMaterias();
      host.innerHTML = "";

      if (!items || items.length === 0) {
        host.appendChild(el("div", { class: "card" }, [
          el("p", { class: "p" }, "No hay materias registradas.")
        ]));
        return;
      }

      const table = el("table", { class: "card", style: "width:100%; border-collapse:collapse;" }, []);
      const thead = el("thead", {}, el("tr", {}, [
        th("ID"), th("Código"), th("Nombre"), th("Descripción"), th("Acciones")
      ]));
      const tbody = el("tbody");

      items.forEach(m => {
        const tr = el("tr", {}, [
          td(m.id_materia),
          td(m.codigo),
          td(m.nombre),
          td(m.descripcion || ""),
          tdActions(m)
        ]);
        tbody.appendChild(tr);
      });

      table.appendChild(thead);
      table.appendChild(tbody);
      host.appendChild(table);
    } catch (e) {
      host.innerHTML = "";
      host.appendChild(el("div", { class: "card" }, [
        el("p", { class: "p", style: "color: var(--danger);" }, e.message || "Error cargando materias")
      ]));
    }
  }

  function th(text) { return el("th", { style: "text-align:left; padding:10px; border-bottom:1px solid var(--border);" }, text); }
  function td(text) { return el("td", { style: "padding:10px; border-bottom:1px solid var(--border); color: var(--text);" }, String(text ?? "")); }

  function tdActions(m) {
    const btnEdit = el("button", { class: "btn" }, "Editar");
    const btnDel = el("button", { class: "btn danger" }, "Eliminar");

    btnEdit.addEventListener("click", async () => {
      const nombre = prompt("Nombre:", m.nombre);
      if (nombre === null) return;
      const codigo = prompt("Código:", m.codigo);
      if (codigo === null) return;
      const descripcion = prompt("Descripción:", m.descripcion || "");
      if (descripcion === null) return;

      try {
        await updateMateria(m.id_materia, { nombre, codigo, descripcion });
        toast("OK", "Materia actualizada");
        await refresh();
      } catch (e) {
        toast("Error", e.message || "No se pudo actualizar");
      }
    });

    btnDel.addEventListener("click", async () => {
      if (!confirm(`¿Eliminar materia ${m.codigo} - ${m.nombre}?`)) return;
      try {
        await deleteMateria(m.id_materia);
        toast("OK", "Materia eliminada");
        await refresh();
      } catch (e) {
        toast("Error", e.message || "No se pudo eliminar");
      }
    });

    return el("td", { style: "padding:10px; border-bottom:1px solid var(--border);" }, [
      el("div", { class: "row" }, [btnEdit, btnDel])
    ]);
  }

  return {
    title: "Materias",
    async render(root, ctx) {
      rootRef = root;
      const { content } = renderShell(root, { title: "Materias", path: ctx.path });

      const inCodigo = el("input", { placeholder: "Código (ej: BD-101)" });
      const inNombre = el("input", { placeholder: "Nombre" });
      const inDesc = el("input", { placeholder: "Descripción (opcional)" });
      const btnAdd = el("button", { class: "btn" }, "Crear");

      btnAdd.addEventListener("click", async () => {
        const codigo = inCodigo.value.trim();
        const nombre = inNombre.value.trim();
        const descripcion = inDesc.value.trim();

        if (!codigo || !nombre) {
          toast("Faltan datos", "Código y nombre son obligatorios");
          return;
        }

        btnAdd.disabled = true;
        try {
          await createMateria({ codigo, nombre, descripcion });
          inCodigo.value = ""; inNombre.value = ""; inDesc.value = "";
          toast("OK", "Materia creada");
          await refresh();
        } catch (e) {
          toast("Error", e.message || "No se pudo crear");
        } finally {
          btnAdd.disabled = false;
        }
      });

      content.appendChild(el("div", { class: "card" }, [
        el("div", { class: "row" }, [inCodigo, inNombre, inDesc, btnAdd]),
      ]));

      content.appendChild(el("div", { "data-host": "list" }, ""));
      await refresh();
    },
    destroy() {
      rootRef = null;
    }
  };
}
