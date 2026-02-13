import { renderShell } from "../shared/layout.js";
import { el, loader, toast } from "../shared/components.js";
import { listarSesionesDocente } from "../../services/apiDocente.js";
import { navigate } from "../../core/router.js";

export default function DocenteDashboardPage() {
  let rootRef = null;

  async function refresh() {
    const host = rootRef.querySelector("[data-host='sesiones']");
    host.innerHTML = "";
    host.appendChild(loader("Cargando sesiones..."));

    try {
      const sesiones = await listarSesionesDocente();
      host.innerHTML = "";

      if (!sesiones || sesiones.length === 0) {
        host.appendChild(el("div", { class: "card" }, [
          el("p", { class: "p" }, "Aún no has creado sesiones.")
        ]));
        return;
      }

      const list = el("div", { class: "card" }, [
        el("h3", { class: "h1" }, "Sesiones recientes"),
      ]);

      sesiones.slice(0, 10).forEach(s => {
        list.appendChild(el("div", { class: "row", style: "justify-content:space-between; padding:10px 0; border-top:1px solid var(--border);" }, [
          el("div", {}, [
            el("div", {}, `Materia: ${s.materia_nombre || s.id_materia}`),
            el("div", { class: "p" }, `Código: ${s.codigo_acceso} | Estado: ${s.estado}`)
          ]),
          el("button", {
            class: "btn secondary",
            onclick: () => {
              // Guardamos selección en querystring simple (fase base)
              location.hash = `#/docente/reportes?id_sesion=${encodeURIComponent(s.id_sesion)}`;
            }
          }, "Ver reporte")
        ]));
      });

      host.appendChild(list);
    } catch (e) {
      host.innerHTML = "";
      host.appendChild(el("div", { class: "card" }, [
        el("p", { class: "p", style: "color: var(--danger);" }, e.message || "Error cargando sesiones")
      ]));
    }
  }

  return {
    title: "Docente",
    async render(root, ctx) {
      rootRef = root;
      const { content } = renderShell(root, { title: "Dashboard Docente", path: ctx.path });

      content.appendChild(el("div", { class: "card" }, [
        el("div", { class: "row" }, [
          el("button", { class: "btn", onclick: () => navigate("/docente/iniciar-clase") }, "Iniciar clase"),
          el("button", { class: "btn secondary", onclick: () => navigate("/docente/reportes") }, "Ver reportes")
        ])
      ]));

      content.appendChild(el("div", { "data-host": "sesiones" }, ""));
      await refresh();
      toast("OK", "Módulo Docente listo (base)");
    },
    destroy() { rootRef = null; }
  };
}
