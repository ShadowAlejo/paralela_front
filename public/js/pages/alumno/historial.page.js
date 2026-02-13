import { renderShell } from "../shared/layout.js";
import { el, loader } from "../shared/components.js";
import { historial } from "../../services/apiAlumno.js";

export default function HistorialPage() {
  let rootRef = null;

  async function refresh() {
    const host = rootRef.querySelector("[data-host='hist']");
    host.innerHTML = "";
    host.appendChild(loader("Cargando historial..."));

    try {
      const items = await historial();
      host.innerHTML = "";

      host.appendChild(el("div", { class: "card" }, [
        el("h3", { class: "h1" }, "Historial"),
        el("pre", { style: "white-space:pre-wrap; margin:0; color: var(--muted);" }, JSON.stringify(items, null, 2))
      ]));
    } catch (e) {
      host.innerHTML = "";
      host.appendChild(el("div", { class: "card" }, [
        el("p", { class: "p", style: "color: var(--danger);" }, e.message || "No se pudo cargar historial")
      ]));
    }
  }

  return {
    title: "Historial",
    async render(root, ctx) {
      rootRef = root;
      const { content } = renderShell(root, { title: "Historial", path: ctx.path });
      content.appendChild(el("div", { "data-host": "hist" }, ""));
      await refresh();
    },
    destroy() { rootRef = null; }
  };
}
