# Seallar Design System

**Seallar Labs** · [한국어](https://github.com/seallar-labs/design-system/blob/v0.1.1/README.ko.md) · [npm](https://www.npmjs.com/package/@seallar/design-system) · [Releases](https://github.com/seallar-labs/design-system/releases)

Build a read-only payment view with scoped light and dark themes. Compare a transfer summary with its exact amount, network and recipient address in the detail dialog. The package includes 20 icons, 60 illustrations, DTCG tokens and A2UI examples in five languages.

**License.** Anyone can download and inspect the package and try the included examples locally. Integrating SDS into a product or service requires a written OnSeallar white-label agreement. Read the [license](https://github.com/seallar-labs/design-system/blob/v0.1.1/LICENSE) and [component notices](https://github.com/seallar-labs/design-system/blob/v0.1.1/NOTICES.txt).

[![The same read-only payment in light and dark modes](https://raw.githubusercontent.com/seallar-labs/design-system/v0.1.1/docs/preview-en.png)](https://github.com/seallar-labs/design-system/releases/download/v0.1.1/seallar-design-system-preview-0.1.1.zip)

## Install

Install from the public npm registry. No GitHub credentials are required.

```sh
npm install --save-exact @seallar/design-system@0.1.1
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
- Use [manifest.json](manifest.json) to find the ten DTCG token sets, color profiles, 20 icons and 60 illustrations. Logo dimensions are layout inputs. No customer logo or automatic theme compiler is included.
- Locales are `ko`, `en`, `ja`, `zh-CN` and `zh-TW`. Files in `a2ui/` contain read-only examples and a separate component-to-token mapping. The example surface ID is fixed. Supply unique IDs in a multi-surface host.
- Preserve amount strings, network IDs and addresses exactly. Only the trusted OnSeallar application handles transaction review, authorization and signing. The sample does not provide an approval interface or an A2UI renderer.
