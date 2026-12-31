/*! Seallar Design System · OnSeallar white-label terms. See LICENSE and NOTICES.txt. */
export function countBadge(count) {
  if (count == null || count === 0) return null;
  if (!Number.isSafeInteger(count) || count < 0) throw new RangeError("Invalid badge count");
  return { text: count > 99 ? "99+" : String(count), exact: String(count), wide: count >= 10 };
}

export function setCountBadge(anchor, count) {
  const value = countBadge(count);
  const previous = anchor.querySelector(":scope > .sds-count");
  if (!value) {
    previous?.remove();
    return;
  }
  const span = () => anchor.ownerDocument.createElement("span");
  const badge = previous ?? span();
  badge.className = "sds-count";
  badge.toggleAttribute("data-wide", value.wide);
  const visual = span();
  visual.setAttribute("aria-hidden", "true");
  visual.textContent = value.text;
  const exact = span();
  exact.className = "sds-count-exact";
  exact.textContent = value.exact;
  badge.replaceChildren(visual, exact);
  if (!previous) anchor.append(badge);
}

// No router, click interception or source of permissions. Only follow the host's aria-current.
export function mountBottomTabs(nav) {
  const doc = nav.ownerDocument;
  const win = doc.defaultView;
  const motion = win.matchMedia("(prefers-reduced-motion: no-preference) and (forced-colors: none)");
  let previous, proxy;
  const clear = (tab) => {
    if (!tab) return;
    tab.removeAttribute("data-sds-glide");
    for (const key of ["x", "y", "width", "height", "center", "bottom", "size", "block"])
      tab.style.removeProperty("--sds-dock-" + key);
  };
  function place(tab) {
    if (previous?.tab !== tab) clear(previous?.tab);
    if (!tab) {
      previous = undefined;
      return;
    }
    const rail = nav.getBoundingClientRect();
    const { left, top, width, height } = tab.getBoundingClientRect();
    const x = left + width / 2 - rail.left;
    const y = top + height / 2 - rail.bottom;
    if (previous && previous.tab !== tab && motion.matches) {
      const values = {
        x: previous.x - x + "px", y: previous.y - y + "px",
        width: previous.width / width, height: previous.height / height,
        center: x + "px", bottom: rail.bottom - top - height + "px",
        size: width - 4 + "px", block: height + "px",
      };
      for (const [key, value] of Object.entries(values))
        tab.style.setProperty("--sds-dock-" + key, String(value));
      tab.setAttribute("data-sds-glide", "");
    }
    previous = { tab, x, y, width, height };
  }
  function settle(event) {
    if (event.animationName === "sds-dock-glide" && event.target === previous?.tab)
      clear(event.target);
  }
  function layout() {
    const tabs = Array.from(nav.querySelectorAll(":scope > .sds-tab"));
    const more = tabs.find((item) => item.hasAttribute("data-sds-more"));
    const focused = doc.activeElement;
    nav.removeAttribute("data-sds-compact");
    const visible = tabs.filter((tab) => tab.offsetWidth);
    // Folding is opt-in. Without an accessible overflow destination keep every link.
    if ((!nav.dataset.layout || nav.dataset.layout === "auto") &&
        more?.offsetWidth && !more.matches(':disabled,[aria-disabled="true"]') &&
        visible.some((item) => item.hasAttribute("data-sds-secondary")) &&
        (visible.some((item) => item.offsetTop !== visible[0].offsetTop) ||
          nav.scrollWidth > nav.clientWidth + 1)) {
      nav.setAttribute("data-sds-compact", "");
      if (tabs.includes(focused) && !focused.offsetWidth) more.focus({ preventScroll: true });
    }
    const current = visible.find((item) => item.getAttribute("aria-current") === "page");
    const next = current && !current.offsetWidth && more?.offsetWidth ? more : null;
    if (proxy && proxy !== next && proxy.getAttribute("aria-current") === "true") proxy.removeAttribute("aria-current");
    proxy = next;
    if (proxy && !proxy.hasAttribute("aria-current")) proxy.setAttribute("aria-current", "true");
    place(proxy || current);
  }
  const changes = new win.MutationObserver(layout);
  changes.observe(nav, {
    childList: true, subtree: true, characterData: true, attributes: true,
    attributeFilter: ["aria-current", "data-layout", "data-sds-secondary", "data-sds-more",
      "data-wide", "hidden", "disabled", "aria-disabled", "dir", "lang"],
  });
  // A change of row count changes the rail's own height. Measure in the next
  // frame so a compact layout never recursively resizes its observed target.
  let frame;
  const size = new win.ResizeObserver(() => {
    win.cancelAnimationFrame(frame);
    frame = win.requestAnimationFrame(layout);
  });
  size.observe(nav);
  doc.fonts?.addEventListener("loadingdone", layout);
  nav.addEventListener("animationend", settle);
  nav.addEventListener("animationcancel", settle);
  layout();
  return () => {
    changes.disconnect();
    size.disconnect();
    win.cancelAnimationFrame(frame);
    doc.fonts?.removeEventListener("loadingdone", layout);
    nav.removeEventListener("animationend", settle);
    nav.removeEventListener("animationcancel", settle);
    clear(previous?.tab);
    if (proxy?.getAttribute("aria-current") === "true") proxy.removeAttribute("aria-current");
    nav.removeAttribute("data-sds-compact");
  };
}

