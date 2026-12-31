import assert from "node:assert/strict";
import test from "node:test";
import { createDetailRow } from "@seallar/design-system/kit/detail-row.mjs";

const DetailRow = createDetailRow((tag, props, ...children) => ({ tag, props, children }));

test("a definition pair preserves the label, value, group attributes and ref", () => {
  const ref = { current: null };
  const label = { type: "bdi", children: "수취인" };
  const value = { type: "code", children: "0xAb" + "21".repeat(19) };
  const row = DetailRow({ label, children: value, ref, id: "recipient", className: "wide", stacked: true });
  assert.equal(row.tag, "div");
  assert.equal(row.props["data-sds-detail-row"], "");
  assert.equal(row.props.className, "sds-list-row wide");
  assert.equal(row.props["data-layout"], "stacked");
  assert.equal(row.props.id, "recipient");
  assert.equal(row.props.ref, ref);
  assert.deepEqual(row.children.map((child) => child.tag), ["dt", "dd"]);
  assert.equal(row.children[0].children[0], label);
  assert.equal(row.children[1].children[0], value);
});

test("zero, unavailable and high precision values never undergo coercion or truncation", () => {
  for (const children of [0, null, "12,345,678.000000000000000001 ETH"]) {
    const row = DetailRow({ label: "Amount", children });
    assert.equal(row.props.className, "sds-list-row");
    assert.equal(row.props["data-layout"], undefined);
    assert.equal(row.props.tabIndex, undefined);
    assert.equal(row.children[1].children[0], children);
  }
});

test("a network fee warning follows the value without becoming part of its digits", () => {
  const row = DetailRow({ label: "Fee", children: "12 wei", note: "Additional fees may apply" });
  assert.deepEqual(row.children.map(child => child.tag), ["dt", "dd", "dd"]);
  assert.deepEqual(row.children[1].children, ["12 wei"]);
  assert.deepEqual(row.children[2].children, ["Additional fees may apply"]);
});
