# SegmentedControl and Segment

Bind `createSegmented(createElement)` from `@seallar/design-system/kit/segmented.mjs` once. Load scoped tokens, controls.css, motion.css and segmented.css. Mount the usual SDS motion controller once per surface.

```tsx
<SegmentedControl aria-label={labels.clock}>
  <Segment aria-pressed={!utc} onClick={() => setUtc(false)}>{labels.local}</Segment>
  <Segment aria-pressed={utc} onClick={() => setUtc(true)}>UTC</Segment>
</SegmentedControl>
```

Use direct Segment children with exactly one pressed choice. The caller owns labels, disabled state, selection and data. Provide an accessible group name. Keep each button reachable with Tab and support native activation with Enter and Space. Use a select for a long menu and FilterChip for removable criteria.

Two or three direct choices share an equal-width rail. For wrapping groups, select `variant="line"` and supply only the responsive column layout. Other counts fall back to line automatically. Allow at least 44 CSS pixels per column plus outer padding. Keep the full label visible. Selection follows aria-pressed even with motion off, with RTL, or when forced colors hide the decorative fill.
