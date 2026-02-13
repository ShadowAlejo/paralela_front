import { el } from "./components.js";
import { setActiveLinks, navigate } from "../../core/router.js";
import { store } from "../../core/store.js";
import { logout } from "../../core/auth.js";

export function renderShell(root, { title = "Panel", path = "/" } = {}) {
  root.innerHTML = "";

  const user = store.user;

  const topbar = el("div", { class: "topbar" }, [
    el("div", { class: "brand" }, [
      el("span", { class: "dot" }),
      el("span", {}, "Classroom Vitality Monitor")
    ]),
    el("div", { class: "row" }, [
      el("span", { class: "badge" }, user?.rol ? `${user.rol}` : "PUBLIC"),
      el("span", { class: "badge" }, path),
      user?.rol
        ? el("button", {
            class: "btn danger",
            onclick: async () => { await logout(); navigate("/login"); }
          }, "Salir")
        : el("button", { class: "btn", onclick: () => navigate("/login") }, "Login")
    ])
  ]);

  const links = [];

  // Links comunes
  links.push(el("a", { href: "#/login", "data-link": "1" }, "Login"));

  if (user?.rol === "ADMIN") {
    links.push(el("a", { href: "#/admin", "data-link": "1" }, "Dashboard"));
    links.push(el("a", { href: "#/admin/materias", "data-link": "1" }, "Materias"));
    links.push(el("a", { href: "#/admin/usuarios", "data-link": "1" }, "Usuarios"));
    links.push(el("a", { href: "#/admin/modelos-ia", "data-link": "1" }, "Modelos IA"));
    links.push(el("a", { href: "#/admin/probar-modelo", "data-link": "1" }, "Probar modelo"));
  } else if (user?.rol === "DOCENTE") {
    links.push(el("a", { href: "#/docente", "data-link": "1" }, "Dashboard"));
    links.push(el("a", { href: "#/docente/iniciar-clase", "data-link": "1" }, "Iniciar clase"));
    links.push(el("a", { href: "#/docente/reportes", "data-link": "1" }, "Reportes"));
  } else if (user?.rol === "ESTUDIANTE") {
    links.push(el("a", { href: "#/alumno", "data-link": "1" }, "Dashboard"));
    links.push(el("a", { href: "#/alumno/bandeja", "data-link": "1" }, "Bandeja"));
    links.push(el("a", { href: "#/alumno/unirse", "data-link": "1" }, "Unirse a clase"));
    links.push(el("a", { href: "#/alumno/historial", "data-link": "1" }, "Historial"));
  }

  const sidebar = el("nav", { class: "sidebar" }, links);

  const content = el("main", { class: "content" });
  const shell = el("div", { class: "shell" }, [sidebar, content]);

  root.appendChild(topbar);
  root.appendChild(shell);

  setActiveLinks(root, path);

  const header = el("div", { class: "card" }, [
    el("h1", { class: "h1" }, title),
    el("p", { class: "p" }, "Panel de gestión.")
  ]);

  content.appendChild(header);
  return { content };
}
