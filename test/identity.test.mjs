import { test } from "node:test";
import assert from "node:assert/strict";
import { createIdentity, similarAddresses } from "@seallar/design-system/kit/identity.mjs";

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
