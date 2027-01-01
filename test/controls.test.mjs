import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { createControls } from "@seallar/design-system/kit/controls.mjs";

const controls = createControls((tag, props, ...children) => ({ tag, props, children }));
test("fields keep host events, native input identity, options and accessible descriptions", () => {
  const props = {
    ref: {}, value: "12.345678", onChange() {}, onCompositionEnd() {},
    "aria-describedby": "amount-help", "aria-invalid": true,
  };
  for (const [component, tag] of Object.entries({
    TextArea: "textarea", Input: "input", Select: "select", SearchField: "input",
  })) {
    const el = controls[component](props);
    assert.equal(el.tag, tag);
    assert.ok(el.props["data-sds-field"]);
    for (const [key, value] of Object.entries(props)) assert.equal(el.props[key], value);
  }
  assert.equal(controls.SearchField({ type: "text" }).props.type, "search");
  assert.equal(controls.SearchIcon().props["aria-hidden"], true);
});

test("page boundaries are controlled by the host, with no inferred total", () => {
  const previous = { disabled: true }, next = { disabled: false };
  const pair = controls.Pagination({ previous, next, label: "Pages" });
  assert.equal(pair.props["data-sds-pager"], "pair");
  assert.deepEqual(pair.children, [previous, undefined, next]);
  const paged = controls.Pagination({ previous, next, children: "2 / 9", footer: true, label: "Pages" });
  assert.equal(paged.props["data-sds-part"], "footer");
  assert.equal(paged.props["aria-label"], "Pages");
  assert.deepEqual(paged.children, [previous, "2 / 9", next]);
  assert.equal(controls.SheetBody({}).props["data-sds-part"], "body");
  assert.equal(controls.SheetFooter({}).props["data-sds-part"], "footer");
});

