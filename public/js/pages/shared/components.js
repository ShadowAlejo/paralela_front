let toastHost = null;

export function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);

  for (const [k, v] of Object.entries(attrs)) {
    if (k === "class") node.className = v;
    else if (k === "html") node.innerHTML = v;
    else if (k.startsWith("on") && typeof v === "function") node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, String(v));
  }

  const arr = Array.isArray(children) ? children : [children];
  for (const c of arr) {
    if (c == null) continue;
    node.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  }

  return node;
}

export function ensureToastHost() {
  if (toastHost) return toastHost;
  toastHost = document.createElement("div");
  toastHost.className = "toast-host";
  document.body.appendChild(toastHost);
  return toastHost;
}

export function toast(title, message, { timeoutMs = 2800 } = {}) {
  const host = ensureToastHost();

  const node = el("div", { class: "toast" }, [
    el("div", { class: "t" }, title),
    el("div", { class: "m" }, message || "")
  ]);

  host.appendChild(node);

  window.setTimeout(() => {
    node.remove();
  }, timeoutMs);
}

export function loader(text = "Cargando...") {
  return el("div", { class: "card" }, [
    el("div", { class: "h1" }, text),
    el("p", { class: "p" }, "Por favor espera.")
  ]);
}
