import { test } from "node:test";
import assert from "node:assert/strict";
import { createIdentity, similarAddresses, lookalikeDifferences, copyFeedbackMs } from "@seallar/design-system/kit/identity.mjs";

const { AddressText, CopyAddressButton, AssetMark } = createIdentity(
  (tag, props, ...children) => ({ tag, props, children })
);
const text = node => typeof node === "string" ? node : node.children.map(text).join("");
test("two matching ends do not conceal a substituted middle digit", () => {
  const value = "0x" + "aB".repeat(20);
  const other = value.slice(0, 21) + "0" + value.slice(22);
  assert.equal(similarAddresses([value, value.toLowerCase()]).size, 0);
  assert.equal(similarAddresses([value, other]).size, 2);
  const first = AddressText({ value }), second = AddressText({ value: other });
  assert.equal(text(first), value);
  assert.equal(text(second), other);
  assert.notDeepEqual(first.children[0], second.children[0]);
  assert.equal(text(AddressText({ value: "arbitrary-id" })), "arbitrary-id");
  const writes = [];
  const button = CopyAddressButton({ value, addressId: "dest", label: "Copy", onCopy: v => writes.push(v) });
  assert.equal(button.props.type, "button");
  assert.equal(button.props["aria-describedby"], "dest");
  assert.deepEqual(writes, []);
  button.props.onClick();
  assert.deepEqual(writes, [value]);
});
test("network artwork distinguishes the test network and rejects untrusted keys", () => {
  const mark = (asset, network) => AssetMark({ asset, network });
  assert.notDeepEqual(mark("usdc", "base"), mark("usdc", "base-sepolia"));
  assert.equal(mark("eth", "ethereum").props["aria-hidden"], true);
  assert.deepEqual(mark("toString", "__proto__"), mark("unknown", "unknown"));
  assert.doesNotMatch(JSON.stringify(mark("https://example.invalid", "unknown")), /https:|href/);
});

test("lookalike groups share the union of differing positions without changing source text", () => {
  const a = "0x" + "ab".repeat(20);
  const b = a.slice(0, 12) + "F" + a.slice(13);
  const c = a.slice(0, 26) + "00" + a.slice(28);
  const d = a.slice(0, -1) + "0";
  const result = lookalikeDifferences([a, b, c, d, null, a]);
  assert.equal(result.size, 3);
  for (const value of [a, b, c]) {
    const highlight = result.get(value.toLowerCase());
    assert.deepEqual(highlight, [12, 26, 27]);
    const output = AddressText({ value, highlight });
    assert.equal(text(output), value);
    const segments = output.children[1].children.flatMap(group => group.children);
    assert.deepEqual(segments.filter(s => s.tag === "mark").map(text), [value[12], value.slice(26, 28)]);
  }
  assert.equal(AddressText({ value: a, as: "bdi" }).tag, "bdi");
  assert.equal(AddressText({ value: a, as: "script" }).tag, "code");
});
test("copy feedback is explicit, short-lived and separate from the tap", () => {
  assert.equal(copyFeedbackMs, 1500);
  assert.equal(CopyAddressButton({}).props["data-sds-copy"], "");
  assert.equal(CopyAddressButton({ copied: true }).props["data-sds-copy"], "copied");
});
