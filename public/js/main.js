import { registerRoute, startRouter, navigate } from "./core/router.js";
import { requireAuth, requireRole } from "./core/guards.js";

let current = null;

async function renderPage(page, ctx) {
  if (current && current.destroy) current.destroy();
  current = page;
  page.render(document.getElementById("app"), ctx);
}

function ForbiddenPage() {
  return {
    title: "403",
    render(root) {
      root.innerHTML = `
        <div class="card">
          <h2 class="h1">403 - No autorizado</h2>
          <p class="p">No tienes permisos para acceder a esta ruta.</p>
          <hr class="sep"/>
          <button class="btn" id="goLogin">Ir a Login</button>
        </div>
      `;
      root.querySelector("#goLogin").addEventListener("click", () => navigate("/login"));
    },
    destroy() {}
  };
}

function NotFoundPage() {
  return {
    title: "404",
    render(root) {
      root.innerHTML = `
        <div class="card">
          <h2 class="h1">404 - Ruta no encontrada</h2>
          <p class="p">La ruta no existe.</p>
          <hr class="sep"/>
          <button class="btn" id="goHome">Ir al login</button>
        </div>
      `;
      root.querySelector("#goHome").addEventListener("click", () => navigate("/login"));
    },
    destroy() {}
  };
}

// Públicas
registerRoute("/", async () => ({ title: "root", render: () => navigate("/login"), destroy() {} }));
registerRoute("/login", async () => (await import("./pages/auth/login.page.js")).default());
registerRoute("/403", async () => ForbiddenPage());
registerRoute("/404", async () => NotFoundPage());

// Privadas base por rol
registerRoute("/admin", async () => (await import("./pages/admin/dashboard.page.js")).default());
registerRoute("/docente", async () => (await import("./pages/docente/dashboard.page.js")).default());
registerRoute("/alumno", async () => (await import("./pages/alumno/dashboard.page.js")).default());

// Admin CRUD (Fase 2)
registerRoute("/admin/materias", async () => (await import("./pages/admin/materias.page.js")).default());
registerRoute("/admin/usuarios", async () => (await import("./pages/admin/usuarios.page.js")).default());
// (en el siguiente paso añadimos: /admin/docente-materia y /admin/inscripciones)

// Docente (Fase 3)
registerRoute("/docente", async () => (await import("./pages/docente/dashboard.page.js")).default());
registerRoute("/docente/iniciar-clase", async () => (await import("./pages/docente/iniciarClase.page.js")).default());
registerRoute("/docente/reportes", async () => (await import("./pages/docente/reportes.page.js")).default());
registerRoute("/docente/reportes/alumno", async () => (await import("./pages/docente/reporteAlumno.page.js")).default());

// Alumno (Fase 4)
registerRoute("/alumno", async () => (await import("./pages/alumno/dashboard.page.js")).default());
registerRoute("/alumno/bandeja", async () => (await import("./pages/alumno/bandejaClases.page.js")).default());
registerRoute("/alumno/unirse", async () => (await import("./pages/alumno/unirseClase.page.js")).default());
registerRoute("/alumno/historial", async () => (await import("./pages/alumno/historial.page.js")).default());

// Admin IA (Fase 5)
registerRoute("/admin/modelos-ia", async () => (await import("./pages/admin/modelosIA.page.js")).default());
registerRoute("/admin/probar-modelo", async () => (await import("./pages/admin/probarModelo.page.js")).default());

startRouter(async (page, ctx) => {
  const path = ctx.path;

  if (path === "/" || path === "/login" || path === "/403" || path === "/404") {
    return renderPage(page, ctx);
  }

  if (path.startsWith("/admin")) {
    if (!requireRole("ADMIN")) return;
  } else if (path.startsWith("/docente")) {
    if (!requireRole("DOCENTE")) return;
  } else if (path.startsWith("/alumno")) {
    if (!requireRole("ESTUDIANTE")) return;
  } else {
    if (!requireAuth()) return;
  }

  return renderPage(page, ctx);
});
