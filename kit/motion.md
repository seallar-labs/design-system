# SDS liquid motion

Import the stylesheet once and mount one controller on the element that owns the product UI. The module has no framework, network, storage or router dependency.

```js
import "@seallar/design-system/kit/motion.css"
import { mountMotion } from "@seallar/design-system/kit/motion.mjs"

const stop = mountMotion(surface, {
  response: control => control.matches(".destructive") ? "quiet" : undefined
})
// When the surface is removed
stop()
```

- Use the existing theme variables for the surface, text, brand and contrast colors. Default press duration is 88 ms. Release follows `--motion-confirm` and light fades with `--motion-feedback`.
- Buttons use `data-sds-effect="standard|icon|quiet|flat|none"`. Prefer quiet for destructive or sensitive decisions. Flat preserves disclosure arrows. The resolver takes precedence. The existing bottom tabs keep their own glide. A disabled, inert or busy action cannot start feedback.
- `data-sds-motion="off"` skips press feedback for a subtree. `quiet` reduces bounce. See the shared focus behavior below.
- For a native switch, use `<input class="sds-switch" type="checkbox" role="switch">` inside a labelled row with a 44 px minimum hit area. For a button switch use `<button class="sds-switch" role="switch" aria-checked="false">Label<span data-sds-track aria-hidden="true"></span></button>`. The host supplies the accessible name and checked value.
- Use `data-sds-rail="2"` or `"3"` on an equal-column group of direct buttons with one `aria-pressed="true"`. The underline follows selection. For filled segments use an aria-hidden `data-sds-ink` layer with a host-controlled clip path. Reserve `data-sds-pop` for a reversible icon toggle with a direct SVG child.
- A native `dialog[data-sds-sheet]` enters with a short slide, keeping financial values opaque. Closing and focus restoration stay synchronous under host control. Never infer success, submit a payment or wait for an animation before invoking an action.

Mounting twice on the same element throws. Cleanup is idempotent. Do not attach to a document containing unrelated third-party views.

## Focus across surfaces

`mountMotion(root)` includes focus handling. For an independent toolbar or catalog use `mountFocus(root)` and the same `kit/motion.css`. Dispose on unmount. Hosts own opening, reading order, validation, Escape and focus restoration. Never blur a control to change its appearance.

- Use `data-sds-sheet` on a native dialog and `data-sds-sheet-close` on the initial close button. A deep link can focus it or a sheet body without framing the whole surface. Tab, Escape and trusted non-pointer activation restore keyboard indicators. Non-interactive headings, regions and announcements may take `tabindex="-1"` for reading order.
- Use `data-sds-focus-proxy` for a custom field wrapper. A native label works automatically. Use `data-sds-focus-proxy="after"` only when an action already has a full-row `::after` hit target. SDS draws one keyboard indicator around that target.
- A tapped editor keeps its caret through typing and re-taps. Its marker expires on focus change, navigation or disposal. The controller never reads field values. Preserve validation via `aria-invalid` or native constraint feedback. Pointer suppression is disabled in forced colors and elevated contrast.
- Do not style controller-owned focus or pointer state in a consumer. Theme colors, permanent field boundaries and the selected state remain independent of input method.

## Typography and actions

Import `@seallar/design-system/kit/controls.css` after your base styles. Add `data-sds-type` to the theme root. Supply the font locally or use a system stack. The kit never requests a remote font. Set `--sds-weight-delta` at or above the root for a relative adjustment in an isolated preview.

| Role | Variable | Default |
| --- | --- | --- |
| Body and instructions | --sds-weight-body | 450 |
| Supporting labels | --sds-weight-label | 500 |
| Medium labels | --sds-weight-medium | 550 |
| Emphasis | --sds-weight-emphasis | 600 |
| Actions and status | --sds-weight-action | 650 |
| Titles | --sds-weight-title | 700 |
| Focal amounts | --sds-weight-amount | 750 |

