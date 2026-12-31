import assert from "node:assert/strict";
import test from "node:test";
import { createAmount } from "@seallar/design-system/kit/amount.mjs";

const Amount = createAmount((tag, props, ...children) => ({ tag, props, children }));
const text = node => node == null ? "" : typeof node === "string" ? node : node.children.map(text).join("");

test("display preserves every digit, grouping, sign, zeros, unit and direction", () => {
  for (const [value, decimalSeparator, unit, weight] of [
    ["123,456,789,012,345,678,901.000001", ".", "USDC", "secondary"],
    ["0.000000000000000001", ".", "ETH", "primary"],
    ["−0,380000", ",", "ETH", "primary"],
    ["9\u202f810,4200", ",", "USDC", "secondary"],
  ]) {
    const el = Amount({ value, decimalSeparator, unit });
    assert.equal(el.tag, "bdi");
    assert.equal(el.props.dir, "ltr");
    assert.equal(text(el), value + " " + unit);
    assert.equal(el.children[0].children[1].props["data-sds-fraction"], weight);
  }
});

test("no inferred separator, added decimals or duplicate unit in an existing asset row", () => {
  for (const [value, decimalSeparator] of [["1.234"], ["1.234.567", "."], ["790", "."], ["0", "."]]) {
    const el = Amount({ value, decimalSeparator });
    assert.equal(text(el), value);
    assert.equal(el.children[0].children[1], null);
  }
});
