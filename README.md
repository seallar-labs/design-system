# Seallar Design System

**Private · OnSeallar white-label customers** · [한국어](README.ko.md)

One package contains the payment card, transaction detail dialog, theme tokens, small icons, illustrations and read-only A2UI examples. Use it only within the scope of your written OnSeallar white-label agreement. See [LICENSE](LICENSE) and [component notices](NOTICES.txt). Keep the package, repository and development previews private.

## Install

Use an account authorized for this package. Never put credentials in application code, a browser bundle or a committed configuration file.

```sh
npm install --save-exact @seallar/design-system@0.1.0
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

## Distribution

Use the approved private registry and a customer-specific read-only grant. Grant no source access by default. Never make the package public. A registry invitation or possession of a tarball alone does not authorize use.
