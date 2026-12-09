
(() => {
  const $ = (tag, props = {}, parent) => {
    const el = document.createElement(tag);
    Object.assign(el, props);
    if (parent) parent.appendChild(el);
    return el;
  };

  const style = document.createElement("style");
  style.textContent = `
    #botcmd-overlay{position:fixed;inset:0;background:#000b;z-index:10000;display:flex;align-items:center;justify-content:center;padding:16px}
    #botcmd-modal{width:100%;max-width:440px;max-height:88dvh;overflow:auto;background:#111b21;color:#e9edef;border:1px solid #2a3942;border-radius:18px;padding:20px;box-shadow:0 12px 40px #0009;font-family:system-ui,sans-serif}
    #botcmd-modal h2{font-size:21px;margin:0 0 8px}
    #botcmd-modal p{color:#aebac1;font-size:14px;line-height:1.5}
    #botcmd-modal button,#botcmd-modal select,#botcmd-modal input{font:inherit}
    .bc-btn{border:0;border-radius:10px;padding:12px 15px;background:#00a884;color:#062e25;font-weight:700;cursor:pointer}
    .bc-btn:disabled{opacity:.4;cursor:not-allowed}
    .bc-secondary{background:#2a3942;color:#e9edef}
    .bc-field{width:100%;box-sizing:border-box;background:#202c33;color:#e9edef;border:1px solid #40515b;border-radius:10px;padding:13px;margin-top:7px}
    .bc-option{display:flex;align-items:center;gap:10px;padding:11px 0;color:#e9edef;font-size:14px}
    .bc-option input{accent-color:#00a884;width:18px;height:18px}
    .bc-card{background:#202c33;border-radius:12px;padding:13px;margin:13px 0}
    .bc-command{display:block;width:100%;text-align:left;margin:8px 0;background:#202c33;color:#e9edef;border:1px solid #34434b;border-radius:12px;padding:14px;cursor:pointer}
    .bc-warning{background:#392b1d;color:#ffd18a!important;border-radius:10px;padding:12px}
    .bc-muted{color:#8696a0;font-size:12px}
  `;
  document.head.appendChild(style);

  function request(url, options) {
    return fetch(url, options).then(async r => {
      const data = await r.json().catch(() => ({}));
      if (!r.ok || (data.ok === false && !("removed" in data && "failed" in data))) throw new Error(data.error || "Error del servidor");
      return data;
    });
  }

  function openBotCommands() {
    if (document.getElementById("botcmd-overlay")) return;

    const overlay = $("div", { id: "botcmd-overlay" }, document.body);
    const modal = $("div", { id: "botcmd-modal" }, overlay);

    overlay.addEventListener("click", e => {
      if (e.target === overlay) overlay.remove();
    });

    const header = $("div", {
      style: "display:flex;justify-content:space-between;align-items:center"
    }, modal);
    $("h2", { textContent: "Comandos del bot" }, header);
    $("button", {
      className: "bc-btn bc-secondary",
      textContent: "✕",
      onclick: () => overlay.remove()
    }, header);

    const commandArea = $("div", {}, modal);
    $("p", { textContent: "Comandos cargados" }, commandArea);
    const commandList = $("div", {}, commandArea);
    $("p", {
      className: "bc-muted",
      textContent: "Seleccioná un comando para continuar."
    }, commandArea);

    request("/api/bot/commands")
      .then(data => {
        commandList.replaceChildren();
        if (!Array.isArray(data.commands) || !data.commands.length) {
          commandList.textContent = "No hay comandos cargados.";
          return;
        }

        data.commands.forEach(command => {
          const btn = $("button", {
            className: "bc-command",
            textContent: "⚡  ." + command
          }, commandList);

          if (String(command).toLowerCase() === "k7") {
            btn.addEventListener("click", () => showK7(modal));
          } else {
            btn.addEventListener("click", () => {
              alert("Este comando todavía no tiene una ventana de ejecución.");
            });
          }
        });
      })
      .catch(e => commandList.textContent = e.message);
  }

  async function showK7(modal) {
    modal.replaceChildren();

    const header = $("div", {
      style: "display:flex;justify-content:space-between;align-items:center"
    }, modal);
    $("h2", { textContent: "K7 · Gestión de grupo" }, header);
    $("button", {
      className: "bc-btn bc-secondary",
      textContent: "✕",
      onclick: () => document.getElementById("botcmd-overlay")?.remove()
    }, header);

    $("p", {
      textContent: "Seleccioná el grupo donde querés ejecutar K7."
    }, modal);

    const select = $("select", { className: "bc-field", disabled: true }, modal);
    $("option", { textContent: "Cargando grupos...", value: "" }, select);

    const options = $("div", {}, modal);
    const adminLabel = $("label", { className: "bc-option" }, options);
    const adminCheck = $("input", { type: "checkbox" }, adminLabel);
    $("span", { textContent: "Incluir administradores" }, adminLabel);

    const ownerLabel = $("label", { className: "bc-option" }, options);
    const ownerCheck = $("input", { type: "checkbox" }, ownerLabel);
    $("span", { textContent: "Incluir creador del grupo" }, ownerLabel);

    const preview = $("div", {
      className: "bc-card",
      textContent: "Seleccioná un grupo para consultar la vista previa."
    }, modal);

    const warning = $("p", {
      className: "bc-warning",
      textContent: "⚠️ K7 expulsará a los participantes seleccionados. Esta acción puede ser irreversible."
    }, modal);

    const confirmLabel = $("p", {
      textContent: 'Para ejecutar, escribí exactamente "confirmar".'
    }, modal);
    const input = $("input", {
      className: "bc-field",
      placeholder: "Escribí confirmar",
      disabled: true
    }, modal);

    const execute = $("button", {
      className: "bc-btn",
      textContent: "Ejecutar K7",
      disabled: true,
      style: "width:100%;margin-top:12px"
    }, modal);

    let previewReady = false;
    let busy = false;

    function updateButton() {
      execute.disabled = busy || !previewReady || input.value !== "confirmar";
    }

    async function updatePreview() {
      previewReady = false;
      input.value = "";
      input.disabled = true;
      updateButton();

      if (!select.value) {
        preview.textContent = "Seleccioná un grupo.";
        return;
      }

      preview.textContent = "Consultando participantes...";
      try {
        const data = await request("/api/bot/k7/preview", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            groupId: select.value,
            includeAdmins: adminCheck.checked,
            includeOwner: ownerCheck.checked
          })
        });

        preview.replaceChildren();
        $("strong", { textContent: data.groupName || "Grupo" }, preview);
        [
          ["Total a expulsar", data.total],
          ["Participantes normales", data.normalCount],
          ["Administradores", data.adminCount],
          ["Creador", data.ownerCount]
        ].forEach(([label, value]) => {
          $("div", { textContent: label + ": " + (value ?? 0) }, preview);
        });

        previewReady = true;
        input.disabled = false;
      } catch (e) {
        preview.textContent = "Error: " + e.message;
      }
      updateButton();
    }

    select.addEventListener("change", updatePreview);
    adminCheck.addEventListener("change", updatePreview);
    ownerCheck.addEventListener("change", updatePreview);
    input.addEventListener("input", updateButton);

    execute.addEventListener("click", async () => {
      if (busy || !previewReady || input.value !== "confirmar") return;

      if (!confirm("¿Confirmás la expulsión de los participantes seleccionados?")) return;

      busy = true;
      updateButton();
      execute.textContent = "Ejecutando...";
      preview.textContent = "K7 está procesando el grupo. No cierres el panel.";

      try {
        const data = await request("/api/bot/k7/execute", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            groupId: select.value,
            includeAdmins: adminCheck.checked,
            includeOwner: ownerCheck.checked,
            confirmation: "confirmar"
          })
        });

        preview.textContent =
          "Operación finalizada. Eliminados: " + (data.removed ?? 0) +
          ". Fallidos: " + (data.failed ?? 0) +
          ". Total: " + (data.total ?? 0) +
          (data.creatorNotRemoved
            ? ". El creador no pudo ser eliminado y debe salir del grupo por su cuenta."
            : "") +
          (data.verificationError
            ? ". No se pudo verificar el resultado."
            : "");

        execute.textContent = "Finalizado";
      } catch (e) {
        preview.textContent = "Error: " + e.message;
        execute.textContent = "No se pudo completar";
      }
    });

    try {
      const data = await request("/api/bot/groups");
      select.replaceChildren();

      $("option", {
        value: "",
        textContent: "Seleccionar grupo..."
      }, select);

      data.groups.forEach(group => {
        $("option", {
          value: group.id,
          textContent: group.name + " (" + group.size + ")"
        }, select);
      });

      select.disabled = false;
    } catch (e) {
      select.replaceChildren();
      $("option", { textContent: e.message }, select);
    }
  }

  window.openBotCommands = openBotCommands;
})();
