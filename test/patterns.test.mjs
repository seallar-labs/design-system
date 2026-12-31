import assert from "node:assert/strict";
import test from "node:test";
import { createPatterns } from "@seallar/design-system/kit/patterns.mjs";

const { Disclosure, Notice, StateBlock } = createPatterns((tag, props, ...children) => ({ tag, props, children }));

test("Native disclosure keeps the summary ref, open state and toggle lifecycle", () => {
  const props = { ref: {}, open: true, name: "evidence", onToggle() {}, children: [{ ref: {} }, "123.0000001"] };
  const view = Disclosure(props);
  assert.equal(view.tag, "details");
  assert.deepEqual(view.props, { ...props, "data-sds-disclosure": "chevron" });
  assert.equal(Disclosure({ indicator: "custom" }).props["data-sds-disclosure"], "custom");
});
test("Notice preserves host announcements and never synthesizes a payment result", () => {
  const note = Notice({ tone: "warning", heading: "Possible match", children: "Check the prior request" });
  assert.equal(note.props.role, undefined);
  assert.equal(note.children[0].props["aria-hidden"], true);
  assert.equal(note.children[1].children[1].children[0], "Check the prior request");
  assert.equal(Notice({ role: "alert", tone: "danger" }).props.role, "alert");
});
test("The action stays outside the message and is never inferred from its state", () => {
  const action = { onClick: () => assert.fail("automatic retry") };
  const block = StateBlock({ state: "error", action, children: "Could not read" });
  assert.equal(block.children[1].props.role, "alert");
  assert.deepEqual(block.children[1].children, ["Could not read"]);
  assert.equal(block.children[2].children[0], action);
  for (const state of ["empty", "loading"]) {
    assert.equal(StateBlock({ state }).children[1].props.role, "status");
    assert.equal(StateBlock({ state }).children[2], undefined);
    assert.equal(StateBlock({ state, announce: false }).children[1].props.role, undefined);
  }
});
