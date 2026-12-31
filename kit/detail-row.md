# DetailRow

Use a definition list for a record's named values. Use ListRow for a navigable list item.
Load the theme, `composition.css` and then `detail-row.css`.

```tsx
import { createElement } from "react";
import { createDetailRow } from "@seallar/design-system/kit/detail-row.mjs";

const DetailRow = createDetailRow(createElement);

<dl>
  <DetailRow label={amountLabel}>{amountWithAsset}</DetailRow>
  <DetailRow label={recipientLabel} stacked>{addressWithNetwork}</DetailRow>
</dl>
```

The native `div > dt + dd` keeps the label first. Values align to the logical end,
with more room for a direct `time` child. At 22rem and below the value follows
on its own line. Set `stacked` for long values in a narrow panel at any width.
Native div attributes and refs stay on the group. Use stable React keys when mapping rows.

Pass localized labels and complete values, including zero. The host supplies missing-value
text, bidirectional isolation and any FinancialValue or address component. The row does
no formatting, shortening, clipboard handling or inference of transaction state.

Use the optional note for a separate full-width definition, such as a network fee warning. It stays out of the amount value.
