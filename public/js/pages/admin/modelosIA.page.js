import { renderShell } from "../shared/layout.js";
import { el, loader, toast } from "../shared/components.js";
import { listarModelosIA, entrenarModeloIA, activarModeloIA } from "../../services/apiAdmin.js";

export default function ModelosIAPage() {
  let rootRef = null;

  async function refresh() {
    const host = rootRef.querySelector("[data-host='list']");
    host.innerHTML = "";
    host.appendChild(loader("Cargando modelos IA..."));

    try {
      const items = await listarModelosIA();
      host.innerHTML = "";

      const card = el("div", { class: "card" }, [
        el("h3", { class: "h1" }, "Modelos IA"),
        el("p", { class: "p" }, "Aquí puedes ver versiones y activar un modelo.")
      ]);

      if (!items || items.length === 0) {
        card.appendChild(el("p", { class: "p" }, "No hay modelos registrados."));
        host.appendChild(card);
        return;
      }

      const table = el("table", { style: "width:100%; border-collapse:collapse; margin-top:10px;" });
      table.appendChild(el("thead", {}, el("tr", {}, [
        th("ID"), th("Base"), th("Version tag"), th("Archivo"), th("Activo"), th("Acciones")
      ])));

      const tbody = el("tbody");

      items.forEach(m => {
        const btnAct = el("button", { class: "btn", disabled: !!m.activo }, m.activo ? "Activo" : "Activar");
        btnAct.addEventListener("click", async () => {
          try {
            await activarModeloIA(m.id_modelo);
            toast("OK", "Modelo activado");
            await refresh();
          } catch (e) {
            toast("Error", e.message || "No se pudo activar");
          }
        });

        tbody.appendChild(el("tr", {}, [
          td(m.id_modelo),
          td(m.nombre_base || ""),
          td(m.version_tag || ""),
          td(m.nombre_archivo || ""),
          td(m.activo ? "Sí" : "No"),
          el("td", { style: cellStyle() }, el("div", { class: "row" }, [btnAct]))
        ]));
      });

      table.appendChild(tbody);
      card.appendChild(table);
      host.appendChild(card);
    } catch (e) {
      host.innerHTML = "";
      host.appendChild(el("div", { class: "card" }, [
        el("p", { class: "p", style: "color: var(--danger);" }, e.message || "Error")
      ]));
    }
  }

  function cellStyle() {
    return "padding:10px; border-bottom:1px solid var(--border);";
  }
  function th(text) {
    return el("th", { style: "text-align:left; padding:10px; border-bottom:1px solid var(--border);" }, text);
  }
  function td(text) {
    return el("td", { style: cellStyle() }, String(text ?? ""));
  }

  return {
    title: "Modelos IA",
    async render(root, ctx) {
      rootRef = root;
      const { content } = renderShell(root, { title: "Modelos IA", path: ctx.path });

      const inBase = el("input", { placeholder: "nombre_base (ej: rf_attn)", value: "rf_attn" });
      const inDesc = el("input", { placeholder: "Descripción (opcional)", value: "" });
      const btnTrain = el("button", { class: "btn" }, "Entrenar");

      btnTrain.addEventListener("click", async () => {
        const nombre_base = inBase.value.trim();
        const descripcion = inDesc.value.trim();
        if (!nombre_base) {
          toast("Faltan datos", "Ingresa nombre_base");
          return;
        }

        btnTrain.disabled = true;
        try {
          await entrenarModeloIA({ nombre_base, descripcion });
          toast("OK", "Entrenamiento iniciado/ejecutado");
          await refresh();
        } catch (e) {
          toast("Error", e.message || "No se pudo entrenar");
        } finally {
          btnTrain.disabled = false;
        }
      });

      content.appendChild(el("div", { class: "card" }, [
        el("h3", { class: "h1" }, "Entrenar nuevo modelo"),
        el("div", { class: "row" }, [inBase, inDesc, btnTrain])
      ]));

      content.appendChild(el("div", { "data-host": "list" }, ""));
      await refresh();
    },
    destroy() { rootRef = null; }
  };
}
