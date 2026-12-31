/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
// Decorative surfaces only. Never apply to a payment review or trusted action.
export function mountTilt(card) {
  const win = card.ownerDocument.defaultView;
  const events = new win.AbortController();
  const opts = { passive: true, signal: events.signal };
  const reduce = win.matchMedia("(prefers-reduced-motion: reduce), (forced-colors: active)");
  const hover = win.matchMedia("(any-hover: hover)");
  let pointer, bounds, started;
  function reset() {
    pointer = bounds = undefined;
    delete card.dataset.sdsTiltPhase;
    for (const key of ["rx", "ry", "x", "y"]) card.style.removeProperty("--sds-tilt-" + key);
  }
  function point(event) {
    if (pointer !== event.pointerId || !bounds) return;
    const unit = n => Math.max(0, Math.min(1, n));
    const x = unit((event.clientX - bounds.left) / bounds.width);
    const y = unit((event.clientY - bounds.top) / bounds.height);
    // Bring the nearest edge forward so it stays under the pointer.
    card.style.setProperty("--sds-tilt-rx", (y - 0.5) * 24 + "deg");
    card.style.setProperty("--sds-tilt-ry", (0.5 - x) * 28 + "deg");
    card.style.setProperty("--sds-tilt-x", x * 100 + "%");
    card.style.setProperty("--sds-tilt-y", y * 100 + "%");
  }
  function start(event) {
    if (reduce.matches || card.closest('[data-sds-motion="off"],[inert],[aria-disabled="true"],:disabled')) return;
    if (event.type === "keydown") {
      if (!event.repeat && (event.key === "Enter" || event.key === " ")) {
        reset();
        card.dataset.sdsTiltPhase = "pulse";
      }
      return;
    }
    if (!event.isPrimary || (event.type === "pointerenter" ? !hover.matches || event.pointerType !== "mouse" : event.button !== 0)) return;
    bounds = card.getBoundingClientRect();
    if (!bounds.height || !bounds.width) return;
    pointer = event.pointerId;
    started = event.timeStamp;
    card.dataset.sdsTiltPhase = "track";
    point(event);
  }
  function finish(event) {
    if (event.pointerId !== pointer) return;
    const quickTap = event.type === "pointerup" && event.pointerType !== "mouse" && event.timeStamp - started < 100;
    reset();
    if (quickTap) card.dataset.sdsTiltPhase = "pulse";
  }
  for (const type of ["pointerenter", "pointerdown", "keydown"]) card.addEventListener(type, start, opts);
  card.addEventListener("pointermove", point, opts);
  for (const type of ["pointerup", "pointerleave", "pointercancel"]) card.addEventListener(type, finish, opts);
  card.addEventListener("animationend", e => {
    if (e.target === card && e.animationName === "sds-tilt-pulse" && card.dataset.sdsTiltPhase === "pulse") reset();
  }, opts);
  win.addEventListener("blur", reset, opts);
  reduce.addEventListener("change", reset, opts);
  return () => { events.abort(); reset(); };
}

// Native disclosure buttons retain their tab order. Decorative bridges cannot receive input.
export function mountBloom(root) {
  const doc = root.ownerDocument;
  const trigger = root.querySelector(":scope > button[data-sds-plus]");
  const actions = root.querySelector(":scope > [data-sds-actions]");
  if (!trigger || trigger.nextElementSibling !== actions || !actions?.id || trigger.getAttribute("aria-controls") !== actions.id ||
      actions.querySelectorAll(":scope > button").length !== 3) throw Error("Invalid SDS bloom disclosure");
  const events = new doc.defaultView.AbortController();
  const signal = events.signal;
  const original = trigger.getAttribute("aria-expanded");
  const inert = actions.inert;
  const bridges = Array.from({ length: 3 }, () => {
    const bridge = doc.createElement("i");
    bridge.setAttribute("aria-hidden", "true");
    actions.appendChild(bridge);
    return bridge;
  });
  const open = () => trigger.getAttribute("aria-expanded") === "true";
  function set(value, restore = false) {
    if (!value && restore && root.isConnected) trigger.focus({ preventScroll: true });
    trigger.setAttribute("aria-expanded", String(value));
    actions.inert = !value;
  }
  set(open());
  trigger.addEventListener("click", () => {
    if (!trigger.matches(':disabled,[aria-disabled="true"]')) set(!open());
  }, { signal });
  actions.addEventListener("click", e => {
    const action = e.target.closest("button");
    if (action && !action.matches(':disabled,[aria-disabled="true"]') && open())
      set(false, actions.contains(doc.activeElement));
  }, { signal });
  function dismiss(e) {
    if (open() && !root.contains(e.target)) set(false);
  }
  for (const type of ["pointerdown", "focusin"]) doc.addEventListener(type, dismiss, { capture: true, signal });
  doc.addEventListener("keydown", e => {
    if (open() && e.key === "Escape" && !e.defaultPrevented) {
      e.preventDefault();
      set(false, true);
    }
  }, { signal });
  return () => {
    events.abort();
    for (const bridge of bridges) bridge.remove();
    actions.inert = inert;
    if (original === null) trigger.removeAttribute("aria-expanded");
    else trigger.setAttribute("aria-expanded", original);
  };
}
