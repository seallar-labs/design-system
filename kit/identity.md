# Wallet addresses and asset marks

Load the active SDS theme with kit/controls.css and kit/identity.css. Bind once at module scope with the host's React 19 runtime.

```tsx
import { createElement } from "react";
import { createIdentity } from "@seallar/design-system/kit/identity.mjs";
const { AddressText, CopyAddressButton, AssetMark } = createIdentity(createElement);

// Use a unique id per row. Pass one original value to both components.
<AddressText id={id} value={address} />
<CopyAddressButton addressId={id} value={address} label={copyLabel} onCopy={copyExact} />
<AssetMark asset="usdc" network="base-sepolia" size="large" />
```

AddressText keeps every character and its original case. CSS separates four-digit groups for 20-byte EVM addresses. Other values remain intact. The tile is decorative and collisions are possible. Compare the whole address with a trusted source, including the middle. Show differing characters explicitly when two addresses are available. Never infer ownership, allowlist membership or approval from an icon.

Use similarAddresses with an authorized single-network directory. It flags differing EVM addresses with matching first and last four hex digits, ignoring letter case. It returns lowercase keys for comparison. Never use its output to rewrite an address or to decide permissions.

Only show a copy action where the host permits it. Report success after the exact string is written. If clipboard access fails, select the complete value and offer manual copy. Avoid copying on row selection. Never offer this for private material.

The asset artwork is drawn locally. Use trusted chain identity and token contracts, or a known native asset, to select the artwork. Pass unknown for unresolved assets. Always display asset, network and testnet context as text. No remote images, symbol lookup, wallet reads or transaction actions are included. The marks do not imply endorsement.

### WalletAddress copy modes

Use WalletAddress from createIdentity for a complete public address. Pass one original value, a unique id, a localized label and an onCopy(value) callback. The host owns clipboard policy, errors and confirmation. Use feedback for an inline manual-copy fallback. Preserve keyboard focus. Do not place interactive modes inside buttons, links, radio labels or other actions.

| copyMode | Use | Feedback |
| --- | --- | --- |
| icon (default) | Standalone and approval details | The address and adjacent button operate the same control. Set copied after success. |
| tap | Dense rows with amounts or actions beside them | The complete address is the button. Call showToast from kit/toast.mjs after a successful write. |
| none | Comparisons, choices, enclosing actions | Plain AddressText with no button or callback. |

Without a label, id or callback the component stays read-only. The optional field supports boolean data attributes for a host wrapper in icon mode. Screens must not interpret copied as verified.

### Displaying differences and copy feedback

Use `lookalikeDifferences(directory)` before searching a single authorized directory. Pass the result of `.get(address.toLowerCase())` as `highlight` to AddressText. Positions are offsets in the original 42-character string including the prefix. For a group of three or more, all entries highlight each varying position. For an explicit pair, pass the offsets computed from the two disclosed addresses. Explain the variation with text too. Do not compare across tenants or reveal a hidden address.

Set `copied` only after a successful copy. Keep a polite status message available to assistive technology without moving the layout. Clear success after `copyFeedbackMs` (1.5 seconds), on replacement or unmount. A failed copy must never show the checkmark. Respect motion preferences and explicit clipboard denials.

### Multi-network public identifiers

Set `family="solana"` explicitly from the trusted network to group base58 public addresses. Case stays significant in the tile, grouping and comparison. Pass the same family to `lookalikeDifferences(values, "solana")` and use the exact original value for lookup. This display hint does not validate a mint or derive an account. Label the owner and destination token account separately. Always show the full network identifier.

Use `AssetMark network="solana" asset="sol"` for a known native asset. An unrecognized SPL mint uses `asset="unknown"` with the Solana network mark. Compose these independently. Use `CopyIdentifierButton targetId={id}` with a visible exact public hash, localized label and the same copy contract as CopyAddressButton. Never copy approval codes or hidden content through this control.
