/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
export function createFilters(h) {
  function icon(size, path, ...details) {
    return h("svg", {
      "aria-hidden": true, focusable: "false", width: size, height: size,
      viewBox: "0 0 24 24", fill: "none", stroke: "currentColor",
      strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round",
    }, h("path", { d: path }), ...details);
  }

  function FilterButton({ count, children, ...props }) {
    return h("button", {
      ...props, type: "button", "data-sds-button": "secondary", "data-sds-filter-button": "",
    }, h("span", { "data-sds-swap": "", "aria-hidden": true },
      icon(18, "M3 7h3m6 0h9M3 17h9m6 0h3",
        h("circle", { cx: 9, cy: 7, r: 3 }), h("circle", { cx: 15, cy: 17, r: 3 })),
      icon(18, "M5 5l14 14M19 5 5 19")
    ), children, Number.isSafeInteger(count) && count > 0 && h("b", null, count));
  }

  function FilterChip({ children, removeLabel, "aria-pressed": pressed, ...props }) {
    const remove = removeLabel !== undefined;
    const selected = pressed === true || pressed === "true";
    return h("button", {
      ...props, type: "button", "data-sds-button": "quiet",
      "data-sds-filter-chip": remove ? "remove" : "preset",
      "aria-pressed": remove ? undefined : pressed,
    }, remove
      ? h("span", { "data-sds-filter-prefix": "" }, removeLabel, " ")
      : selected && icon(16, "m4 12 5 5L20 6"),
    children, remove && icon(16, "M5 5l14 14M19 5 5 19"));
  }

  return { FilterButton, FilterChip };
}