Use a native button with `data-sds-button` set to `primary`, `secondary`, `quiet`, `danger` or `dangerQuiet`. The host supplies type, accessible name, disabled state and callbacks. Use `data-sds-amount` on the host's formatted amount. Keep body text out of fixed-width runs reserved for addresses and identifiers.

## Financial transitions · 0.6 candidate

Open the local gallery at `#motion`. Select the same sample with transitions off and on. Expand details, close the dialog with Escape and switch outcomes. The sample never signs or submits.

[Motion source](../tokens/motion.tokens.json) is the single DTCG profile. Use `npm run sync:motion` after editing it. The generated properties ship inside the existing `kit/motion.css`. The two historical per-theme durations stay synchronized for compatibility. No additional runtime or global import is required. The [machine-readable contract](motion.contract.json) lists roles, host responsibilities and forbidden inferences. Brand inputs are limited to the existing palette, typography and logo contract.

| Intent | Host behavior | Semantic tokens |
| --- | --- | --- |
| Open approval | Set `data-sds-transition="overlay"` on the actual dialog. All details and close actions are available from the first frame. | overlay |
| Reveal details | Set `data-sds-transition="expand"` on the newly disclosed block. Preserve the summary focus and scroll position. | expand |
| State change | Apply `data-sds-transition="status"` and `data-sds-state` to the decorative glyph. Keep localized text in the existing live region. | pending, unknown and denied use status. Only confirmed uses confirmed. |
| Wait | The optional loading transition runs once. Describe progress with text and expose busy state. | loading |
| Dismiss or hide | Release focus and unmount immediately. Exit and collapse are reserved for decorative layers only. | exit, collapse |

Never animate the amount, address or action into a different value. A signature, a request, an included transaction, an unknown result and a refusal cannot trigger the confirmation cue. The transaction owner alone supplies finality. Do not change a label, enable a button or start an API request in an animation callback.

Only the decorative state icon may rotate or draw its check. The menu uses a short transform from its anchor. Avoid perpetual motion, layout animation, perspective, elastic masks and scroll hijacking. Do not move text in response to an outcome. Test long translations, 320px, 200% text, keyboard, touch, reduced motion and forced colors. Disable the transition family with an ancestor `data-sds-motion="off"`. The UI keeps the same text, actions and native focus when motion is off. No tenant timing or untrusted keyframes.

## Direct manipulation

Import kit/reveal.css with kit/motion.css and use mountTilt(button) or mountBloom(group) from kit/reveal.mjs. Both return a cleanup. Reserve tilt and its light response for decorative cards. The disclosure opens three reversible tools with a single connected shape splitting into independent buttons. Reserve room above and to the left. Use the DOM order, Escape and normal Tab behavior. Neither controller delays an action or requires motion. Do not use either pattern for balances, confirmation, signing or alerts. The optional kit/reveal-example.mjs is a synthetic playground, with no persistence or business actions.

## Reusable feedback patterns

The motion gallery uses the same controller, token aliases and local palette as the other kit examples. These CSS patterns observe accessible host state. They do not write application state. Import motion.css once, mount on the owning root, and keep the off switch on that root or an ancestor of the example. Compare semantic names in motion.contract.json.

| Pattern | Markup and behavior |
| --- | --- |
| pill | Append an aria-hidden i[data-sds-pill] after the direct buttons in a two- or three-column data-sds-rail. Keep the pill behind the labels. Change aria-pressed immediately. |
| swap and menu | In a single button with aria-expanded and aria-controls, put two decorative SVGs inside a data-sds-swap span. The adjacent anchored data-sds-menu uses inert while closed. Restore focus to the button on Escape and close on outside input. Keep controls in the natural tab order. |
| invalid | Mark the editable field with data-sds-transition="invalid". Set aria-invalid on a new rejection and associate its visible message using aria-describedby. Reserve feedback space and keep the value. |
| skeleton | On a noninteractive data-sds-skeleton row with aria-busy, stack data-sds-content and an aria-hidden data-sds-placeholder. Set busy false when the current result is available. Show separate error and empty states. |
| toast | Toggle data-open between true and false on a mounted data-sds-toast. Keep announcements in a separate polite live region. Never hide essential information or controls here. |
| check | Use a labelled native checkbox immediately followed by an aria-hidden SVG with data-sds-check. Use pathLength="1" for its mark. Preserve the native control in forced colors. |
| finality | The filled badge uses a stroked check on the confirmed glyph. Only a verified final settlement may select this state. Keep its text visible from the first frame. |

