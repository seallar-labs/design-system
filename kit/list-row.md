# ListRow

Use a row for opening a record or reviewing a request. Keep signing, approval and other consequential actions on their trusted review surface. Import the scoped theme, controls, motion and list-row CSS and mount the shared motion controller once.

```jsx
import { createElement } from "react";
import { createListRow } from "@seallar/design-system/kit/list-row.mjs";

const { ListRow, RowActions, RowAction, RowSecondary } = createListRow(createElement);

function Message({ id, title, open, read, openLabel, readLabel }) {
  return (
    <ListRow>
      <strong id={id}>{title}</strong>
      <RowActions>
        <RowAction aria-describedby={id} onClick={open}>{openLabel}</RowAction>
        <RowSecondary aria-describedby={id} onClick={read}>{readLabel}</RowSecondary>
      </RowActions>
    </ListRow>
  );
}
```

Place each ListRow inside a list. Use one RowAction and an optional sibling RowSecondary. Give each button its own localized label, handler and disabled state. The chevron is decorative. Set `chevron={false}` when the primary action stays in place.

The expanded hit area belongs to the primary native button. Keep the intervening layout static, without transforms or filters, and place other controls outside the covered content. RowSecondary stays above the primary hit area. Both buttons keep their own tab stops. SDS projects the primary keyboard indicator to the row and preserves the secondary button's native focus. Reduced motion keeps immediate press feedback.
