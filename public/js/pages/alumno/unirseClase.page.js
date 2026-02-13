import { renderShell } from "../shared/layout.js";
import { el, loader, toast } from "../shared/components.js";
import { unirsePorCodigo, enviarMetrica, marcarSalida } from "../../services/apiAlumno.js";

function getQueryParam(name) {
  const raw = location.hash.split("?")[1] || "";
  return new URLSearchParams(raw).get(name);
}

function randomPred() {
  const arr = ["ATENTO", "DISTRAIDO", "SOMNOLIENTO"];
  return arr[Math.floor(Math.random() * arr.length)];
}

export default function UnirseClasePage() {
  let rootRef = null;
  let stream = null;
  let timerId = null;
  let sesion = null;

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

  async function startLoop() {
    if (!sesion?.id_sesion) return;

    stopLoop();
    timerId = setInterval(async () => {
      const body = {
        id_sesion: sesion.id_sesion,
        timestamp: new Date().toISOString(),

        // Simulado (reemplazaremos por landmarks reales)
        ear_ojos: Number((0.2 + Math.random() * 0.15).toFixed(4)),
        mar_boca: Number((0.2 + Math.random() * 0.2).toFixed(4)),
        pitch_cabeza: Number(((-8) + Math.random() * 16).toFixed(3)),
        prediccion_ia: randomPred()
      };

      try {
        await enviarMetrica(body);
        const badge = rootRef.querySelector("#lastSend");
        if (badge) badge.textContent = `Enviado: ${body.prediccion_ia} @ ${new Date().toLocaleTimeString()}`;
      } catch (e) {
        const badge = rootRef.querySelector("#lastSend");
        if (badge) badge.textContent = `Error envío: ${e.message}`;
      }
    }, 2000);
  }

  return {
    title: "Unirse a clase",
    async render(root, ctx) {
      rootRef = root;
      const { content } = renderShell(root, { title: "Unirse a clase", path: ctx.path });

      const inCodigo = el("input", { placeholder: "Código de acceso", value: getQueryParam("codigo") || "" });
      const btnJoin = el("button", { class: "btn" }, "Unirse");
      const btnLeave = el("button", { class: "btn danger", disabled: true }, "Salir");
      const status = el("span", { class: "badge", id: "lastSend" }, "Sin enviar");

      const video = el("video", {
        style: "width:100%; max-width:560px; border-radius:12px; border:1px solid var(--border); background:#000;",
        autoplay: "true",
        playsinline: "true",
        muted: "true"
      });

      const host = el("div", { "data-host": "host" }, "");
      host.appendChild(loader("Ingresa el código para unirte."));

      content.appendChild(el("div", { class: "card" }, [
        el("div", { class: "row" }, [inCodigo, btnJoin, btnLeave, status]),
        el("p", { class: "p" }, "Modo base: cámara + envío de métricas simuladas cada 2s.")
      ]));
      content.appendChild(el("div", { class: "card" }, [video]));
      content.appendChild(host);

      btnJoin.addEventListener("click", async () => {
        const codigo = inCodigo.value.trim();
        if (!codigo) {
          toast("Faltan datos", "Ingresa el código");
          return;
        }

        btnJoin.disabled = true;
        host.innerHTML = "";
        host.appendChild(loader("Uniéndote..."));

        try {
          // 1) Unirse en backend (asistencia)
          sesion = await unirsePorCodigo(codigo);

          // 2) Iniciar cámara
          await startCamera(video);

          // 3) Iniciar loop de envío
          await startLoop();

          btnLeave.disabled = false;
          host.innerHTML = "";
          host.appendChild(el("div", { class: "card" }, [
            el("h3", { class: "h1" }, "Conectado"),
            el("p", { class: "p" }, `Sesión: ${sesion.id_sesion} | Código: ${sesion.codigo_acceso || codigo}`)
          ]));

          toast("OK", "Te uniste a la clase");
        } catch (e) {
          sesion = null;
          stopLoop();
          stopCamera();

          host.innerHTML = "";
          host.appendChild(el("div", { class: "card" }, [
            el("p", { class: "p", style: "color: var(--danger);" }, e.message || "No se pudo unir")
          ]));
        } finally {
          btnJoin.disabled = false;
        }
      });

      btnLeave.addEventListener("click", async () => {
        btnLeave.disabled = true;
        try {
          stopLoop();
          stopCamera();
          if (sesion?.id_sesion) await marcarSalida(sesion.id_sesion);
          toast("OK", "Saliste de la clase");
        } catch (e) {
          toast("Error", e.message || "No se pudo marcar salida");
        } finally {
          sesion = null;
          status.textContent = "Sin enviar";
        }
      });
    },
    destroy() {
      stopLoop();
      stopCamera();
      rootRef = null;
    }
  };
}
