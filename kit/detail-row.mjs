/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
// Render one native definition pair. The host owns every digit and label.
export function createDetailRow(h) {
  return function DetailRow({ label, children, note, stacked = false, className, ...props }) {
    return h("div", {
      ...props,
      className: className ? `sds-list-row ${className}` : "sds-list-row",
      "data-sds-detail-row": "",
      "data-layout": stacked ? "stacked" : undefined,
    }, h("dt", null, label), h("dd", null, children),
      ...(note == null || note === false ? [] : [h("dd", { "data-sds-field-note": "" }, note)]));
  };
}
