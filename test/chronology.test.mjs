import { test } from "node:test";
import assert from "node:assert/strict";
import { createChronology } from "@seallar/design-system/kit/chronology.mjs";

const { Timestamp, RelativeTime, ProgressSteps } = createChronology(
  (tag, props, ...children) => ({ tag, props, children: children.flat() })
);
const text = node => typeof node === "string" ? node : node.children.map(text).join("");
test("review times preserve ISO, local date, midnight, seconds, and offset across a clock change", () => {
  const args = { format: "review", locale: "ko", timeZone: "America/New_York" };
  const first = Timestamp({ ...args, at: Date.parse("2026-11-01T05:01:02Z") });
  const second = Timestamp({ ...args, at: Date.parse("2026-11-01T06:01:02Z") });
  assert.match(text(first), /01:01:02 GMT-4$/);
  assert.match(text(second), /01:01:02 GMT-5$/);
  assert.equal(second.props.dateTime, "2026-11-01T06:01:02.000Z");
  for (const locale of ["en", "ko", "ja", "zh-CN", "zh-TW"]) {
    const at = Date.parse("2026-12-31T15:00:01Z");
    const time = Timestamp({ ...args, at, locale, timeZone: "Asia/Seoul" });
    assert.match(text(time), /2027.*00:00:01 GMT\+9$/);
    assert.equal(text(Timestamp({ locale, at, children: "2027-01-01 00:00:01 KST" })), "2027-01-01 00:00:01 KST");
  }
});
test("remaining seconds are supplied by the host and never updated or rounded here", () => {
  const render = seconds => RelativeTime({ locale: "ko", seconds, display: "countdown" });
  assert.equal(text(render(65)), "1:05");
  assert.equal(text(render(0)), "0:00");
  assert.equal(render(61).props.dateTime, "PT61S");
  assert.throws(() => render(-1), RangeError);
  assert.throws(() => render(0.25), RangeError);
  assert.equal(text(RelativeTime({ seconds: -12, locale: "en" })), "12 seconds ago");
});
test("the observation points to a step without inventing previous successes", () => {
  const steps = [{ id: "sign", label: "Sign" }, { id: "send", label: "Send" }];
  for (const state of ["denied", "unknown", "pending", "confirmed"]) {
    const view = ProgressSteps({ steps, state, current: "send", "aria-label": "Network" });
    assert.equal(view.tag, "ol");
    assert.equal(view.props["data-state"], state);
    assert.deepEqual(view.children.map(step => step.props["aria-current"]), [undefined, "step"]);
    assert.equal(text(view), "SignSend");
  }
  assert(!ProgressSteps({ steps, state: "unknown" }).children.some(item => item.props["aria-current"]));
});
test("parallel observations keep confirmed execution and unresolved ledger separate", () => {
  const view = ProgressSteps({ mode: "parallel", steps: [
    { id: "chain", label: "Network", value: "Confirmed" },
    { id: "book", label: "Ledger", value: "Unknown" },
  ] });
  assert.equal(view.tag, "dl");
  assert.deepEqual(view.children.map(text), ["NetworkConfirmed", "LedgerUnknown"]);
  assert.equal(view.props["data-state"], undefined);
  assert(!JSON.stringify(view).includes("aria-current"));
});
