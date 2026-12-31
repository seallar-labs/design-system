# Mobile navigation

Available since SDS 0.3.0. See LICENSE and NOTICES.txt. Load one SDS palette on the document or a scoped ancestor, then load `@seallar/design-system/kit/navigation.css`. The optional module has no runtime dependencies. The gallery is available at `dist/index.html#navigation` after running `node scripts/build-site.mjs` in the source tree.

```html
<nav class="sds-bottom-tabs" aria-label="Main" data-layout="auto">
  <a class="sds-tab" href="#inbox" aria-current="page">
    <span class="sds-count-anchor" data-sds-counter>
      <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
        <path d="M3 13 6.1 5.7A2 2 0 0 1 8 4.5h8a2 2 0 0 1 1.9 1.2L21 13v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 13h5l1.5 3h5l1.5-3h5"/>
      </svg>
    </span>
    <span class="sds-tab-label">Inbox</span>
  </a>
  <!-- Repeat the link or use type="button" for each authorized destination. -->
</nav>
```

```js
import { mountBottomTabs, setCountBadge } from '@seallar/design-system/kit/navigation.mjs'
const nav = document.querySelector('.sds-bottom-tabs')
const stop = mountBottomTabs(nav)
setCountBadge(nav.querySelector('.sds-count-anchor'), 204)
// Call stop() when the navigation unmounts.
```

- Keep one current destination marked with `aria-current="page"`. Change it after navigation succeeds. Preserve real links or native buttons and text, including in icon-only mode. Honor safe areas when positioning the rail and reserve its measured height if fixed. The rail can also sit in a mobile panel on desktop.
- `data-layout` accepts `auto`, `labels`, `icons` or `active`. In auto mode only, mark optional tabs with `data-sds-secondary` and a working overflow menu trigger with `data-sds-more`. Include all optional destinations in that menu. When space runs out, focus moves from a folding tab to the menu. The module owns `aria-current="true"` on the proxy while the actual current page is folded. Omit this opt-in to keep all destinations visible.
- Use the same anchor around a standalone bell inside a named control at least 44px square. Add `.sds-count-trigger` to that control to reserve trailing space even when the count is zero. Mark a counted tab’s anchor with `data-sds-counter` to keep the icon stable in active-label mode. Wide counts grow toward the end of the line. `navigation-icons.json` contains SVG path data for a 24 × 24 viewBox. Render paths using the SVG attributes above. Keep the anchor visible to assistive technology. If the parent uses an explicit accessible label, include the exact localized count in that label.
- For declarative renderers, `countBadge(n)` returns null for zero or missing data. Otherwise use its text in an aria-hidden span, exact value in a sibling `.sds-count-exact` span and wrap both in `.sds-count` inside the anchor. Set the boolean attribute `data-wide` only when wide is true. Invalid or negative counts throw. Avoid mixing declarative updates with setCountBadge on the same anchor.
- Host applications own count retrieval, permissions, routing, menu contents and approval actions. Badge values do not imply any transaction state. Motion follows the current page and respects reduced motion and forced colors.

For local regression checks run `node --test`. With Playwright already resolvable from the source tree or NODE_PATH, run `node scripts/check-navigation.mjs` and add `--webkit` for WebKit after building the gallery.

## Workspace header (SDS 0.4.0)

Use the same CSS and module as the bottom tabs. Load an SDS theme on the surrounding workspace. Supply your own verified logo, localized labels and authoritative organization, tenant, role and account. Keep the scope visible when collapsed. The bell opens the host's notification surface independently. A mark can occupy up to 24vw (96px maximum) by 32px.

```html
<div class="sds-workspace-header">
  <div class="sds-header-row">
    <span class="sds-header-logo" aria-label="Example">E</span>
    <button class="sds-header-scope" type="button" data-sds-toggle
            aria-expanded="false" aria-controls="sample-scope">
      <span><bdi>Example</bdi><bdi>Operations</bdi></span>
    </button>
    <button class="sds-count-trigger" type="button" aria-label="Notifications">…</button>
    <button class="sds-header-profile" type="button" data-sds-toggle
            aria-label="My account" aria-expanded="false" aria-controls="sample-profile">
      <bdi aria-hidden="true">A</bdi>
    </button>
  </div>
  <div data-sds-panel id="sample-scope" hidden><!-- Host scope pickers --></div>
  <div data-sds-panel id="sample-profile" hidden><!-- Host account controls --></div>
</div>
```

```js
import { mountWorkspaceHeader } from "@seallar/design-system/kit/navigation.mjs";
const dispose = mountWorkspaceHeader(document.querySelector(".sds-workspace-header"));
// Call dispose() on unmount or before replacing the controls.
```

Use unique IDs per instance. Each toggle targets one direct panel child within that instance. Opening either closes the other. Escape returns focus to the opener. The host owns data, permission checks, changes of scope, session actions and notification counts. Exercise the synthetic controls in the local navigation gallery.

### React 19 header (SDS 0.6)

Bind `const WorkspaceHeader = createWorkspaceHeader(createElement)` once at module scope. Render the header with a per-instance `id={useId()}`. It binds and disposes its own disclosures. The host supplies the `logo`, `bell`, `account` and `pickers` slots and the localized `organization`, `tenant`, `scopeLabel`, `profileLabel` and `initial` strings. The default layout keeps the organization and tenant visible. Use `layout="brand"` for a full wordmark with persistent pickers. At high text zoom the mark in the scope layout gives way to the full context and controls. Keep session actions in the account slot and refresh in the pickers slot. The host owns these actions and the underlying scope.

### Registering a workspace glyph

Use the path dictionary in `kit/navigation-icons.json` for 24-unit workspace glyphs.
Import that JSON and derive the name type with `keyof typeof paths`. Draw one path
with currentColor, a 1.8-unit round stroke and no fill. Use a localized accessible
name on the parent action, keep the SVG decorative and reserve a 44px target.
New icons need a named entry, an updated navigation test and the visual grid review.
Never render tenant SVG markup or use a status icon to infer transaction state.
Product logos, token symbols and the 20-unit transfer status marks have distinct contracts.
