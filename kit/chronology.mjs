/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
// A second reading of a known instant. No timezone is inferred from locale,
// server configuration, or the current offset (which may differ in summer).
function sameWallMinute(at, timeZone, sourceOffsetMinutes) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone, calendar: "gregory", numberingSystem: "latn", hourCycle: "h23",
    year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric",
  }).formatToParts(at);
  const wall = Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]));
  const source = new Date(at + sourceOffsetMinutes * 60000);
  return source.getUTCFullYear() === wall.year && source.getUTCMonth() + 1 === wall.month &&
    source.getUTCDate() === wall.day && source.getUTCHours() === wall.hour &&
    source.getUTCMinutes() === wall.minute;
}

export function deviceTimeZone() {
  if (typeof window === "undefined") return null;
  return new Intl.DateTimeFormat().resolvedOptions().timeZone || null;
}

// The host provides timestamps, clock readings and the observed stage. No timers,
// status inference, hidden retries, timezone guesses or optimistic completion.
export function createChronology(h) {
  function Timestamp({ at, locale, timeZone, format, children, ...props }) {
    const instant = new Date(at);
    let display = children;
    if (display == null && (format === "review" || format === "review-minute")) {
      const day = new Intl.DateTimeFormat(locale, {
        year: "numeric", month: "2-digit", day: "2-digit", timeZone,
      }).format(instant);
      const clock = new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit", minute: "2-digit", second: format === "review" ? "2-digit" : undefined, hourCycle: "h23",
        timeZoneName: "shortOffset", timeZone,
      }).format(instant);
      display = [day, " ", h("span", { key: "clock", "data-sds-clock": "" }, clock)];
    }
    if (display == null) {
      display = new Intl.DateTimeFormat(locale, { ...format, timeZone }).format(instant);
    }
    return h("time", { ...props, dateTime: instant.toISOString(), "data-sds-timestamp": "" }, display);
  }

  function AlternateTime({ at, locale, timeZone, label, sourceOffsetMinutes, precision = "second" }) {
    if (!timeZone || !Number.isFinite(at)) return null;
    try {
      if (sameWallMinute(at, timeZone, sourceOffsetMinutes)) return null;
      return h("span", { "data-sds-zone-time": "", title: timeZone },
        h("span", null, label), " ",
        Timestamp({ at, locale, timeZone, format: precision === "minute" ? "review-minute" : "review" }));
    } catch (error) {
      // Never substitute the host's zone for an unsupported destination.
      if (error instanceof RangeError) return null;
      throw error;
    }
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
  return { Timestamp, AlternateTime, RelativeTime, ProgressSteps };
}
