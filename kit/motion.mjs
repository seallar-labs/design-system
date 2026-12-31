/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
// Pointer-driven focus may land on an entirely different element (dialog,
// select proxy, or a restored opener). Preserve DOM focus and the native Tab order.
export function mountFocus(root) {
  const doc = root.ownerDocument;
  const events = new doc.defaultView.AbortController();
  const capture = { capture: true, passive: true, signal: events.signal };
  root.setAttribute("data-sds-focus", "initial");
  // A soft keyboard can emit keydown while the same tapped field is being
  // edited. Track only that element, never its contents or selection.
  let editor;
  function forgetEditor() {
    editor?.removeAttribute("data-sds-pointer-editor");
    editor = undefined;
  }
  function rememberEditor(target) {
    if (target !== doc.activeElement || !target?.matches?.(
      'textarea,input:not([type]),input:is([type=text],[type=number],[type=search],[type=email],[type=url],[type=tel],[type=password]),[contenteditable]:not([contenteditable=false])'
    )) return;
    if (editor !== target) forgetEditor();
    editor = target;
    editor.setAttribute("data-sds-pointer-editor", "");
  }
  function keyboard() {
    root.removeAttribute("data-sds-pointer");
    root.setAttribute("data-sds-focus", "keyboard");
  }
  root.addEventListener("pointerdown", e => {
    if (!e.isPrimary || e.button !== 0) return;
    root.setAttribute("data-sds-pointer", "");
    // Tapping an already focused input does not fire another focusin.
    rememberEditor(e.target);
  }, capture);
  root.addEventListener("focusin", e => {
    forgetEditor();
    if (root.hasAttribute("data-sds-pointer")) rememberEditor(e.target);
  }, capture);
  root.addEventListener("focusout", forgetEditor, capture);
  doc.addEventListener("keydown", e => {
    keyboard();
    if (e.key === "Tab" || e.key === "Escape") forgetEditor();
  }, capture);
  // Assistive technology may generate a trusted activation without a pointer.
  root.addEventListener("click", e => {
    if (e.isTrusted && e.detail === 0 && !e.pointerType) {
      forgetEditor();
      keyboard();
    }
  }, capture);
  return () => {
    if (events.signal.aborted) return;
    events.abort();
    forgetEditor();
    root.removeAttribute("data-sds-pointer");
    root.removeAttribute("data-sds-focus");
  };
}

// Only feedback. The host owns activation, focus, selection and transaction state.
export function mountMotion(root, { response } = {}) {
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  if (root.hasAttribute("data-sds-interactive")) throw new Error("Motion already mounted");
  root.setAttribute("data-sds-interactive", "");
  const events = new win.AbortController();
  const capture = { capture: true, passive: true, signal: events.signal };
  const timers = new Map();
  let active;
  const releaseFocus = mountFocus(root);

  function clear(button) {
    win.clearTimeout(timers.get(button));
    timers.delete(button);
    delete button.dataset.sdsPress;
    delete button.dataset.sdsResponse;
    button.style.removeProperty("--sds-press-x");
    button.style.removeProperty("--sds-press-y");
  }
  function end(cancel = false) {
    if (!active) return;
    const { button } = active;
    active = undefined;
    if (cancel || !root.contains(button) || button.disabled) return clear(button);
    button.dataset.sdsPress = "release";
    // Covers interrupted animations, reduced motion and controls disabled on click.
    timers.set(button, win.setTimeout(() => clear(button), 1300));
  }
  function reset() {
    end(true);
    for (const button of timers.keys()) clear(button);
  }
  function begin(event) {
    const keyboard = "key" in event;
    if (keyboard) {
      if (event.repeat || ![" ", "Enter"].includes(event.key) ||
          event.altKey || event.ctrlKey || event.metaKey) return;
    } else if (!event.isPrimary || event.button !== 0) return;

    const target = event.target;
    if (!(target instanceof win.Element) || target.closest("[data-sds-interactive]") !== root) return;
    const button = target.closest('button,select,input[role="switch"]');
    if (!button || !root.contains(button) || button.matches(":disabled") ||
        button.closest('[aria-disabled="true"],[inert],[aria-busy="true"]')) return;
    if (button.matches("select,.sds-tab") || button.closest('[data-sds-motion="off"]')) return;
    const kind = response?.(button) ?? button.dataset.sdsEffect ??
      (button.matches('[role="switch"]') ? "switch" :
       button.matches('[data-sds-button^="danger"]') ? "quiet" :
       button.matches(".sds-icon-button,.sds-header-profile") ? "icon" : "standard");
    if (kind === "none") return;
    end(true);
    clear(button);
    if (!keyboard) {
      const box = button.getBoundingClientRect();
      if (!box.width || !box.height) return;
      button.style.setProperty("--sds-press-x", 100 * (event.clientX - box.left) / box.width + "%");
      button.style.setProperty("--sds-press-y", 100 * (event.clientY - box.top) / box.height + "%");
    }
    // A disclosure arrow or other existing decoration owns its pseudo-element.
    const decorated = kind !== "switch" && win.getComputedStyle(button, "::after").content;
    button.dataset.sdsResponse = decorated && !["none", "normal"].includes(decorated) ? "flat" : kind;
    active = keyboard ? { button, key: event.key } : { button, pointer: event.pointerId };
    button.dataset.sdsPress = "down";
  }
  function finish(event) {
    if (!active) return;
    if ("key" in event) {
      if (event.key === active.key) end();
      else if (event.key === "Escape") end(true);
    } else if (event.pointerId === active.pointer) {
      if (event.type === "pointerleave" && event.target !== active.button) return;
      end(event.type !== "pointerup");
    }
  }
  root.addEventListener("animationend", (event) => {
    if (event.animationName === "sds-fluid-return" && timers.has(event.target)) clear(event.target);
  }, capture);
  root.addEventListener("pointerdown", begin, capture);
  root.addEventListener("keydown", begin, capture);
  for (const type of ["pointerup", "pointercancel", "pointerleave", "keyup"])
    doc.addEventListener(type, finish, capture);
  root.addEventListener("focusout", (e) => {
    if (active?.key && active.button === e.target) end(true);
  }, capture);
  doc.addEventListener("visibilitychange", reset, capture);
  win.addEventListener("blur", reset, capture);
  return () => {
    if (events.signal.aborted) return;
    events.abort();
    releaseFocus();
    reset();
    root.removeAttribute("data-sds-interactive");
  };
}
