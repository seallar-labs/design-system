# FilterButton and FilterChip

Load the scoped theme, controls, motion and filters CSS. Use the shared motion controller for touch, keyboard and reduced motion. Bind once at module scope.

```jsx
import { createElement } from "react";
import { createFilters } from "@seallar/design-system/kit/filters.mjs";

const { FilterButton, FilterChip } = createFilters(createElement);

function Filters({ label, open, toggle, count, panelId, preset, selected, choose, applied, removeLabel, remove }) {
  return (
    <>
      <FilterButton aria-controls={panelId} aria-expanded={open} count={count} onClick={toggle}>
        {label}
      </FilterButton>
      <div id={panelId} hidden={!open}>
        <FilterChip aria-pressed={selected} onClick={choose}>{preset}</FilterChip>
      </div>
      {!open && applied && (
        <FilterChip removeLabel={removeLabel} onClick={remove}>{applied}</FilterChip>
      )}
    </>
  );
}
```

The host supplies localized labels, a unique panel ID and the exact number of filter criteria. A zero count hides the badge. Presets edit the host draft. Omit `aria-pressed` for a one-shot shortcut. The check indicates selection independently of color.

Use a localized action prefix such as “Remove” for `removeLabel`. The accessible name includes the visible criterion. Give each chip one action and keep its content free of nested controls. Only offer removal for an applied filter when it is safe to change the current result set. The host owns loading, validation, focus after removal and explicit submission. Both components render native non-submit buttons.
