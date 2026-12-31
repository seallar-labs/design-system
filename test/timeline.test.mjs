import assert from "node:assert/strict";
import test from "node:test";
import { createTimeline } from "@seallar/design-system/kit/timeline.mjs";

const h = (tag, props, ...children) => ({ tag, props, children });
const { TimelineList, TimelineItem } = createTimeline(h, { event: "timeline-event" });
const base = {
  day: "2026. 12. 30. GMT+9", dateTime: "2026-12-30T04:01:02.345Z",
  time: "13:01:02", label: "Awaiting confirmation",
};

test("A native ordered timeline preserves repeated events, host refs and explicit outcome tones", () => {
  const entries = ["pending", "pending", "warning", "danger"].map(tone =>
    TimelineItem({ ...base, tone, "data-event": tone }));
  const ref = {};
  const list = TimelineList({ ref, variant: "record", "aria-label": "History", children: entries });
  assert.equal(list.tag, "ol");
  assert.equal(list.props.role, "list");
  assert.equal(list.props.ref, ref);
  assert.equal(list.props["aria-label"], "History");
  assert.equal(list.props["data-sds-timeline"], "record");
  assert.equal(list.props.children, entries);
  assert.deepEqual(entries.map(row => row.props["data-sds-timeline-item"]), ["pending", "pending", "warning", "danger"]);
  assert.equal(entries.at(-1).props["data-event"], "danger");
  assert.equal(TimelineList({}).props["data-sds-timeline"], "compact");
  const row = TimelineItem(base);
  assert.equal(row.tag, "li");
  assert.equal(row.props["data-sds-timeline-item"], "neutral");
  assert.equal(row.children[0], undefined);
  assert.equal(row.children[1].props["aria-hidden"], true);
  assert.equal(row.children[1].tag, "span");
});

test("The visible clock, original instant, offset, actor and reason are independent slots", () => {
  const actor = h("bdi", { dir: "ltr" }, "reviewer@example.test");
  const reason = h("small", {}, "Incorrect reference");
  const glyph = h("path", {});
  const row = TimelineItem({ ...base, showDay: true, actor, children: reason, glyph, tone: "warning" });
  const [day, mark, event, by, detail] = row.children;
  assert.equal(day.children[0], base.day);
  assert.equal(mark.props["aria-hidden"], true);
  assert.equal(mark.props["data-tone"], "warning");
  assert.equal(mark.children[0], glyph);
  assert.equal(event.props.className, "timeline-event");
  assert.equal(event.children[0].children[0], base.label);
  const clock = event.children[1];
  assert.equal(clock.tag, "time");
  assert.deepEqual(clock.props, { dateTime: base.dateTime, title: base.day });
  assert.equal(clock.children[0], base.time);
  assert.equal(by.children[0], actor);
  assert.equal(detail.children[0], reason);
});
