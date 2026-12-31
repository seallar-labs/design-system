import assert from "node:assert/strict";
import test from "node:test";
import { createListRow } from "@seallar/design-system/kit/list-row.mjs";

const { ListRow, RowActions, RowAction, RowSecondary } = createListRow(
  (tag, props, ...children) => ({ tag, props, children })
);

test("only the primary action expands and both buttons keep independent native controls", () => {
  const open = () => {}, read = () => {};
  const primary = RowAction({ children: "Open", "aria-describedby": "tx", onClick: open, type: "submit" });
  const secondary = RowSecondary({ children: "Read", disabled: true, onClick: read });
  const actions = RowActions({ children: [primary, secondary] });
  const row = ListRow({ children: actions, "data-kind": "due" });
  assert.equal(row.tag, "li");
  assert.equal(row.props["data-kind"], "due");
  assert.equal(row.props.tabIndex, undefined);
  assert.equal(row.props.onClick, undefined);
  assert.deepEqual(actions.props.children, [primary, secondary]);
  assert.equal(primary.tag, "button");
  assert.equal(primary.props.type, "button");
  assert.equal(primary.props.onClick, open);
  assert.equal(primary.props["aria-describedby"], "tx");
  assert.equal(primary.props["data-sds-focus-proxy"], "after");
  assert.equal(primary.children[1].props["aria-hidden"], true);
  assert.equal(RowAction({ chevron: false }).children[1], false);
  assert.equal(secondary.tag, "button");
  assert.equal(secondary.props.type, "button");
  assert.equal(secondary.props.disabled, true);
  assert.equal(secondary.props.onClick, read);
  assert.equal(secondary.props["data-sds-focus-proxy"], undefined);
});
