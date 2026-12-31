/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
// The host owns ordering, calendar boundaries, event labels and any outcome tone.
export function createTimeline(h, classes = {}) {
  function TimelineList({ variant = "compact", ...props }) {
    // Preserve list semantics in WebKit even when the native counters are hidden.
    return h("ol", { ...props, role: "list", "data-sds-timeline": variant });
  }
  function TimelineItem({
    label, day, showDay, dateTime, time, actor, inlineActor, glyph, tone = "neutral", children, ...props
  }) {
    return h("li", { ...props, "data-sds-timeline-item": tone },
      showDay && h("small", { className: classes.day, "data-sds-timeline-day": "" }, day),
      glyph ? h("svg", {
        className: classes.mark, "data-sds-timeline-mark": "", "data-tone": tone,
        "aria-hidden": true, focusable: "false", viewBox: "0 0 20 20", width: 18, height: 18,
      }, glyph) : h("span", { "data-sds-timeline-dot": "", "aria-hidden": true }),
      h("div", { className: classes.event, "data-sds-timeline-event": "" },
        h("strong", null, label), h("time", { dateTime, title: day }, time)),
      actor != null && h("small", {
        className: classes.actor, "data-sds-timeline-actor": inlineActor ? "inline" : "below",
      }, actor),
      children != null && h("div", { "data-sds-timeline-detail": "" }, children));
  }
  return { TimelineList, TimelineItem };
}
