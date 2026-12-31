import assert from "node:assert/strict";
import test from "node:test";
import { createFinancialValue } from "@seallar/design-system/kit/financial-value.mjs";

const h = (tag, props, ...children) => typeof tag === "function"
  ? tag(props) : { tag, props, children };
const FinancialValue = createFinancialValue(h);
const text = node => node == null ? "" : typeof node === "string" ? node : node.children.map(text).join("");
const base = { unavailable: "미확인", decimalSeparator: "." };

test("display values retain exact units and a separately readable network", () => {
  const value = "−9,007,199,254,740,993.000000000000000001";
  const pair = FinancialValue({ ...base, value, unit: "ETH", network: "Base Sepolia" });
  assert.equal(text(pair), value + " ETH Base Sepolia");
  const amount = pair.children[0];
  assert.equal(amount.props["data-sds-financial-value"], "amount");
  assert.equal(amount.props["data-sds-amount"], "");
  assert.equal(amount.children[0].children[1].props["data-sds-fraction"], "secondary");
  assert.equal(pair.children[2].tag, "bdi");
});

test("zero, unavailable and exact base units are distinct without unit inference", () => {
  for (const value of [null, "", "  ", undefined, 0]) {
    const missing = FinancialValue({ ...base, value, unit: "USDC" });
    assert.equal(text(missing), "미확인");
    assert.equal(missing.props["data-sds-financial-value"], "unavailable");
    assert.equal(missing.props["data-sds-amount"], undefined);
  }
  assert.equal(text(FinancialValue({ ...base, value: "0", unit: "USDC" })), "0 USDC");
  const raw = "18446744073709551615";
  const atomic = FinancialValue({ ...base, value: raw, atomic: true, unit: "USDC" });
  assert.equal(atomic.props["data-sds-financial-value"], "atomic");
  assert.equal(atomic.props.dir, "ltr");
  assert.equal(text(atomic), raw);
});
