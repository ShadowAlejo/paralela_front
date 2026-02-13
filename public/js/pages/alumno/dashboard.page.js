import { renderShell } from "../shared/layout.js";
import { el } from "../shared/components.js";
import { navigate } from "../../core/router.js";

export default function AlumnoDashboardPage() {
  return {
    title: "Alumno",
    render(root, ctx) {
      const { content } = renderShell(root, { title: "Dashboard Alumno", path: ctx.path });

      content.appendChild(el("div", { class: "card" }, [
        el("p", { class: "p" }, "Desde aquí puedes revisar tu bandeja de clases o unirte con un código."),
        el("hr", { class: "sep" }),
        el("div", { class: "row" }, [
          el("button", { class: "btn", onclick: () => navigate("/alumno/bandeja") }, "Ir a bandeja"),
          el("button", { class: "btn secondary", onclick: () => navigate("/alumno/unirse") }, "Unirse a clase")
        ])
      ]));
    },
    destroy() {}
  };
}
