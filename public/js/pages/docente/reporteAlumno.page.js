import { renderShell } from "../shared/layout.js";
import { el, loader, toast } from "../shared/components.js";
import { reporteAlumnoEnSesion } from "../../services/apiReportes.js";

function getQueryParam(name) {
  const raw = location.hash.split("?")[1] || "";
  return new URLSearchParams(raw).get(name);
}

export default function ReporteAlumnoPage() {
  let rootRef = null;

  return {
    title: "Reporte Alumno",
    async render(root, ctx) {
      rootRef = root;
      const { content } = renderShell(root, { title: "Reporte por alumno", path: ctx.path });

      const inSesion = el("input", { placeholder: "id_sesion", value: getQueryParam("id_sesion") || "" });
      const inAlumno = el("input", { placeholder: "id_estudiante", value: getQueryParam("id_estudiante") || "" });
      const btn = el("button", { class: "btn" }, "Ver");
      const host = el("div", { "data-host": "rep" }, "");

      content.appendChild(el("div", { class: "card" }, [
        el("div", { class: "row" }, [inSesion, inAlumno, btn]),
        el("p", { class: "p" }, "Fase 3 base: muestra JSON; luego hacemos gráficos/tablas.")
      ]));

      content.appendChild(host);

      btn.addEventListener("click", async () => {
        const id_sesion = Number(inSesion.value);
        const id_estudiante = Number(inAlumno.value);
        if (!id_sesion || !id_estudiante) {
          toast("Faltan datos", "Ingresa id_sesion e id_estudiante");
          return;
        }

        host.innerHTML = "";
        host.appendChild(loader("Cargando reporte..."));

        try {
          const rep = await reporteAlumnoEnSesion(id_sesion, id_estudiante);
          host.innerHTML = "";
          host.appendChild(el("div", { class: "card" }, [
            el("h3", { class: "h1" }, `Alumno ${id_estudiante} | Sesión ${id_sesion}`),
            el("pre", { style: "white-space:pre-wrap; margin:0; color: var(--muted);" }, JSON.stringify(rep, null, 2))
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
