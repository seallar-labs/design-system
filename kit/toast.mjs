/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
// One short-lived, non-interactive status per document. The caller owns the outcome.
const visible = new WeakMap();
const noop = () => {};

export function showToast(anchor, message, { durationMs = 1500 } = {}) {
  if (!anchor?.isConnected || typeof message !== "string" || !message.trim()) return noop;
  const doc = anchor.ownerDocument;
  const root = anchor.closest("dialog[open], [data-sds-toast-root], [data-sds-interactive]") ?? doc.body;
  visible.get(doc)?.();
  const toast = doc.createElement("div");
  toast.setAttribute("data-sds-toast", "notice");
  toast.setAttribute("data-open", "false");
  toast.setAttribute("role", "status");
  toast.setAttribute("aria-atomic", "true");
  root.append(toast);
  // A manual popover escapes overflow and transformed rows without moving
  // focus, closing other popovers, or creating a modal barrier.
  if (typeof toast.showPopover === "function") {
    toast.setAttribute("popover", "manual");
    try { toast.showPopover(); } catch { toast.removeAttribute("popover"); }
  }
  toast.getBoundingClientRect();
  toast.setAttribute("data-open", "true");
  toast.textContent = message;
  const timer = setTimeout(dismiss, Number.isFinite(durationMs) && durationMs > 0 ? durationMs : 1500);
  function dismiss() {
    clearTimeout(timer);
    toast.remove();
    if (visible.get(doc) === dismiss) visible.delete(doc);
  }
  visible.set(doc, dismiss);
  return dismiss;
}
