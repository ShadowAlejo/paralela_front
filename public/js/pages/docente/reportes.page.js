import { renderShell } from "../shared/layout.js";
import { el, loader, toast } from "../shared/components.js";
import { listarSesionesDocente } from "../../services/apiDocente.js";
import { reporteSesion } from "../../services/apiReportes.js";

function getQueryParam(name) {
  const raw = location.hash.split("?")[1] || "";
  return new URLSearchParams(raw).get(name);
}

export default function ReportesPage() {
  let rootRef = null;

  async function cargarSesiones(select) {
    select.innerHTML = "";
    select.appendChild(el("option", { value: "" }, "Seleccione sesión..."));
    const sesiones = await listarSesionesDocente();
    (sesiones || []).forEach(s => {
      const label = `#${s.id_sesion} | ${s.codigo_acceso} | ${s.estado}`;
      select.appendChild(el("option", { value: s.id_sesion }, label));
    });
  }

  return {
    title: "Reportes",
    async render(root, ctx) {
      rootRef = root;
      const { content } = renderShell(root, { title: "Reportes (sesión)", path: ctx.path });

      const selSesion = el("select", {});
      const btnVer = el("button", { class: "btn" }, "Ver");
      const host = el("div", { "data-host": "reporte" }, "");

      content.appendChild(el("div", { class: "card" }, [
        el("div", { class: "row" }, [selSesion, btnVer]),
        el("p", { class: "p" }, "Este reporte es base (Fase 3): luego lo convertimos en tablas/porcentajes.")
      ]));

      content.appendChild(host);
      host.appendChild(loader("Cargando..."));

      try {
        await cargarSesiones(selSesion);

        const pre = getQueryParam("id_sesion");
        if (pre) selSesion.value = pre;

        host.innerHTML = "";
      } catch (e) {
        host.innerHTML = "";
        host.appendChild(el("div", { class: "card" }, [
          el("p", { class: "p", style: "color: var(--danger);" }, e.message || "Error cargando sesiones")
        ]));
      }

      btnVer.addEventListener("click", async () => {
        const id_sesion = Number(selSesion.value);
        if (!id_sesion) {
          toast("Faltan datos", "Selecciona una sesión");
          return;
        }

        host.innerHTML = "";
        host.appendChild(loader("Cargando reporte..."));

        try {
          const rep = await reporteSesion(id_sesion);
          host.innerHTML = "";

          host.appendChild(el("div", { class: "card" }, [
            el("h3", { class: "h1" }, `Reporte sesión #${id_sesion}`),
            el("pre", { style: "white-space:pre-wrap; margin:0; color: var(--muted);" }, JSON.stringify(rep, null, 2)),
            el("hr", { class: "sep" }),
            el("p", { class: "p" }, "Para reporte por alumno, usa: #/docente/reportes/alumno?id_sesion=...&id_estudiante=...")
          ]));
        } catch (e) {
          host.innerHTML = "";
          host.appendChild(el("div", { class: "card" }, [
            el("p", { class: "p", style: "color: var(--danger);" }, e.message || "No se pudo cargar reporte")
          ]));
        }
      });
    },
    destroy() { rootRef = null; }
  };
}
