// Only the bundled sample and localized labels are used. The kit dialog can
// inspect or copy an address. Switching examples never submits a payment.
export function patterns(ctx, host) {
  const { $, all, state, t, data, setTheme, card, clearCards, icon, src, escape, download } = ctx;
  const messages = data.messages[state.lang];
  const fields = messages.find((m) => m.updateComponents).updateComponents.components;
  const tx = Object.fromEntries(
    fields.filter((c) => c.component === "Text").map((c) => [c.id, escape(c.text)]),
  );
  const mode = state.mode;
  const badge = (role, label) =>
    `<span class="sds-status" data-tone="${role}" data-size="s" data-shape="pill" data-emphasis="soft">${label}</span>`;
  const fact = (label, value) => `<div><dt>${label}</dt><dd dir="ltr">${value}</dd></div>`;
  const address = fact(t.recipient, `<code>${tx.address}</code>`);
  const amount = `<strong class="flow-amount" dir="ltr">${tx.amount}</strong>`;
  const status = badge("pending", tx.status);
  const network = fact(t.network, tx.network);
  // Synthetic supplements used only for these screen examples. Never added
  // to the A2UI message, mapped to real accounts, or sent to a signing flow.
  const reference = fact(t.reference, "INV-2026-1042");
  const fee = fact(t.fee, "0.00195 ETH");
  const hero = `<div class="flow-total"><b>${tx.payee}</b>${amount}<span>${tx.network}</span></div>`;
  const stage = $(".flows", host) || host.appendChild(document.createElement("div"));
  stage.className = "flows";

  if (ctx.page === "a2ui") {
    stage.innerHTML = `<div class="flow-pair">
      <section><h2>${t.appTitle}</h2><div class="flow-surface" data-app></div></section>
      <section><h2>${t.agentTitle}</h2><div class="flow-surface" data-agent>
        <div class="sds"><article class="flow-ticket">
          <div class="sds-row"><span class="sds-meta">${tx.sample}</span>${status}</div>
          <div class="flow-payee">${tx.payee}${amount}</div>
          <dl class="flow-facts">${network}${address}</dl>
        </article></div>
      </div></section></div>
      <p class="flow-note">${icon("pass")}${t.boundary}</p>
      <section class="panel flow-wire">
        <h2>${t.a2uiTitle}</h2><p class="muted">${t.a2uiText}</p>
        <div class="flow-tools">
          <div class="segments" role="group" aria-label="${t.viewCode}">
          ${ctx.tab('data-raw="wire"', t.wire, true)}
          ${ctx.tab('data-raw="mapping"', t.mapping, false)}
          </div>
          <button type="button" class="btn" data-save>${icon("export")}${t.download} JSON</button>
        </div>
        <pre class="code" tabindex="0"></pre>
      </section>`;
    card($("[data-app]", stage), mode, "pending", true);
    setTheme($("[data-agent]", stage), mode);
    const raw = all("[data-raw]", stage);
    function select(key) {
      for (const item of raw) item.setAttribute("aria-pressed", String(item.dataset.raw === key));
      const payload = key === "wire" ? messages : data.mapping;
      const pre = $("pre", stage);
      pre.setAttribute("aria-label", t[key]);
      pre.textContent = JSON.stringify(payload, null, 2);
      pre.scrollTop = 0;
      pre.scrollLeft = 0;
      $("[data-save]", stage).onclick = () =>
        download(key === "wire" ? "sds-a2ui-" + state.lang + ".json" : "sds-mapping.json", payload);
    }
    for (const item of raw) item.onclick = () => select(item.dataset.raw);
    select("wire");
    return;
  }

  const steps = ["payment", "duplicate", "approval", "result"];
  stage.innerHTML = `<div class="flow-grid">
    <div class="flow-picker" role="group" aria-label="${t.patterns}">
      ${steps
        .map(
          (key, i) => `<button type="button" data-flow="${key}" aria-controls="flow-view">
        <span aria-hidden="true">${i + 1}</span>${t[key]}${icon("next")}</button>`,
        )
        .join("")}
    </div>
    <div id="flow-view" class="flow-surface" role="region"></div>
  </div>`;
  const view = $("#flow-view", stage);
  const buttons = all("[data-flow]", stage);
  const picture = (role) => `<img alt="" width="64" height="64" src="${src(role, mode)}">`;
  function screen(step) {
    if (step === "duplicate")
      return `
      <header class="flow-head">${picture("warning")}<h2>${t.duplicateTitle}</h2><p>${t.duplicateText}</p></header>
      ${hero}
      <div class="sds-row"><b>${t.previousTitle}</b>${badge("danger", t.previousStatus)}</div>
      <details class="flow-earlier"><summary>${t.previous}${icon("drop")}</summary>
        <dl class="flow-facts">${fact(t.payee, tx.payee)}${fact(t.amount, tx.amount)}${network}${reference}${address}</dl>
      </details>`;
    if (step === "approval")
      return `
      <div class="sds-row"><b>${t.approval}</b>${status}</div>
      <div class="flow-payee">${tx.payee}${amount}</div>
      <dl class="flow-facts">${network}${address}${fee}${reference}</dl>
      <div class="sds-alert" data-tone="info">${data.icons.info}${t.approvalIntro}</div>`;
    return `
      <header class="flow-head">${picture("success")}<h2>${t.resultText}</h2></header>
      ${hero}
      <dl class="flow-facts">${reference}${address}</dl>`;
  }
  function select(step) {
    clearCards();
    state.flow = step;
    for (const item of buttons)
      item.setAttribute("aria-pressed", String(item.dataset.flow === step));
    setTheme(view, mode);
    view.setAttribute("aria-label", t[step]);
    view.innerHTML = `<div class="flow-preview"><div data-screen></div>
      <p class="flow-note">${icon("pass")}${step === "approval" ? t.boundary : t.sampleHelp}</p></div>`;
    const body = $("[data-screen]", view);
    if (step === "payment") card(body, mode, "pending", true);
    else
      body.innerHTML = `<div class="sds"><article class="flow-ticket">
      <span class="sds-meta">${tx.sample}</span>${screen(step)}</article></div>`;
  }
  for (const item of buttons) item.onclick = () => select(item.dataset.flow);
  select(steps.includes(state.flow) ? state.flow : "payment");
}
