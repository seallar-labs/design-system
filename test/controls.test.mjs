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
