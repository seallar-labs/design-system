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
    CheckMark, SheetBody: part("body"), SheetFooter: part("footer"),
  };
}
