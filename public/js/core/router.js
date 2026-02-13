const routes = new Map();

/**
 * Registra una ruta exacta.
 * @param {string} path Ej: "/"
 * @param {() => Promise<any>|any} loader Retorna un PageModule (objeto con render/destroy)
 */
export function registerRoute(path, loader) {
  routes.set(path, loader);
}

export function getCurrentPath() {
  const raw = (location.hash || "#/").replace("#", "");
  return raw.startsWith("/") ? raw : `/${raw}`;
}

export function navigate(path) {
  const p = path.startsWith("/") ? path : `/${path}`;
  location.hash = `#${p}`;
}

async function resolveRoute(path) {
  const loader = routes.get(path) || routes.get("/404");
  const mod = await loader();
  return mod;
}

export async function startRouter(onRoute) {
  async function handle() {
    const path = getCurrentPath();
    const page = await resolveRoute(path);
    await onRoute(page, { path });
  }

  window.addEventListener("hashchange", handle);
  await handle();
}

/**
 * Marca activo en sidebar/topbar.
 */
export function setActiveLinks(root, path) {
  root.querySelectorAll("[data-link]").forEach(a => {
    const href = a.getAttribute("href") || "";
    const normalized = href.replace("#", "");
    a.classList.toggle("active", normalized === path);
  });
}
