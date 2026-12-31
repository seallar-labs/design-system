# FinancialValue

Load `controls.css`, `amount.css` and `financial-value.css` inside the active theme. Bind the factory once per React runtime.

```tsx
import { createElement } from "react";
import { createFinancialValue } from "@seallar/design-system/kit/financial-value.mjs";

const FinancialValue = createFinancialValue(createElement);
<FinancialValue value="12.345678" decimalSeparator="." unit="USDC"
  network="Base Sepolia" unavailable={labels.unavailable} />
<FinancialValue value={null} unavailable={labels.unavailable} />
<FinancialValue atomic value="12345678" unavailable={labels.unavailable} />
```

The host supplies the exact formatted amount, the verified token symbol and network, and the localized missing-value label. Keep the asset and network visible in a nearby heading when omitting either prop. An unavailable value has no numeric emphasis or unit suffix. Always label the raw base-unit field separately, next to its decimal scale.

The [amount primitive](amount.md) preserves every digit, sign and grouping separator. A value of `"0"` is a known amount. Missing, blank or non-string input renders the missing-value label. The kit never derives a symbol from an address, rescales a value or infers a settlement state. Keep the original model available to the trusted review surface.
