import { renderShell } from "../shared/layout.js";
import { el, loader, toast } from "../shared/components.js";
import { inboxClases } from "../../services/apiAlumno.js";
import { navigate } from "../../core/router.js";

export default function BandejaClasesPage() {
  let rootRef = null;

  async function refresh() {
    const host = rootRef.querySelector("[data-host='list']");
    host.innerHTML = "";
    host.appendChild(loader("Cargando bandeja..."));

    try {
      const items = await inboxClases();
      host.innerHTML = "";

      if (!items || items.length === 0) {
        host.appendChild(el("div", { class: "card" }, [
          el("p", { class: "p" }, "No tienes clases en la bandeja.")
        ]));
        return;
      }

      const card = el("div", { class: "card" }, [
        el("h3", { class: "h1" }, "Clases / sesiones disponibles")
      ]);

      items.forEach(x => {
        const codigo = x.codigo_acceso || "";
        card.appendChild(el("div", {
          class: "row",
          style: "justify-content:space-between; padding:10px 0; border-top:1px solid var(--border);"
        }, [
          el("div", {}, [
            el("div", {}, `Materia: ${x.materia_nombre || x.id_materia || "?"}`),
            el("div", { class: "p" }, `Docente: ${x.docente_nombre || x.id_docente || "?"}`),
            el("div", { class: "p" }, `Código: ${codigo || "(no provisto)"}`)
          ]),
          el("button", {
            class: "btn",
            onclick: () => {
              if (codigo) location.hash = `#/alumno/unirse?codigo=${encodeURIComponent(codigo)}`;
              else navigate("/alumno/unirse");
            }
          }, "Unirse")
        ]));
      });

      host.appendChild(card);
    } catch (e) {
      host.innerHTML = "";
      toast("Error", e.message || "No se pudo cargar bandeja");
      host.appendChild(el("div", { class: "card" }, [
        el("p", { class: "p", style: "color: var(--danger);" }, e.message || "Error")
      ]));
    }
  }

  return {
    title: "Bandeja",
    async render(root, ctx) {
      rootRef = root;
      const { content } = renderShell(root, { title: "Bandeja de clases", path: ctx.path });

      content.appendChild(el("div", { "data-host": "list" }, ""));
      await refresh();
    },
    destroy() { rootRef = null; }
  };
}
