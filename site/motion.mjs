/* global badgeMark, mountMotion, mountMotionCard */
export function motionLab(ctx) {
  const { main, $, all, state, t, data, setTheme, tab, icon, escape: esc } = ctx;
  const lab = (state.motionLab ??= { mode: "on", outcome: "pending" });
  const outcomes = {
    pending: "pending", unknown: "uncertain", denied: "denied", confirmed: "finalized",
  };
  const patterns = [
    ["overlay", t.motionOverlay, t.motionOverlayRule],
    ["expand", t.motionExpand, t.motionExpandRule],
    ["status", t.statusTitle, t.motionStatusRule],
  ];
  // Reuse the exact localized, bundled payment fixture. No user-provided HTML.
  const fixture = document.createElement("template");
  fixture.innerHTML = data.cards[state.lang];
  const sample = (selector) => $(selector, fixture.content).textContent.trim();
  const payee = sample(".sds-payee");
  const amount = sample(".sds-amount");
  const network = sample(".sds-dialog .sds-network");
  const address = sample(".sds-dialog code");
  const facts = `<dl class="ml-facts">
    <div><dt>${t.network}</dt><dd>${esc(network)}</dd></div>
    <div><dt>${t.recipient}</dt><dd><code dir="ltr">${esc(address)}</code></dd></div>
  </dl>`;
  const summary = `<div class="ml-summary">
    <strong class="sds-payee" dir="auto">${esc(payee)}</strong>
    <bdi class="sds-amount" dir="ltr">${esc(amount)}</bdi>
  </div>`;
  main.innerHTML = `<div class="lab motion-lab">
    <div class="lab-head"><div><h1>${t.motion}</h1><p>${t.motionHint}</p></div>
      ${ctx.modeTabs()}
    </div>
    <div class="ml-grid">
      <div class="ml-preview">
        <div class="lab-switch" role="group" aria-label="${t.motion}">
          ${["off","on"].map((x) => tab(`data-compare-motion="${x}"`, x === "on" ? t.motionOn : t.motionOff, x === lab.mode)).join("")}
        </div>
        <p class="ml-reduced">${t.motionReduced}</p>
        <div class="ml-demo"></div>
        <section class="ml-workbench" aria-labelledby="ml-alerts">
          <div class="ml-heading">
            <h2 id="ml-alerts">${t.mlTitle}</h2>
            <div class="ml-anchor">
              <button type="button" id="ml-tools" aria-label="${t.mlTools}" data-sds-effect="none" aria-expanded="false" aria-controls="ml-panel">
                <span data-sds-swap aria-hidden="true">
                  <svg viewBox="0 0 24 24"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
                  <svg viewBox="0 0 24 24"><path d="M5 5l14 14M5 19 19 5"/></svg>
                </span>
              </button>
              <div id="ml-panel" data-sds-menu inert role="group" aria-label="${t.mlTools}">
                ${tab('data-compact="false"',t.mlFull,true)}
                ${tab('data-compact="true"',t.mlCompact,false)}
              </div>
            </div>
          </div>
          <div class="ml-track">
            <div class="ml-tabs" data-sds-rail="3" role="group" aria-label="${t.mlType}">
              ${[t.mlAll,t.mlSend,t.mlReview].map((name,i) => tab('data-sds-effect="none" data-channel="'+i+'"',name,i===0)).join("")}
              <i data-sds-pill aria-hidden="true"></i>
            </div>
          </div>
          <div class="ml-row">
            <div data-sds-skeleton aria-busy="false" role="status" aria-atomic="true">
              <div data-sds-content><b aria-hidden="true">S</b><div><strong>${t.mlBoth}</strong><small>Seallar Labs</small></div></div>
              <div data-sds-placeholder aria-hidden="true"><i></i><span></span></div>
            </div>
            <button type="button" id="ml-load">${t.mlLoad}</button>
          </div>
          <label for="ml-email">${t.mlEmail}</label>
          <div class="ml-field">
            <input id="ml-email" type="email" value="sample" autocomplete="off" autocapitalize="off" spellcheck="false" required data-sds-transition="invalid" aria-describedby="ml-error">
            <button type="button" id="ml-test">${t.mlTest}</button>
          </div>
          <div class="ml-feedback">
            <p id="ml-error" aria-live="polite"></p>
            <p class="ml-note">${t.mlNote}</p>
            <span aria-hidden="true">${t.mlInvalid}</span>
            <span aria-hidden="true">${t.mlValid}</span>
          </div>
          <div class="ml-notice">
            <div data-sds-toast data-open="false" aria-hidden="true">${t.mlText}</div>
            <span class="ml-live" role="status"></span>
            <label class="ml-checkbox">
              <input type="checkbox" id="ml-check">
              <svg data-sds-check aria-hidden="true" viewBox="0 0 24 24">
                <path pathLength="1" d="m5.5 12.3 4.4 4.3L18.7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>
              </svg>
              <span>${t.mlNotify}</span>
            </label>
          </div>
        </section>
        <section class="ml-sample sds" aria-label="${t.sample}">
          <article class="sds-card">
            <div class="sds-row">
              <span class="sds-meta">${t.sample}</span>
              <span class="sds-status" role="status" aria-atomic="true"></span>
            </div>
            ${summary}
            <div>
              <button id="motion-more" aria-controls="motion-facts" aria-expanded="false">
                ${t.details}${icon("drop")}
              </button>
              <div id="motion-facts" hidden></div>
            </div>
            <button id="motion-open" class="sds-button" aria-haspopup="dialog">${t.motionOverlay}</button>
          </article>
          <dialog class="ml-sheet" data-sds-transition="overlay" aria-labelledby="motion-title">
            <div class="sds-row"><h2 id="motion-title">${t.motionOverlay}</h2>
              <button id="motion-close" aria-label="${t.close}" autofocus>${icon("close")}</button>
            </div>
            <span class="sds-status"></span>
            ${summary}${facts}<p class="sds-meta">${t.sampleHelp}</p>
            <button data-done class="sds-button secondary">${t.close}</button>
          </dialog>
        </section>
      </div>
      <div class="ml-guide">
        <h2 id="motion-states">${t.statusTitle}</h2>
        <div class="ml-outcomes" role="group" aria-labelledby="motion-states">
          ${Object.entries(outcomes).map(([key, label]) => tab(`data-sample-state="${key}"`, t[label], lab.outcome === key)).join("")}
        </div>
        ${patterns.map(([key, name, rule]) => `<section><h3>${name}</h3><p>${rule}</p><code>--sds-motion-${key}-duration</code>${key === "status" ? "<code>--sds-motion-confirmed-duration</code>" : ""}</section>`).join("")}
      </div>
    </div>
  </div>`;
  const stage = $(".ml-sample");
  const demo = $(".ml-demo");
  const sheet = $(".ml-sheet");
  function showState(animate) {
    const key = outcomes[lab.outcome];
    const mark = data.transferMarks[key];
    for (const badge of all(".ml-sample .sds-status")) {
      badge.dataset.tone = mark.tone;
      badge.dataset.outcome = key;
      badge.innerHTML = badgeMark(data, key, mark, esc) + esc(t[key]);
      if (animate && !sheet.contains(badge)) {
        const glyph = $("svg", badge);
        glyph.dataset.sdsState = lab.outcome;
        glyph.dataset.sdsTransition = "status";
      }
    }
  }
  function compare() {
    for (const host of [stage, demo, workbench]) {
      if (lab.mode === "off") host.dataset.sdsMotion = "off";
      else delete host.dataset.sdsMotion;
    }
  }
  function connect(selector, handler) {
    const options = all(".motion-lab " + selector);
    for (const option of options) option.onclick = () => {
      for (const other of options) other.setAttribute("aria-pressed", String(other === option));
      handler(option);
    };
  }
  connect("[data-mode]", (option) => {
    state.mode = option.dataset.mode;
    for (const host of [stage, demo, workbench]) setTheme(host, state.mode);
  });
  connect("[data-compare-motion]", (option) => {
    lab.mode = option.dataset.compareMotion;
    compare();
  });
  connect("[data-sample-state]", (option) => {
    if (lab.outcome === option.dataset.sampleState) return;
    lab.outcome = option.dataset.sampleState;
    showState(true);
  });
  const workbench = $(".ml-workbench");
  const anchor = $(".ml-anchor", workbench);
  const tools = $("#ml-tools");
  const panel = $("#ml-panel");
  const skeleton = $("[data-sds-skeleton]", workbench);
  const email = $("#ml-email");
  const error = $("#ml-error");
  const check = $("#ml-check");
  const dismiss = (e) => { if (!anchor.contains(e.target)) disclose(false); };
  const listeners = new AbortController();
  const options = { capture: true, signal: listeners.signal };
  function disclose(open, restore = false) {
    tools.setAttribute("aria-expanded", String(open));
    panel.inert = !open;
    if (restore) tools.focus({ preventScroll: true });
  }
  tools.onclick = () => disclose(panel.inert);
  document.addEventListener("focusin", dismiss, options);
  document.addEventListener("pointerdown", dismiss, options);
  document.addEventListener("keydown", (e) => {
    if (!panel.inert && e.key === "Escape" && !e.defaultPrevented) {
      e.preventDefault();
      disclose(false, true);
    }
  }, { signal: listeners.signal });
  connect("[data-compact]", (option) => {
    $("small", skeleton).hidden = option.dataset.compact === "true";
    disclose(false, true);
  });
  connect("[data-channel]", (option) => {
    $("strong", skeleton).textContent = [t.mlBoth, t.mlPayment, t.mlRequest][Number(option.dataset.channel)];
  });
  $("#ml-load").onclick = (event) => {
    const loading = skeleton.getAttribute("aria-busy") !== "true";
    skeleton.setAttribute("aria-busy", String(loading));
    event.currentTarget.textContent = loading ? t.mlReady : t.mlLoad;
  };
  $("#ml-test").onclick = () => {
    const valid = email.validity.valid;
    email.setAttribute("aria-invalid", String(!valid));
    error.textContent = valid ? t.mlValid : t.mlInvalid;
  };
  email.oninput = () => {
    email.removeAttribute("aria-invalid");
    error.textContent = "";
  };
  check.onchange = () => {
    $("[data-sds-toast]", workbench).dataset.open = String(check.checked);
    $(".ml-live", workbench).textContent = check.checked ? t.mlText : "";
  };
  const details = $("#motion-facts");
  $("#motion-more").onclick = (event) => {
    details.hidden = !details.hidden;
    event.currentTarget.setAttribute("aria-expanded", String(!details.hidden));
    if (details.hidden) details.replaceChildren();
    else details.innerHTML = `<div data-sds-transition="expand">${facts}</div>`;
  };
  const open = $("#motion-open");
  open.onclick = () => { sheet.showModal(); sheet.scrollTop = 0; };
  for (const button of all("button", sheet)) button.onclick = () => sheet.close();
  sheet.onclose = () => { if (open.isConnected) open.focus({ preventScroll: true }); };
  for (const host of [stage, demo, workbench]) setTheme(host, state.mode);
  compare();
  showState(false);
  const stop = mountMotion(stage);
  const stopWorkbench = mountMotion(workbench);
  const stopDemo = mountMotion(demo);
  const releaseCard = mountMotionCard(demo, state.lang, "sds-motion", { name: state.name, renderStamp: ctx.renderStamp });
  return () => {
    sheet.onclose = null;
    if (sheet.open) sheet.close();
    listeners.abort();
    stopWorkbench();
    releaseCard();
    stopDemo();
    stop();
  };
}
