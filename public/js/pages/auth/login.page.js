import { CONFIG } from "../../config.js";
import { el, toast } from "../shared/components.js";
import { renderShell } from "../shared/layout.js";
import { login as doLogin } from "../../core/auth.js";
import { navigate } from "../../core/router.js";

export default function LoginPage() {
  let onSubmit = null;

  return {
    title: "Login",
    render(root, ctx) {
      const { content } = renderShell(root, { title: "Iniciar sesión", path: ctx.path });

      const email = el("input", { placeholder: "Email", value: "" });
      const pass = el("input", { placeholder: "Contraseña", type: "password", value: "" });
      const btn = el("button", { class: "btn" }, "Entrar");
      const err = el("p", { class: "p", style: "color: var(--danger);" }, "");

      onSubmit = async () => {
        err.textContent = "";
        btn.disabled = true;
        try {
          const user = await doLogin(email.value.trim(), pass.value);
          const home = CONFIG.roleHome[user?.rol] || "/";

          toast("Bienvenido", user?.nombre_completo || user?.email || "OK");
          navigate(home);
        } catch (e) {
          err.textContent = e.message || "Error al iniciar sesión";
        } finally {
          btn.disabled = false;
        }
      };

      btn.addEventListener("click", onSubmit);

      const card = el("div", { class: "card" }, [
        el("p", { class: "p" }, "Ingresa con tus credenciales."),
        el("hr", { class: "sep" }),
        el("div", { class: "row" }, [email, pass, btn]),
        err
      ]);

      content.appendChild(card);
    },
    destroy() {
      // aquí podrías limpiar listeners si guardas refs más complejas
      onSubmit = null;
    }
  };
}
