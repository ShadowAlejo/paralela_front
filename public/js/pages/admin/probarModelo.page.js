import { renderShell } from "../shared/layout.js";
import { el, toast } from "../shared/components.js";
import { predecirIA } from "../../services/apiAdmin.js";

function randomFeatures() {
  return {
    ear_ojos: Number((0.18 + Math.random() * 0.2).toFixed(4)),
    mar_boca: Number((0.18 + Math.random() * 0.25).toFixed(4)),
    pitch_cabeza: Number(((-10) + Math.random() * 20).toFixed(3))
  };
}

export default function ProbarModeloPage() {
  let rootRef = null;
  let stream = null;
  let timerId = null;

  async function startCamera(videoEl) {
    stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
    videoEl.srcObject = stream;
    await videoEl.play();
  }

  function stopCamera() {
    if (stream) {
      stream.getTracks().forEach(t => t.stop());
      stream = null;
    }
  }

  function stopLoop() {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
    }
  }

  return {
    title: "Probar modelo",
    async render(root, ctx) {
      rootRef = root;
      const { content } = renderShell(root, { title: "Probar modelo IA", path: ctx.path });

      const video = el("video", {
        style: "width:100%; max-width:560px; border-radius:12px; border:1px solid var(--border); background:#000;",
        autoplay: "true",
        playsinline: "true",
        muted: "true"
      });

      const lbl = el("div", { class: "badge", id: "pred" }, "Predicción: -");
      const btnStart = el("button", { class: "btn" }, "Iniciar prueba");
      const btnStop = el("button", { class: "btn danger", disabled: true }, "Detener");
      const pre = el("pre", { class: "card", style: "white-space:pre-wrap; margin:0; color: var(--muted);" }, "");

      content.appendChild(el("div", { class: "card" }, [
        el("p", { class: "p" }, "Modo base: se abre cámara y se envían features simuladas al endpoint de predicción."),
        el("div", { class: "row" }, [btnStart, btnStop, lbl])
      ]));

      content.appendChild(el("div", { class: "card" }, [video]));
      content.appendChild(pre);

      btnStart.addEventListener("click", async () => {
        btnStart.disabled = true;
        try {
          await startCamera(video);
          btnStop.disabled = false;

          stopLoop();
          timerId = setInterval(async () => {
            const feats = randomFeatures();
            try {
              const resp = await predecirIA(feats);
              const pred = resp?.prediccion_ia || resp?.pred || resp?.label || "-";
              lbl.textContent = `Predicción: ${pred}`;
              pre.textContent = JSON.stringify({ input: feats, output: resp }, null, 2);
            } catch (e) {
              lbl.textContent = `Predicción: ERROR`;
              pre.textContent = e.message || "Error";
            }
          }, 1500);

          toast("OK", "Prueba iniciada");
        } catch (e) {
          stopCamera();
          btnStart.disabled = false;
          toast("Error", e.message || "No se pudo iniciar cámara");
        }
      });

      btnStop.addEventListener("click", async () => {
        btnStop.disabled = true;
        stopLoop();
        stopCamera();
        lbl.textContent = "Predicción: -";
        toast("OK", "Prueba detenida");
        btnStart.disabled = false;
      });
    },
    destroy() {
      stopLoop();
      stopCamera();
      rootRef = null;
    }
  };
}
