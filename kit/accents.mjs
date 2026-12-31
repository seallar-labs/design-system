/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
function sdsAccentAllowed(root) {
  return root.isConnected && !root.closest('[data-sds-motion="off"],[inert]') &&
    !root.ownerDocument.defaultView.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)").matches;
}

// A new run can replace a running one. Never defer a value or action until cleanup.
function sdsPlayAccent(root, layer, name) {
  root.dataset.sdsPlaying = name;
  const effects = layer.getAnimations({ subtree: true }).filter(a => a.animationName === "sds-" + name);
  const first = layer.firstChild;
  const finish = () => {
    if (!root.contains(layer) || layer.firstChild !== first) return;
    delete root.dataset.sdsPlaying;
    if (layer !== root) layer.remove();
  };
  if (effects.length) Promise.allSettled(effects.map(a => a.finished)).then(finish);
  else finish();
}

/** Non-financial, decorative whole counts only. Never pass an amount or a status. */
export function popSummary(output, count) {
  if (!Number.isSafeInteger(count) || count < 0) throw new RangeError("Expected a whole count");
  const previous = output.textContent;
  const next = String(count);
  if (previous === next) return;
  output.dataset.sdsNumber = "";
  delete output.dataset.sdsPlaying;
  if (!sdsAccentAllowed(output)) {
    output.textContent = next;
    return;
  }
  const digits = Array.from(next, (digit, i) => {
    const part = output.ownerDocument.createElement("span");
    part.textContent = digit;
    if (previous.at(i - next.length) !== digit) part.dataset.sdsDigit = "";
    return part;
  });
  output.replaceChildren(...digits);
  sdsPlayAccent(output, output, "number");
}

function sdsScatter(root, name) {
  root.querySelector(":scope > [data-sds-spray]")?.remove();
  delete root.dataset.sdsPlaying;
  if (!sdsAccentAllowed(root)) return;
  const layer = root.ownerDocument.createElement("span");
  layer.dataset.sdsSpray = name;
  layer.setAttribute("aria-hidden", "true");
  // Fixed geometry. Never read a query's words, length or selection to draw the dust.
  const burst = name === "burst";
  const count = burst ? 54 : 28;
  for (let i = 0; i < count; i++) {
    const fleck = root.ownerDocument.createElement("i");
    const x = (i * 17 % count) / (count - 1);
    const y = ((i + 13) * (i + 3) * 23 % 127) / 126;
    const landing = burst && i % 6 === 0;
    fleck.style.setProperty("--sx", String((x - .5) * (landing ? 1.1 : 5)));
    fleck.style.setProperty("--sy", String(y));
    fleck.style.setProperty("--spin", (x - .5) * 480 + "deg");
    if (landing) fleck.dataset.sdsLand = "";
    if (!burst) fleck.style.insetInlineStart = (x * 88) + "%";
    layer.append(fleck);
  }
  root.append(layer);
  sdsPlayAccent(root, layer, name);
}

/** The host explicitly requests this on an onboarding canvas only. */
export function celebrateSetup(canvas) {
  canvas.dataset.sdsBurst = "";
  sdsScatter(canvas, "burst");
}

/** Plain search field only. Empty first, synchronously notify the host, then decorate. */
export function clearSearch(input) {
  if (!input.matches('input[type="search"]:enabled') || input.readOnly || input.closest("[inert]")) return;
  const root = input.closest("[data-sds-dissolve]");
  const changed = input.value !== "";
  input.value = "";
  input.focus({ preventScroll: true });
  if (!changed) return;
  input.dispatchEvent(new input.ownerDocument.defaultView.Event("input", { bubbles: true }));
  if (root && root.contains(input) && !input.value) sdsScatter(root, "dissolve");
}
