# Disclosure, Notice and StateBlock

Bind once per React 19 runtime with the current scoped theme, controls.css, composition.css and patterns.css. The existing motion.css and mountMotion provide focus and motion on interactive surfaces. Keep the root within data-sds-type.

```tsx
import { createElement } from "react";
import { createPatterns } from "@seallar/design-system/kit/patterns.mjs";

const { Disclosure, Notice, StateBlock } = createPatterns(createElement);
<Disclosure onToggle={onToggle}>
  <summary ref={trigger}>{labels.evidence}</summary>
  {details}
</Disclosure>
<Notice tone="warning" heading={labels.match}>{labels.checkPrevious}</Notice>
<StateBlock state="error" action={retryButton}>{labels.readFailed}</StateBlock>
```

- Use native summary first. Keep required decision data visible above the disclosure. Use indicator="custom" only for an existing visible indicator. Native open, name, onToggle and focus remain under host control. The chevron reads the current open state and respects reduced motion.
- Use Notice beside the affected record. Use variant="inline" in an existing review section. Always name the condition in text. A tone has no implicit live region or business meaning. Add role="alert" only where immediate announcement is necessary.
- StateBlock describes a region with unavailable content. Use empty for an observed empty result, loading for an active read and error for a failed read. An error announces once through an alert, other messages default to status. Use announce={false} when a parent already announces updates. Supply an action only when the host permits it. Retry a read only. Unknown execution, a rejected signature and confirmed settlement are transaction states and stay in the transaction view.

For row navigation use [ListRow](list-row.md). For exact amounts and atomic units use [FinancialValue](financial-value.md).
