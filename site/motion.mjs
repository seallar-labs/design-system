/* global badgeMark, mountMotion, mountMotionCard, mountFeedbackExample, mountCollection */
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
    <button class="mx-link" type="button" aria-controls="mx-grid"></button>
    <div class="ml-grid">
      <div class="ml-preview">
        <div class="lab-switch" role="group" aria-label="${t.motion}">
          ${["off","on"].map((x) => tab(`data-compare-motion="${x}"`, x === "on" ? t.motionOn : t.motionOff, x === lab.mode)).join("")}
        </div>
        <p class="ml-reduced">${t.motionReduced}</p>
        <div class="ml-demo"></div>
        <section class="ml-workbench"></section>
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
    <div class="mx-collection"></div>
  </div>`;
  const collection = $(".mx-collection");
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
    for (const host of [stage, demo, workbench, collection]) {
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
    for (const host of [stage, demo, workbench, collection]) setTheme(host, state.mode);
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
  const releaseWorkbench = mountFeedbackExample(workbench, state.lang);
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
  for (const host of [stage, demo, workbench, collection]) setTheme(host, state.mode);
  compare();
  showState(false);
  const releaseCollection = mountCollection(collection, $(".mx-link"), state.lang, t.replay);
  const stopCollection = mountMotion(collection);
  const stop = mountMotion(stage);
  const stopWorkbench = mountMotion(workbench);
  const stopDemo = mountMotion(demo);
  const releaseCard = mountMotionCard(demo, state.lang, "sds-motion", { name: state.name, renderStamp: ctx.renderStamp });
  return () => {
    sheet.onclose = null;
    if (sheet.open) sheet.close();
    releaseCollection();
    stopCollection();
    releaseWorkbench();
    stopWorkbench();
    releaseCard();
    stopDemo();
    stop();
  };
}
