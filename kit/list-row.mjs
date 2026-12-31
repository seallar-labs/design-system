/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
// One native action expands across static content. Siblings keep their own
// hit targets, accessible descriptions and independent disabled states.
export function createListRow(h) {
  function ListRow(props) {
    return h("li", { ...props, "data-sds-list-row": "" });
  }
  function RowActions(props) {
    return h("div", { ...props, "data-sds-row-actions": "" });
  }
  function RowAction({ children, chevron = true, ...props }) {
    return h("button", {
      ...props, type: "button", "data-sds-row-action": "primary", "data-sds-focus-proxy": "after",
    }, h("span", null, children), chevron && h("svg", {
      "aria-hidden": true, focusable: "false", width: 16, height: 16,
      viewBox: "0 0 16 16", fill: "none", stroke: "currentColor", strokeWidth: 1.7,
      strokeLinecap: "round", strokeLinejoin: "round",
    }, h("path", { d: "m6.25 3.75 4.25 4.25-4.25 4.25" })));
  }
  function RowSecondary(props) {
    return h("button", { ...props, type: "button", "data-sds-row-action": "secondary" });
  }
  return { ListRow, RowActions, RowAction, RowSecondary };
}
