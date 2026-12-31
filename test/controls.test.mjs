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
