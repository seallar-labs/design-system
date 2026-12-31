/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
// Bind once at module scope with React 19's createElement. No bundled runtime,
// input mirror, data fetching, focus policy or automatic form submission.
export function createControls(h) {
  const native = (tag, kind) => function Field(props) {
    return h(tag, { ...props, "data-sds-field": kind });
  };
  const part = name => function SheetPart(props) {
    return h("div", { ...props, "data-sds-part": name });
  };
  // This is a render slot, not a cloned input. The caller keeps the DOM ref,
  // selection, value, IME and validation policy, including native file inputs.
  function Field({ id, label, labelClassName, externalLabel, describedBy, help, error,
    errorProps, layout = "stack", children, ...container }) {
    const present = value => value != null && value !== false && value !== "";
    const invalid = present(error);
    const ids = new Set((describedBy || "").split(/\s+/).filter(Boolean));
    if (present(help)) ids.add(id + "-help");
    if (invalid) ids.add(id + "-error");
    return h("div", { ...container, "data-sds-field-group": layout },
      externalLabel ? null : h("label", { htmlFor: id, className: labelClassName }, label),
      children({ id, "aria-invalid": invalid, "aria-describedby": [...ids].join(" ") || undefined }),
      present(help) ? h("small", { id: id + "-help", "data-sds-field-help": "" }, help) : null,
      invalid ? h("small", { ...errorProps, id: id + "-error", "data-sds-field-error": "", role: "alert" }, error) : null);
  }
  // Never add a synthetic click handler or duplicate the checked state.
  // The input, including an inherited disabled fieldset, owns all activation.
  function ChoiceRow({ type, variant, rowProps, children, ...input }) {
    const toggle = type === "switch";
    const kind = toggle ? "switch" : variant || type;
    const control = h("input", toggle
      ? { ...input, type: "checkbox", role: "switch", className: ["sds-switch", input.className].filter(Boolean).join(" ") }
      : { ...input, type });
    return h("label", { ...rowProps, "data-sds-choice": kind },
      toggle ? children : control,
      kind === "preference" ? h(CheckMark, null) : null,
      toggle ? control : children);
  }
  function SheetHeader({ headingId, title, subject, icon, iconState, closeLabel,
    onClose, closeIcon, busy, focusHeading, classes = {} }) {
    return h("div", { "data-sds-part": "header", className: classes.header },
      h("h2", { id: headingId, className: classes.heading, tabIndex: focusHeading ? -1 : undefined },
        icon && h("span", {
          "data-sds-heading-icon": "", className: classes.icon, "aria-hidden": true,
          "data-sds-transition": iconState && "status", "data-sds-state": iconState,
        }, icon),
        subject ? h("span", { className: classes.title, "data-sds-heading-title": "" }, title,
          h("bdi", { className: classes.subject, "data-sds-heading-subject": "" }, subject)) : title),
      h("button", {
        type: "button", "data-sds-sheet-close": "", className: classes.close,
        "aria-label": closeLabel, disabled: busy, onClick: onClose,
      }, h("span", { "aria-hidden": true }, closeIcon)));
  }
  function SearchField(props) {
    return h("input", { autoComplete: "off", spellCheck: false, ...props, type: "search", "data-sds-field": "search" });
  }
  function SearchIcon() {
    return h("svg", {
      "aria-hidden": true, viewBox: "0 0 24 24", width: 20, height: 20,
      fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round",
    }, h("circle", { cx: 10.5, cy: 10.5, r: 7 }), h("path", { d: "m16 16 5 5" }));
  }
  // Decoration only. The preceding full-row native checkbox owns the value and focus.
  function CheckMark() {
    return h("svg", {
      "aria-hidden": true, "data-sds-check": "row", viewBox: "0 0 24 24", width: 24, height: 24,
    }, h("path", {
      pathLength: 1, d: "m5.5 12.3 4.4 4.3L18.7 7", fill: "none", stroke: "currentColor",
      strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round",
    }));
  }
  function Pagination({ label, className, previous, next, children, footer, landmark }) {
    return h(landmark ? "nav" : "div", {
      className, role: landmark ? undefined : "group", "aria-label": label,
      "data-sds-pager": children == null ? "pair" : "page",
      "data-sds-part": footer ? "footer" : undefined,
    }, previous, children, next);
  }
  return {
    Input: native("input", "input"), Select: native("select", "select"),
    TextArea: native("textarea", "textarea"), SearchField, SearchIcon, Pagination,
    Field, ChoiceRow, SheetHeader, CheckMark, SheetBody: part("body"), SheetFooter: part("footer"),
  };
}
