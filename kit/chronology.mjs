/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
// The host provides timestamps, clock readings and the observed stage. No timers,
// status inference, hidden retries, timezone guesses or optimistic completion.
export function createChronology(h) {
  function Timestamp({ at, locale, timeZone, format, children, ...props }) {
    const instant = new Date(at);
    let display = children;
    if (display == null && format === "review") {
      const day = new Intl.DateTimeFormat(locale, {
        year: "numeric", month: "2-digit", day: "2-digit", timeZone,
      }).format(instant);
      const clock = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
        timeZoneName: "shortOffset", timeZone,
      }).format(instant);
      display = [day, " ", h("span", { key: "clock", "data-sds-clock": "" }, clock)];
    }
    if (display == null) {
      display = new Intl.DateTimeFormat(locale, { ...format, timeZone }).format(instant);
    }
    return h("time", { ...props, dateTime: instant.toISOString(), "data-sds-timestamp": "" }, display);
  }

  function RelativeTime({ seconds, locale, display = "relative", ...props }) {
    if (!Number.isSafeInteger(seconds)) throw new RangeError("Expected whole seconds");
    if (display === "countdown") {
      if (seconds < 0) throw new RangeError("Negative countdown");
      const remaining = Math.floor(seconds / 60) + ":" + String(seconds % 60).padStart(2, "0");
      return h("time", {
        ...props, dateTime: "PT" + seconds + "S", dir: "ltr", "data-sds-relative": display,
      }, remaining);
    }
    const value = new Intl.RelativeTimeFormat(locale, { numeric: "auto" }).format(seconds, "second");
    return h("span", { ...props, "data-sds-relative": "relative" }, value);
  }

  function ProgressSteps({ mode, steps, current, state, ...props }) {
    // Parallel facts (e.g. network stage and ledger state) have independent
    // labels, outcomes and no single current step.
    if (mode === "parallel") {
      return h("dl", { ...props, "data-sds-progress": "parallel" },
        ...steps.map(({ id, label, value }) =>
          h("div", { key: id }, h("dt", null, label), h("dd", null, value))));
    }
    // A single location marker. Earlier positions are not evidence of success.
    return h("ol", { ...props, role: "list", "data-sds-progress": "ordered", "data-state": state },
      ...steps.map(({ id, label }) => h("li", {
        key: id, "aria-current": current === id ? "step" : undefined,
      }, label)));
  }
  return { Timestamp, RelativeTime, ProgressSteps };
}
