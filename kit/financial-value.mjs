/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
import { createAmount } from "./amount.mjs";

// The caller owns precision and identity. Keep raw base units separate from
// display amounts, including when no formatted balance is available.
export function createFinancialValue(h) {
  const Amount = createAmount(h);
  return function FinancialValue({
    value, unavailable, atomic = false, network, unit, decimalSeparator,
    className, valueClassName, unitClassName,
  }) {
    const missing = typeof value !== "string" || !value.trim();
    const quantity = missing || atomic
      ? h("bdi", {
          dir: missing ? "auto" : "ltr",
          "data-sds-financial-value": missing ? "unavailable" : "atomic",
          className,
        }, missing ? unavailable : value)
      : h(Amount, { value, unit, decimalSeparator, className, valueClassName, unitClassName });
    if (!network) return quantity;
    return h("span", { "data-sds-financial-pair": "" },
      quantity, " ", h("bdi", { "data-sds-financial-network": "" }, network));
  };
}
