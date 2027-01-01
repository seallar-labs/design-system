/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
import { createChronology } from "./chronology.mjs";

// The controlled string belongs to the form. Format calendar fields in UTC
// solely for display, without passing a calendar date through the device zone.
function datePresentation(type, value, zone, step, locale) {
  const month = type === "month";
  const timed = type === "datetime-local";
  const syntax = month ? /^\d{4}-\d{2}$/ : timed
    ? /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?$/
    : /^\d{4}-\d{2}-\d{2}$/;
  if (!value || !syntax.test(value) || value.startsWith("0000")) return;
  const day = month ? value + "-01" : value.slice(0, 10);
  const calendar = new Date(day + "T00:00:00Z");
  if (!Number.isFinite(+calendar) || calendar.toISOString().slice(0, 10) !== day) return;
  let dateTime = value, offset, clock;
  if (timed) {
    if (zone !== "kst" && zone !== "local") return;
    clock = value.slice(11);
    if (clock.length === 5 && Number(step) > 0 && Number(step) < 60) clock += ":00";
    if (zone === "kst") {
      // Fixed UTC+09 business wall time, even when the reviewer is abroad.
      dateTime = value + "+09:00";
      offset = "GMT+9";
    } else {
      const instant = new Date(value);
      // A skipped local hour must never be silently displayed as a later one.
      if (!Number.isFinite(+instant) || instant.getFullYear() !== calendar.getUTCFullYear() ||
          instant.getMonth() !== calendar.getUTCMonth() || instant.getDate() !== calendar.getUTCDate() ||
          instant.getHours() !== Number(clock.slice(0, 2)) ||
          instant.getMinutes() !== Number(clock.slice(3, 5))) return;
      dateTime = instant.toISOString();
      offset = new Intl.DateTimeFormat("en-GB", { timeZoneName: "shortOffset" })
        .formatToParts(instant).find(part => part.type === "timeZoneName")?.value;
    }
  }
  const date = new Intl.DateTimeFormat(locale, {
    timeZone: "UTC", calendar: "gregory", year: "numeric", month: "short",
    day: month ? undefined : "numeric", weekday: timed ? "short" : undefined,
  }).format(calendar);
  return { dateTime, date, clock, offset };
}

// Bind once at module scope with React 19's createElement. No bundled runtime,
// input mirror, data fetching, focus policy or automatic form submission.
export function createControls(h) {
  const { AlternateTime } = createChronology(h);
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
  // Exactly one native input owns the picker, keyboard, ref, name and validity.
  function DateTimeField({ locale, zone, alternate, caption, icon, endIcon, emptyLabel, ...input }) {
    const { type, value, step } = input;
    const display = datePresentation(type, value, zone, step, locale);
    const instant = display?.clock && alternate ? new Date(display.dateTime) : null;
    const empty = value === "" && !input.disabled && !input.readOnly && emptyLabel;
    return h("span", { "data-sds-date-field": type },
      caption && h("span", { "data-sds-date-title": "" }, caption,
        display?.offset && h("bdi", { dir: "ltr" }, display.offset)),
      h("span", { "data-sds-date-picker": "" },
        h("input", { ...input, "data-sds-field": "input" }),
        (display || empty) ? h("span", { "data-sds-date-display": "", "aria-hidden": true },
          icon,
          display ? h("time", { dateTime: display.dateTime },
            h("span", null, display.date),
            display.clock && h("strong", { dir: "ltr" }, display.clock))
            : h("span", { "data-sds-date-empty": "" }, emptyLabel),
          !input.disabled && !input.readOnly && endIcon) : null),
      instant && h(AlternateTime, {
        ...alternate, locale, at: +instant, precision: display.clock.length === 5 ? "minute" : "second",
        sourceOffsetMinutes: zone === "kst" ? 540 : -instant.getTimezoneOffset(),
      }));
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
    Field, DateTimeField, ChoiceRow, SheetHeader, CheckMark, SheetBody: part("body"), SheetFooter: part("footer"),
  };
}
