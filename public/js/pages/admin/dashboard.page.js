import { renderShell } from "../shared/layout.js";
import { el } from "../shared/components.js";
import { getCurrentUser, logout } from "../../core/auth.js";
import { navigate } from "../../core/router.js";

export default function AdminDashboardPage() {
  return {
    title: "Admin",
    render(root, ctx) {
      const { content } = renderShell(root, { title: "Dashboard Admin", path: ctx.path });
      const user = getCurrentUser();

      const card = el("div", { class: "card" }, [
        el("p", { class: "p" }, `Rol: ${user?.rol || "?"}`),
        el("p", { class: "p" }, `Usuario: ${user?.nombre_completo || user?.email || "?"}`),
        el("hr", { class: "sep" }),
        el("div", { class: "row" }, [
          el("button", { class: "btn danger", onclick: async () => { await logout(); navigate("/login"); } }, "Cerrar sesión")
        ])
      ]);

      content.appendChild(card);
    },
    destroy() {}
  };
}
