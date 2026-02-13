import { renderShell } from "../shared/layout.js";
import { el, toast, loader } from "../shared/components.js";
import { listUsuarios, createUsuario, setUsuarioActivo } from "../../services/apiAdmin.js";

export default function UsuariosPage() {
  let rootRef = null;

  async function refresh({ rol, q } = {}) {
    const host = rootRef.querySelector("[data-host='list']");
    host.innerHTML = "";
    host.appendChild(loader("Cargando usuarios..."));

    try {
      const items = await listUsuarios({ rol, q });
      host.innerHTML = "";

      if (!items || items.length === 0) {
        host.appendChild(el("div", { class: "card" }, [
          el("p", { class: "p" }, "No hay usuarios.")
        ]));
        return;
      }

      const table = el("table", { class: "card", style: "width:100%; border-collapse:collapse;" }, []);
      const thead = el("thead", {}, el("tr", {}, [
        th("ID"), th("Nombre"), th("Email"), th("Rol"), th("Activo"), th("Acciones")
      ]));
      const tbody = el("tbody");

      items.forEach(u => {
        const btnToggle = el("button", { class: u.activo ? "btn danger" : "btn" }, u.activo ? "Desactivar" : "Activar");
        btnToggle.addEventListener("click", async () => {
          try {
            await setUsuarioActivo(u.id_usuario, !u.activo);
            toast("OK", "Estado actualizado");
            await refresh({ rol, q });
          } catch (e) {
            toast("Error", e.message || "No se pudo actualizar");
          }
        });

        const tr = el("tr", {}, [
          td(u.id_usuario),
          td(u.nombre_completo),
          td(u.email),
          td(u.rol),
          td(u.activo ? "Sí" : "No"),
          el("td", { style: "padding:10px; border-bottom:1px solid var(--border);" }, el("div", { class: "row" }, [btnToggle]))
        ]);
        tbody.appendChild(tr);
      });

      table.appendChild(thead);
      table.appendChild(tbody);
      host.appendChild(table);
    } catch (e) {
      host.innerHTML = "";
      host.appendChild(el("div", { class: "card" }, [
        el("p", { class: "p", style: "color: var(--danger);" }, e.message || "Error cargando usuarios")
      ]));
    }
  }

  function th(text) { return el("th", { style: "text-align:left; padding:10px; border-bottom:1px solid var(--border);" }, text); }
  function td(text) { return el("td", { style: "padding:10px; border-bottom:1px solid var(--border);" }, String(text ?? "")); }

  return {
    title: "Usuarios",
    async render(root, ctx) {
      rootRef = root;
      const { content } = renderShell(root, { title: "Usuarios", path: ctx.path });

      const inNombre = el("input", { placeholder: "Nombre completo" });
      const inEmail = el("input", { placeholder: "Email" });
      const inPass = el("input", { placeholder: "Password (temporal)", type: "password" });

      const selRol = el("select", {}, [
        el("option", { value: "DOCENTE" }, "DOCENTE"),
        el("option", { value: "ESTUDIANTE" }, "ESTUDIANTE")
      ]);

      const btnCrear = el("button", { class: "btn" }, "Crear");

      const filterRol = el("select", {}, [
        el("option", { value: "" }, "Todos"),
        el("option", { value: "ADMIN" }, "ADMIN"),
        el("option", { value: "DOCENTE" }, "DOCENTE"),
        el("option", { value: "ESTUDIANTE" }, "ESTUDIANTE")
      ]);

      const filterQ = el("input", { placeholder: "Buscar (nombre/email)" });
      const btnBuscar = el("button", { class: "btn secondary" }, "Buscar");

      btnCrear.addEventListener("click", async () => {
        const nombre_completo = inNombre.value.trim();
        const email = inEmail.value.trim();
        const password = inPass.value;
        const rol = selRol.value;

        if (!nombre_completo || !email || !password) {
          toast("Faltan datos", "Nombre, email y password son obligatorios");
          return;
        }

        btnCrear.disabled = true;
        try {
          await createUsuario({ nombre_completo, email, password, rol });
          inNombre.value = ""; inEmail.value = ""; inPass.value = "";
          toast("OK", "Usuario creado");
          await refresh({ rol: filterRol.value, q: filterQ.value.trim() });
        } catch (e) {
          toast("Error", e.message || "No se pudo crear usuario");
        } finally {
          btnCrear.disabled = false;
        }
      });

      btnBuscar.addEventListener("click", async () => {
        await refresh({ rol: filterRol.value, q: filterQ.value.trim() });
      });

      content.appendChild(el("div", { class: "card" }, [
        el("h3", { class: "h1" }, "Crear usuario"),
        el("div", { class: "row" }, [inNombre, inEmail, inPass, selRol, btnCrear]),
        el("hr", { class: "sep" }),
        el("h3", { class: "h1" }, "Filtros"),
        el("div", { class: "row" }, [filterRol, filterQ, btnBuscar])
      ]));

      content.appendChild(el("div", { "data-host": "list" }, ""));
      await refresh({ rol: "", q: "" });
    },
    destroy() { rootRef = null; }
  };
}