test("control roles and layout slots are available in the installable kit", () => {
  const read = file => readFileSync(new URL("../" + file, import.meta.url), "utf8");
  const { kit } = JSON.parse(read("manifest.json"));
  assert.equal(kit.reactControls.module, "kit/controls.mjs");
  assert.match(read(kit.reactControls.types), /createControls/);
  const css = read(kit.controls);
  for (const key of css.matchAll(/var\((--sds-(?:line|size|gap)-[\w-]+)/g))
    assert.ok(css.includes(key[1] + ":"), key[1]);
  assert.match(css, /max\(16px, var\(--text-lg\)\)/);
  assert.match(read(kit.composition), /--sds-sheet-bottom: max\(.*safe-area-inset-bottom/);
});

test("preference marks leave activation, focus and consent with the native input", () => {
  const mark = controls.CheckMark();
  assert.equal(mark.props["aria-hidden"], true);
  assert.equal(mark.props["data-sds-check"], "row");
  assert.equal(mark.children[0].props.pathLength, 1);
  assert.equal(mark.props.onClick, undefined);
  assert.equal(mark.props.tabIndex, undefined);
});

test("field binds one control to this form instance and removes only resolved feedback", () => {
  const child = props => ({ tag: "input", props });
  const initial = {
    id: "letter:7", label: "Reference", help: "Private", describedBy: "time time letter:7-help",
    error: "Required", children: child, errorProps: { "data-qa": true },
  };
  const [label, input, help, error] = controls.Field(initial).children;
  assert.equal(label.props.htmlFor, input.props.id);
  assert.equal(input.props["aria-invalid"], true);
  assert.equal(input.props["aria-describedby"], "time " + help.props.id + " " + error.props.id);
  assert.equal(error.props.role, "alert");
  assert.equal(error.props["data-qa"], true);
  const cleared = controls.Field({ ...initial, error: false }).children;
  assert.equal(cleared[1].props["aria-invalid"], false);
  assert.equal(cleared[1].props["aria-describedby"], "time letter:7-help");
  assert.equal(cleared[3], null);
  const [out, noHelp] = controls.Field({ id: "other", externalLabel: true, children: child }).children;
  assert.equal(out, null);
  assert.equal(noHelp.props["aria-describedby"], undefined);
});

test("choices retain native input events, groups, refs, locks and explicit consent", () => {
  const input = { type: "checkbox", name: "review", checked: false, required: true,
    disabled: true, onChange() {}, ref: {}, "aria-describedby": "conditions" };
  for (const [type, variant] of [
    ["checkbox"], ["checkbox", "consent"], ["checkbox", "preference"],
    ["radio"], ["radio", "option"], ["radio", "sort"], ["switch"],
  ]) {
    const row = controls.ChoiceRow({ ...input, type, variant, children: "Review" });
    assert.equal(row.tag, "label");
    assert.equal(row.props["data-sds-choice"], variant ?? type);
    assert.equal(row.props.onClick, undefined);
    const native = row.children.filter(child => child?.tag === "input");
    assert.equal(native.length, 1);
    for (const [key, value] of Object.entries(input))
      assert.equal(native[0].props[key], key === "type" && type === "radio" ? "radio" : value);
    assert.equal(native[0].props.role, type === "switch" ? "switch" : undefined);
  }
});

test("dialog presentation does not steal focus, unlock or submit a busy review", () => {
  const args = { headingId: "h17", title: "Review", subject: "A", closeLabel: "Close",
    closeIcon: "×", focusHeading: true, busy: true, onClose() {} };
  const [heading, close] = controls.SheetHeader(args).children;
  assert.equal(heading.props.id, args.headingId);
  assert.equal(heading.props.tabIndex, -1);
  assert.equal(heading.props.autoFocus, undefined);
  assert.equal(close.props.type, "button");
  assert.equal(close.props.disabled, true);
  assert.equal(close.props["aria-label"], args.closeLabel);
  assert.equal(close.props.onClick, args.onClose);
  assert.equal(controls.SheetHeader({ ...args, focusHeading: false }).children[0].props.tabIndex, undefined);
});

const calendarRow = props => controls.DateTimeField({ locale: "ko", ...props }).children[1];
test("DateTimeField keeps one native field, wall time, seconds and registration", () => {
  const input = {
    type: "datetime-local", name: "submittedAt", value: "2027-01-01T00:01:07",
    min: "2027-01-01T00:00:01", max: "2027-01-01T00:02", step: 1, required: true,
    ref: {}, onChange() {}, "aria-invalid": true, "aria-describedby": "help",
  };
  const [editor, preview] = calendarRow({ ...input, zone: "kst", icon: "clock" }).children;
  assert.equal(editor.tag, "input");
  assert.deepEqual(editor.props, { ...input, "data-sds-field": "input" });
  assert.equal(preview.props["aria-hidden"], true);
  const time = preview.children[1];
  assert.equal(time.props.dateTime, "2027-01-01T00:01:07+09:00");
  assert.equal(time.children[1].children[0], "00:01:07");
  const minutes = { ...input, zone: "kst", value: "2027-01-01T00:01" };
  assert.equal(calendarRow(minutes).children[1].children[1].children[1].children[0], "00:01:00");
  const local = calendarRow({ ...minutes, zone: "local", step: 60 }).children[1].children[1];
  assert.equal(local.props.dateTime, new Date(minutes.value).toISOString());
  assert.equal(local.children[1].children[0], "00:01");
});
test("calendar scopes do not invent a day, an instant, or a value on incomplete input", () => {
  for (const locale of ["ko", "en", "ja", "zh-CN", "zh-TW"]) {
    for (const [type, value] of [["month", "2027-01"], ["date", "2028-02-29"]]) {
      const time = calendarRow({ locale, type, value }).children[1].children[1];
      assert.equal(time.props.dateTime, value);
      assert.equal(time.children[1], undefined);
      assert.ok(time.children[0].children[0].length > 3);
    }
  }
  for (const [type, value] of [
    ["date", "2027-02-29"], ["date", "2027-02"], ["month", "2026-13"],
    ["datetime-local", "2027-01-31T24:00"], ["datetime-local", "2027-01-31T12:30Z"],
  ]) assert.equal(calendarRow({ type, value, zone: "local" }).children[1], null);
  const options = { type: "date", value: "", emptyLabel: "Choose" };
  const [field, empty] = calendarRow(options).children;
  const disabled = calendarRow({ ...options, disabled: true });
  assert.equal(disabled.children[0].props.disabled, true);
  assert.equal(disabled.children[1], null);
  assert.equal(field.props.value, "");
  assert.equal(empty.children[1].tag, "span");
});

test("only a complete wall-time picker can show a second, read-only clock", () => {
  const alternate = { timeZone: "Asia/Kathmandu", label: "Local" };
  const options = { type: "datetime-local", zone: "kst", locale: "en", alternate, value: "2027-01-01T00:01:07" };
  const [title, field, reading] = controls.DateTimeField(options).children;
  assert.equal(title, undefined);
  assert.equal(field.children[0].props.value, options.value);
  assert.equal(field.children[0].props.alternate, undefined);
  assert.equal(reading.props.at, Date.parse("2026-12-31T15:01:07Z"));
  assert.equal(reading.props.precision, "second");
  assert.equal(reading.tag(reading.props).children[2].tag, "time");
  for (const override of [{ value: "" }, { type: "date", value: "2027-01-01" }, { type: "month", value: "2027-01" }])
    assert.equal(controls.DateTimeField({ ...options, ...override }).children[2], null);
});
