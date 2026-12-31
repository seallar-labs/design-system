# Financial amounts

Use `kit/controls.css` and `kit/amount.css` within an SDS theme. Bind to the host React runtime once.

```tsx
import { createElement } from "react";
import { createAmount } from "@seallar/design-system/kit/amount.mjs";

const FinancialAmount = createAmount(createElement);
<FinancialAmount value="2,400.000001" decimalSeparator="." unit="USDC" />
<FinancialAmount value="0,000000000000000001" decimalSeparator="," unit="ETH" />
```

Pass an exact formatted decimal string from the host. Keep raw base units, decimal scale, calculations and validation in the host. Never parse a rendered string for submission. Unknown balances must remain visibly unavailable. Omit the unit only where a row already names it. A token mark cannot replace the asset symbol or chain text.

When the decimal marker is supplied, the fraction remains full size on the same baseline. The primary weight remains on the fraction for sub-unit values. Omit the marker if it is unknown. The component preserves the original string, including grouping and trailing zeros. On narrow screens, allow room for the unit to wrap first and keep the full number readable.
