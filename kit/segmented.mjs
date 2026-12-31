/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
// The host selects a view. Only decoration moves, never the buttons.
export function createSegmented(h) {
  function SegmentedControl({ children, variant, ...props }) {
    const items = (Array.isArray(children) ? children : [children]).flat().filter(Boolean);
    const count = items.length;
    const rail = variant !== "line" && (count === 2 || count === 3);
    return h("div", {
      ...props, role: "group", "data-sds-segmented": rail ? "pill" : "line",
      "data-sds-rail": rail ? String(count) : undefined,
    }, children, rail && h("i", { "aria-hidden": true, "data-sds-pill": "" }));
  }
  function Segment(props) {
    return h("button", {
      ...props, type: "button", "data-sds-button": "quiet", "data-sds-segment": "",
    });
  }
  return { SegmentedControl, Segment };
}
