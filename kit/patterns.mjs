/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
// Presentation only. A tone never infers a transaction outcome or triggers a retry.
export function createPatterns(h) {
  function Disclosure({ indicator = "chevron", ...props }) {
    // Keep the native summary, its accessible name, lifecycle, ref and onToggle intact.
    return h("details", { ...props, "data-sds-disclosure": indicator });
  }
  function mark(kind) {
    const paths = {
      success: "M5 12.5 10 17l9-10",
      warning: "M12 7v6m0 3.5v.1",
      danger: "M12 7v6m0 3.5v.1",
      pending: "M12 7v5l3 2",
      loading: "M12 7v5l3 2",
      empty: "M3.5 13 7 5h10l3.5 8v5a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1zM4 13h4.5l1.5 2h4l1.5-2H20",
    };
    return h("svg", {
      width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
      strokeLinecap: "round", strokeLinejoin: "round", strokeWidth: 1.95,
      focusable: "false", "aria-hidden": true,
    }, kind !== "empty" && h("circle", { cx: 12, cy: 12, r: 9.25 }),
    h("path", { d: paths[kind] ?? "M12 7.5v.1M11 11h1v5h1" }));
  }
  function Notice({ tone = "info", heading, children, className, variant = "soft", ...props }) {
    return h("div", {
      ...props, className: ["sds-notice", className].filter(Boolean).join(" "),
      "data-sds-notice": variant, "data-tone": tone,
    }, mark(tone), h("div", null, heading != null && h("strong", null, heading),
      heading != null && children != null ? h("p", null, children) : children));
  }
  function StateBlock({ state, children, action, announce, ...props }) {
    const role = announce === false ? undefined : announce ?? (state === "error" ? "alert" : "status");
    return h("div", { ...props, "data-sds-state-block": state },
      h("span", { "data-sds-state-mark": "", "aria-hidden": true }, mark(state === "error" ? "danger" : state)),
      h("div", { "data-sds-state-copy": "", role }, children),
      action && h("div", { "data-sds-state-action": "" }, action));
  }
  return { Disclosure, Notice, StateBlock };
}
