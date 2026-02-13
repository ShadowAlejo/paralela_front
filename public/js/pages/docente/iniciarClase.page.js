import { renderShell } from "../shared/layout.js";
import { el, toast, loader } from "../shared/components.js";
import { listMisMaterias, crearSesion, finalizarSesion, listarSesionesDocente } from "../../services/apiDocente.js";

export default function IniciarClasePage() {
  let rootRef = null;
  let sesionActiva = null;

  async function cargarMaterias(select) {
    select.innerHTML = "";
    select.appendChild(el("option", { value: "" }, "Seleccione materia..."));

    const materias = await listMisMaterias();
    (materias || []).forEach(m => {
      select.appendChild(el("option", { value: m.id_materia }, `${m.codigo || ""} ${m.nombre || ""}`.trim()));
    });
  }

  async function buscarSesionActiva() {
    const sesiones = await listarSesionesDocente();
    // Si permites una sola activa por docente, aquí podrías filtrar:
    return (sesiones || []).find(s => s.estado === "ACTIVA") || null;
  }

  function renderEstado(host) {
    host.innerHTML = "";
    if (!sesionActiva) {
      host.appendChild(el("div", { class: "card" }, [
        el("p", { class: "p" }, "No hay sesión activa.")
      ]));
      return;
    }

    host.appendChild(el("div", { class: "card" }, [
      el("h3", { class: "h1" }, "Sesión activa"),
      el("p", { class: "p" }, `ID sesión: ${sesionActiva.id_sesion}`),
      el("p", { class: "p" }, `Código de acceso: ${sesionActiva.codigo_acceso}`),
      el("p", { class: "p" }, `Materia: ${sesionActiva.materia_nombre || sesionActiva.id_materia}`),
      el("hr", { class: "sep" }),
      el("div", { class: "row" }, [
        el("button", {
          class: "btn danger",
          onclick: async () => {
            try {
              await finalizarSesion(sesionActiva.id_sesion);
              toast("OK", "Sesión finalizada");
              sesionActiva = null;
              renderEstado(host);
            } catch (e) {
              toast("Error", e.message || "No se pudo finalizar");
            }
          }
        }, "Finalizar clase")
      ])
    ]));
  }

  return {
    title: "Iniciar clase",
    async render(root, ctx) {
      rootRef = root;
      const { content } = renderShell(root, { title: "Iniciar clase", path: ctx.path });

      const selMateria = el("select", {});
      const btnCrear = el("button", { class: "btn" }, "Crear sesión");
      const hostEstado = el("div", { "data-host": "estado" }, "");

      content.appendChild(el("div", { class: "card" }, [
        el("p", { class: "p" }, "Crea una sesión para generar un código y compartirlo con los estudiantes."),
        el("hr", { class: "sep" }),
        el("div", { class: "row" }, [selMateria, btnCrear]),
      ]));

      content.appendChild(hostEstado);
      hostEstado.appendChild(loader("Preparando..."));

      try {
        await cargarMaterias(selMateria);
        sesionActiva = await buscarSesionActiva();
        renderEstado(hostEstado);
      } catch (e) {
        hostEstado.innerHTML = "";
        hostEstado.appendChild(el("div", { class: "card" }, [
          el("p", { class: "p", style: "color: var(--danger);" }, e.message || "Error cargando datos")
        ]));
      }

      btnCrear.addEventListener("click", async () => {
        const id_materia = Number(selMateria.value);
        if (!id_materia) {
          toast("Faltan datos", "Selecciona una materia");
          return;
        }

        btnCrear.disabled = true;
        try {
          const data = await crearSesion({ id_materia });
          sesionActiva = data;
          toast("OK", `Código: ${data.codigo_acceso}`);
          renderEstado(hostEstado);
        } catch (e) {
          toast("Error", e.message || "No se pudo crear sesión");
        } finally {
          btnCrear.disabled = false;
        }
      });
    },
    destroy() { rootRef = null; }
  };
}
