# Toast

Load kit/toast.css and the shared kit/motion.css in the active SDS theme. Call `showToast(anchor, localizedText, { durationMs: 1500 })` from kit/toast.mjs only after a short, non-critical action succeeds. The default is 1500 ms. Call the returned dismiss function on unmount. A newer notice replaces the previous one in the same document. A stale dismiss cannot remove the new message.

The anchor supplies its document and nearest open dialog, data-sds-toast-root or data-sds-interactive ancestor. Set --sds-toast-offset on the scope to the height of any fixed navigation. Keep the trigger and keyboard focus in place. A manual popover places the polite status above clipped content. Browsers without Popover use fixed positioning. Text is inserted literally. Do not include identifiers or sensitive values. Do not duplicate the announcement with another live region.

Use a persistent field error for a denied copy. Use the trusted review and status views for signatures, payments, failures and settlement. A toast never confirms a financial outcome.
