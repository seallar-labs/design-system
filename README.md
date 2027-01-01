# Seallar Design System

**SDS 0.9.0** · [Date and time fields](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/controls.md) · [Alternate time zones](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/chronology.md) · [Tap to copy](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/identity.md) · [Toast](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/toast.md)

DateTimeField preserves calendar dates and months. To show a local equivalent of a fixed business time, pass the same instant and the viewer’s time zone to AlternateTime and include `kit/chronology.css`. Opt into address copying with `copyMode="tap"`. Call `showToast` after the host copies the original address successfully. Include `kit/toast.css` and `kit/motion.css` for this feedback.

[Disclosure, Notice, StateBlock](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/patterns.md) · [ListRow](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/list-row.md) · [FinancialValue](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/financial-value.md)

[Time and progress](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/chronology.md) · [Fields, choices and sheet headers](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/controls.md) · [EVM and Solana addresses](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/identity.md)

Use `ProgressSteps` with `mode="parallel"` when the network and ledger report independent states. Show the complete Solana owner and destination token account with separate copy actions. Include `kit/chronology.css` for time and progress components.

[FilterButton + FilterChip](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/filters.md) · [SegmentedControl](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/segmented.md) · [DetailRow](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/detail-row.md) · [Timeline](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/timeline.md)

In React 19, bind the components above once with your existing `createElement`. Load your theme, controls, composition and motion styles before the CSS for each component. Your app supplies exact values, units, event order, status and permitted actions.

[Exact amounts](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/amount.md) · [Workspace header](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/navigation.md)

[Address and asset identity](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/identity.md) · [Shared controls](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/controls.md) · [Touch and motion](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/motion.md)

**Seallar Labs** · [한국어](https://github.com/seallar-labs/design-system/blob/v0.9.0/README.ko.md) · [npm](https://www.npmjs.com/package/@seallar/design-system) · [Releases](https://github.com/seallar-labs/design-system/releases)

Build a read-only payment view with scoped light and dark themes. Compare a transfer summary with its exact amount, network and recipient address in the detail dialog. The package includes 20 icons, 60 illustrations, DTCG tokens and A2UI examples in five languages.

**License.** Anyone can download and inspect the package and try the included examples locally. Integrating SDS into a product or service requires a written OnSeallar white-label agreement. Read the [license](https://github.com/seallar-labs/design-system/blob/v0.9.0/LICENSE) and [component notices](https://github.com/seallar-labs/design-system/blob/v0.9.0/NOTICES.txt).

[![The same read-only payment in light and dark modes](https://raw.githubusercontent.com/seallar-labs/design-system/v0.9.0/docs/preview-en.png)](https://github.com/seallar-labs/design-system/releases/download/v0.9.0/seallar-design-system-preview-0.9.0.zip)

[Download the preview ZIP](https://github.com/seallar-labs/design-system/releases/download/v0.9.0/seallar-design-system-preview-0.9.0.zip) and extract it. Open `index.html` to compare 24 badge examples or `preview.html` to see the same payment in both modes.

## Local Brand Studio

From a source checkout with Node.js 22 or newer, run `npm run build:site` and open `dist/index.html` in a modern browser. No development server or dependency install is needed. Keep the license and notice files in `dist/` with the page. The website source and bundled Pretendard font are outside the npm package.

Choose a preset or enter a brand color. Adjust light and dark colors separately, then check the text, button and status contrast pairs. The checker covers these pairs only. Inspect the actual UI before use. The browser keeps edits in memory. A local PNG, JPEG or WebP logo stays on the device. Settings JSON saves the name, font family, logo dimensions and two palettes. Select the image again after import. Font files are not exported.

Export CSS for a wrapper with `data-sds-theme="custom"` and `data-sds-mode="light"` or `"dark"`. Each mode also has a DTCG token download. The payment and A2UI examples are synthetic, read-only illustrations. They do not request signatures or execute transactions. The same license terms apply to downloads.

## Install

Install from the public npm registry. No GitHub credentials are required.

```sh
npm install --save-exact @seallar/design-system@0.9.0
```

The package is ESM with no runtime dependencies. It requires a browser that supports native dialogs. From a repository checkout, `node --test` validates the kit and `node scripts/preview.mjs` writes a local, self-contained `preview.html`. No server or external font is required.

## Render a sample

This example uses a bundler with raw HTML imports. Add an empty `<div id="payment"></div>` to the host page.

```js
import '@seallar/design-system/themes/scoped.css'
import '@seallar/design-system/kit/sds.css'
import { mountKit } from '@seallar/design-system'
import sample from '@seallar/design-system/kit/example.en.html?raw'

const host = document.getElementById('payment')
host.dataset.sdsTheme = 'pine'
host.dataset.sdsMode = 'light'
host.innerHTML = sample
const unmount = mountKit(host)
// Call unmount() before replacing or removing the host.
```

Only insert the trusted static example in this way. Never interpolate customer data or model output into HTML. Each host owns one card and dialog. The sample contains fictional data, uses the clipboard only on a copy click and makes no network or signing requests.

## Theme and data contracts

- Select `blue`, `yellow`, `pine`, `graphite` or `plum`. Apply `light` or `dark` per host. Omit the mode to follow the operating system. The scoped CSS allows different brands on one page.
- Use [manifest.json](https://github.com/seallar-labs/design-system/blob/v0.9.0/manifest.json) to find the ten DTCG token sets, color profiles, 20 icons and 60 illustrations. Logo dimensions are layout inputs. No customer logo or automatic theme compiler is included.
- Locales are `ko`, `en`, `ja`, `zh-CN` and `zh-TW`. Files in `a2ui/` contain read-only examples and a separate component-to-token mapping. The example surface ID is fixed. Supply unique IDs in a multi-surface host.
- Preserve amount strings, network IDs and addresses exactly. Only the trusted OnSeallar application handles transaction review, authorization and signing. The sample does not provide an approval interface or an A2UI renderer.

## Status badge

SDS defaults to a small (s), soft, text-only pill. Reserve strong emphasis for a single priority. Available sizes are xs, s, m and l. Labels wrap. Keep the full state in text even when adding an optional decorative icon. Distinguish block inclusion from final settlement. This is a label, with actions kept separate. Strong emphasis reverses the theme’s semantic text and surface pair.

```html
<div class="sds">
  <span class="sds-status" data-tone="pending" data-emphasis="soft" data-shape="pill" data-size="s">Awaiting approval</span>
</div>
```

Built-in and newly generated palettes separate pending status from the primary action. Explicit status colors in imported profiles still use the existing contrast checks. The generator never rewrites imported settings.

### Transfer outcomes

Pass the outcome already resolved by the product as `data-outcome`. [Transfer marks](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/transfer-marks.json) contain presentation only, with a tone, a 20 × 20 SVG path and an optional stroke. Always include the localized status alongside its decorative mark. A declined signature differs from a rejected request. An uncertain transfer or missing verification calls for attention. Only final settlement uses the success mark.

## Workspace header, bottom tabs and count badges

Import `mountWorkspaceHeader` from `@seallar/design-system/kit/navigation.mjs`. Load `@seallar/design-system/kit/navigation.css` after your theme. The header groups the organization and tenant selector, keeps notifications directly accessible and opens a separate account panel. Your app supplies the data, permissions and actions. Escape closes a panel and restores focus.

Run `node scripts/build-site.mjs` and open `dist/index.html#navigation`. See [the usage guide](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/navigation.md). Load the optional composition styles from `@seallar/design-system/kit/composition.css`.

[Opt-in liquid motion for host controls](https://github.com/seallar-labs/design-system/blob/v0.9.0/kit/motion.md)