Enter, Space, pointer activation, return focus and cancellation must never wait for a transition. Use the gallery's local notification example to compare the same actions with motion on and off. The example has no messaging or storage backend.

The optional fixture is available as mountFeedbackExample(section, lang) from kit/feedback-example.mjs with kit/feedback-example.css. Use a single .ml-workbench section per document in a gallery or isolated Preview, within a motion root. Dispose the mount on unmount or language change. It has no transport, storage, or product actions. For full-row display preferences, render CheckMark from createControls immediately after the native checkbox. Import both controls.css and motion.css.

## Optional motion library

The #motion gallery includes a jump to ten optional examples. The same mode, motion and palette controls drive the whole page. The gallery runs on local examples only. For a product, mount motion on the owning surface once, supply the SDS theme and import only the extension styles you use. The contract in kit/motion.contract.json maps each selector to its semantic token. Edit tokens/motion.tokens.json and run npm run sync:motion to update the derived properties.

| Style or module | API | Appropriate use |
| --- | --- | --- |
| accents.css + accents.mjs | popSummary(node, count) | A plain node containing a nonnegative whole count. The accessible value changes immediately. Only changed digits move. Keep balances, financial totals and decision counts static. |
| accents.css + accents.mjs | celebrateSetup(canvas) | A decorative layer inside a positioned onboarding step after the host finishes setup. Never attach to a transaction result. |
| accents.css + accents.mjs | clearSearch(input) | An editable, uncontrolled search input inside a data-sds-dissolve wrapper. Clear immediately, restore focus and emit one bubbling input event. Particles have fixed geometry and contain no query text. |
| lift.css | data-sds-avatars | Group labelled toggle buttons. Each button contains a decorative span with a portrait. Set aria-pressed on the selected member. Keep imagery separate from role and permission indicators. |
| lift.css | button[data-sds-stack] | Three decorative spans, front cover last. Let the host toggle aria-pressed on activation. Keep important documents and their actions reachable individually. |
| lift.css | button[data-sds-learn] | Visible text plus decorative SVG. Use aria-expanded, aria-controls and an actual disclosure. Support the same action on tap, keyboard and pointer. |
| reading.css | data-sds-lines | Put one or two nonessential block children inside the wrapper. They rise on insertion. Keep all actionable and financial text outside. |
| reading.css | data-sds-shimmer="text" or "surface" | Apply aria-busy="true" only during an actual operation. Expose readable status text. Keep a pause control outside the busy element and set data-sds-paused="true" on that element to stop movement. End by clearing busy on every success, empty response, error and cancellation. |
| motion.css | button[data-sds-pop][data-sds-effect="icon"] | Use a labelled reversible toggle with aria-pressed and a single decorative SVG. Only the inner glyph contracts. Preserve the full focus and pointer target during release. |

The gallery deliberately waits for “Show result” to resolve the synthetic loading state. Production lifetimes belong to the host. The theme cannot authorize motion, change a result or supply CSS. The user’s reduced-motion choice always takes precedence. No SDK, new dependency or remote catalog is required.

Run the optional offline browser check after building the site. Point NODE_PATH to an existing Playwright installation and run `node scripts/check-motion.mjs` and `node scripts/check-motion.mjs --webkit`. The tests cover host motion off, reduced motion, touch and keyboard selection, stable favorite hit targets, five locales, 200% text and 2× CSS zoom.
