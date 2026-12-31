/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
// Format in the host. No parsing to Number, rounding, or symbol inference here.
export function createAmount(h) {
  return function FinancialAmount({ value, decimalSeparator, unit, className, valueClassName, unitClassName }) {
    const at = decimalSeparator ? value.indexOf(decimalSeparator) : -1;
    const split = at > 0 && at === value.lastIndexOf(decimalSeparator)
      && /^\p{Nd}+$/u.test(value.slice(at + decimalSeparator.length));
    const whole = split ? value.slice(0, at) : value;
    const number = h("span", { "data-sds-number": "", className: valueClassName },
      whole, split ? h("span", {
        // Never de-emphasize the only significant digits in a sub-unit amount.
        "data-sds-fraction": /[1-9]/.test(whole) ? "secondary" : "primary",
      }, value.slice(at)) : null);
    return h("bdi", { dir: "ltr", "data-sds-amount": "", "data-sds-financial-value": "amount", className },
      number, unit ? " " : null, unit ? h("span", { "data-sds-unit": "", className: unitClassName }, unit) : null);
  };
}
