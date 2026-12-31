# Timeline

Load `kit/timeline.css` after the scoped theme and controls. Use `createTimeline(createElement)`
from `@seallar/design-system/kit/timeline.mjs`. The optional second argument assigns host
classes to the `day`, `mark`, `event` and `actor` slots.

```tsx
<TimelineList variant="record" aria-label={historyTitle}>
  {entries.map(entry => (
    <TimelineItem
      key={entry.id}
      label={entry.localizedEvent}
      day={entry.localDayWithOffset}
      showDay={entry.startsGroup}
      dateTime={entry.isoTimestamp}
      time={entry.localClock}
      actor={entry.actor ? <bdi dir="ltr">{entry.actor}</bdi> : systemLabel}
      inlineActor={!entry.actor}
      tone={entry.displayTone}
      glyph={entry.decorativePaths}
    >
      {entry.reason}
    </TimelineItem>
  ))}
</TimelineList>
```

- Keep validated source order, including repeated events. Hosts own grouping, timestamps,
  status resolution, translated labels, reasons, loading and recovery. Give the list a
  heading or accessible name. Set `showDay` at each date or offset change.
- `compact` (default) wraps the clock alongside the event. `record` aligns times and
  moves them above labels in narrow containers. Reserve `inlineActor` for short annotations.
- The optional 20×20 SVG contents are decorative. Always give an explicit event label.
  The neutral default never implies completion. Only a confirmed result may use
  `success`. Never infer an outcome from position, a signature or a submitted request.
