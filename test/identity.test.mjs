import { test } from "node:test";
import assert from "node:assert/strict";
import { createIdentity, similarAddresses, lookalikeDifferences, copyFeedbackMs } from "@seallar/design-system/kit/identity.mjs";

const { WalletAddress, AddressText, CopyAddressButton, CopyIdentifierButton, AssetMark } = createIdentity(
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

test("Solana addresses preserve case, trailing groups and family-specific comparison", () => {
  const a = "29d2S7vB453rNYFdR5Ycwt7y9haRT5fwVwL9zTmBhfV2";
  const b = a.replace("NY", "Ny");
  const c = a.slice(0, 17) + a.slice(18);
  const positions = lookalikeDifferences([a, b], "solana");
  assert.equal(positions.size, 2);
  assert.deepEqual(positions.get(a), [a.indexOf("Y")]);
  assert.equal(lookalikeDifferences([a, b]).size, 0);
  const display = value => AddressText({ family: "solana", value, highlight: positions.get(value) });
  assert.equal(text(display(a)), a);
  assert.equal(text(display(b)), b);
  assert.equal(text(display(c)), c);
  assert.notDeepEqual(display(a).children[0], display(b).children[0]);
  assert.equal(display(a).props["data-sds-address-family"], "solana");
  assert.equal(display("A0?".repeat(13)).props["data-sds-address-family"], undefined);
  assert.equal(AddressText({ value: a }).props["data-sds-address-family"], undefined);
  assert.equal(similarAddresses([a, b, c], "solana").size, 3);
});
test("SPL mints can stay unknown while the chain remains visible", () => {
  const unknown = AssetMark({ network: "solana", asset: "unknown" });
  const native = AssetMark({ network: "solana", asset: "sol" });
  assert.equal(unknown.props["data-network"], "solana");
  assert.equal(unknown.props["data-sds-asset"], "unknown");
  assert.deepEqual(unknown.children.at(-1), native.children.at(-1));
  assert.notDeepEqual(unknown.children[1], native.children[1]);
});
test("public hash copy uses the exact value, never the visible label", () => {
  const value = "0x" + "ABcd".repeat(16);
  const writes = [];
  const button = CopyIdentifierButton({ targetId: "hash", label: "Copy hash", value, onCopy: v => writes.push(v) });
  assert.equal(button.props["aria-controls"], "hash");
  assert.equal(button.props["aria-label"], "Copy hash");
  assert.deepEqual(writes, []);
  button.props.onClick();
  assert.deepEqual(writes, [value]);
});

test("WalletAddress keeps one copy target, or none in a selection or comparison", () => {
  const writes = [];
  for (const [family, value] of [["evm", "0x" + "aB".repeat(20)], ["solana", "Ab1".repeat(14)]]) {
    const props = { family, value, id: "source", label: "Copy", onCopy: v => writes.push(v) };
    const normal = WalletAddress(props);
    assert.equal(normal.tag, "label");
    assert.equal(text(normal.children[0]), value);
    const small = WalletAddress({ ...props, copyMode: "tap" });
    const button = small.children[0];
    assert.equal(text(button), value);
    assert.equal(button.children.length, 1);
    assert.equal(button.children[0].tag, "code");
    for (const action of [normal.children[1], button]) {
      assert.equal(action.tag, "button");
      assert.equal(action.props.type, "button");
      assert.equal(action.props["aria-label"], "Copy");
      assert.equal(action.props["aria-describedby"], "source");
      action.props.onClick();
      assert.equal(writes.pop(), value);
    }
    for (const options of [{ copyMode: "none" }, { copyMode: "other" }, { label: "" }, { onCopy: undefined }]) {
      const readOnly = WalletAddress({ ...props, ...options });
      assert.equal(readOnly.tag, "code");
      assert.equal(text(readOnly), value);
      assert.equal(readOnly.props.onClick, undefined);
    }
  }
  assert.deepEqual(writes, []);
});