// Inline disclosures. The host owns the content, scope and all account actions.
export function mountWorkspaceHeader(root) {
  const panels = Array.from(root.children).filter((el) => el.hasAttribute("data-sds-panel"));
  const triggers = root.querySelectorAll(":scope > .sds-header-row > button[aria-controls][data-sds-toggle]");
  const pairs = Array.from(triggers, (trigger) => {
    const id = trigger.getAttribute("aria-controls");
    const targets = panels.filter((panel) => id && panel.id === id);
    if (targets.length !== 1) throw new Error("Missing or ambiguous header panel");
    return { trigger, panel: targets[0] };
  });
  if (new Set(pairs.map(({ panel }) => panel)).size !== pairs.length)
    throw new Error("Duplicate header control");

  let current;
  function show(next) {
    current = next;
    for (const pair of pairs) {
      pair.trigger.setAttribute("aria-expanded", String(pair === next));
      pair.panel.hidden = pair !== next;
    }
  }
  function toggle(event) {
    const next = pairs.find(({ trigger }) => trigger === event.currentTarget);
    show(current === next ? undefined : next);
  }
  function dismiss(event) {
    if (!current || event.key !== "Escape" || event.defaultPrevented || event.isComposing) return;
    event.preventDefault();
    const { trigger } = current;
    show();
    trigger.focus();
  }
  show();
  for (const { trigger } of pairs) trigger.addEventListener("click", toggle);
  root.addEventListener("keydown", dismiss);
  return () => {
    root.removeEventListener("keydown", dismiss);
    for (const { trigger } of pairs) trigger.removeEventListener("click", toggle);
    show();
  };
}

// One layout for all workspaces. React 19 runs the disposer returned by the
// stable ref when the header is replaced. Ordinary re-renders keep focus.
export function createWorkspaceHeader(h) {
  return function WorkspaceHeader({
    id, className, layout = "scope", logo, organization, tenant, scopeLabel,
    profileLabel, initial, bell, account, pickers,
  }) {
    const button = (kind, label, child) => h("button", {
      type: "button", className: "sds-header-" + kind, "data-sds-toggle": "",
      "aria-expanded": false, "aria-controls": id + "-" + kind, "aria-label": label,
    }, child);
    const panel = (kind, hidden, content) => h("div", {
      "data-sds-panel": "", id: id + "-" + kind, hidden,
    }, content);
    const scoped = layout !== "brand";
    return h("div", {
      key: id + "-" + layout, ref: mountWorkspaceHeader, "data-layout": layout,
      className: ["sds-workspace-header", className].filter(Boolean).join(" "),
    },
    h("div", { className: "sds-header-row" },
      h("div", { className: "sds-header-logo" }, logo),
      scoped && button("scope", scopeLabel, h("span", null,
        h("bdi", null, organization), h("bdi", null, tenant))),
      bell,
      button("profile", profileLabel, h("bdi", { "aria-hidden": true }, initial))),
    panel("profile", true, account), panel("scope", scoped, pickers));
  };
}
