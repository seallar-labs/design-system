# Time and observed progress

Load the active theme, controls.css and chronology.css. Bind `createChronology(createElement)` from `@seallar/design-system/kit/chronology.mjs` once per host runtime.

- **Timestamp** takes epoch milliseconds, a locale and an optional IANA timeZone. `format="review"` combines a localized date with 24-hour seconds and the local UTC offset. For a single clock, pass `format={{ timeStyle: "medium" }}`. Use children for exact host-specific KST, UTC or accounting text. The machine-readable instant stays ISO UTC. The host chooses timezone, grouping and any fallback for unavailable instants.
- **AlternateTime** adds a second, read-only local clock to a fixed business time. Pass the same epoch milliseconds, locale, localized label, viewer IANA timeZone and sourceOffsetMinutes east of UTC at that instant. Use precision="minute" for minute-only forms. Equal wall times, unknown zones and missing instants add no extra line. The time element retains the original ISO instant. `deviceTimeZone()` reads the browser zone and returns null outside a browser. Re-read on return to the page. Never derive a zone from language or a server clock.
- **RelativeTime** takes whole seconds provided by the host. A negative value describes elapsed time. For an authoritative nonnegative countdown use `display="countdown"` in the host's timer. It never starts a clock or changes an expiry. Keep exact timestamps available alongside relative labels.
- **ProgressSteps** takes a short sequence of unique IDs and localized labels. Use an inline-size container for narrow layouts. Supply the observed current ID and state (pending, unknown, denied or confirmed) with explicit text describing the result. A signed transaction is not a confirmed receipt. A missing current ID leaves the rail unmarked. The indicator does not infer earlier successes or announce updates by itself.
- For independently reported facts, such as execution and settlement, use `mode="parallel"` with an explicit value for every label. Place any live announcement on the containing status region once. Neither a sequence nor a synthesized status is appropriate here.

```tsx
const { Timestamp, RelativeTime, ProgressSteps } = createChronology(createElement);
<Timestamp at={observedAt} locale={locale} format="review" timeZone="Asia/Seoul" />
<RelativeTime seconds={remaining} locale={locale} display="countdown" />
<ProgressSteps aria-label={title} steps={steps} current={activeId} state={observation} />
<ProgressSteps mode="parallel" steps={[
  { id: "network", label: labels.network, value: networkBadge },
  { id: "ledger", label: labels.ledger, value: ledgerBadge },
]} />
```
