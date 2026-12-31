import assert from "node:assert/strict";
import test from "node:test";
import { createSegmented } from "@seallar/design-system/kit/segmented.mjs";

const { SegmentedControl, Segment } = createSegmented(
  (tag, props, ...children) => ({ tag, props, children })
);
test("a selection is a named native group, one decoration, no implied submission", () => {
  const onClick = () => {};
  const buttons = [true, false].map(pressed => Segment({
    type: "submit", onClick, "aria-pressed": pressed, disabled: !pressed, children: String(pressed),
  }));
  const group = SegmentedControl({ "aria-label": "Date", children: buttons });
  assert.equal(group.props.role, "group");
  assert.equal(group.props["aria-label"], "Date");
  assert.equal(group.props["data-sds-rail"], "2");
  assert.equal(group.children[1].props["aria-hidden"], true);
  assert.equal(buttons[0].props.type, "button");
  assert.equal(buttons[0].props.onClick, onClick);
  assert.equal(buttons[0].props["aria-pressed"], true);
  assert.equal(buttons[1].props.disabled, true);
});
test("only a single row of two or three visible choices gets a moving pill", () => {
  const buttons = Array.from({ length: 3 }, () => Segment({ "aria-pressed": false }));
  assert.equal(SegmentedControl({ children: [false, ...buttons] }).props["data-sds-rail"], "3");
  for (const props of [{ children: buttons, variant: "line" }, { children: [...buttons, {}] }]) {
    const group = SegmentedControl(props);
    assert.equal(group.props["data-sds-segmented"], "line");
    assert.equal(group.props["data-sds-rail"], undefined);
    assert.equal(group.children[1], false);
  }
});
