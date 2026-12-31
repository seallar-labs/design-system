/* global compile, badgeProfile */
// The same kit markup is used for the catalogue, transaction card and dialog.
export function badgeMark(data, key, mark, esc) {
  if (!mark)
    return (
      data.icons[key] ??
      '<svg aria-hidden="true" viewBox="0 0 20 20"><circle cx="10" cy="10" r="7.5" fill="none" stroke="currentColor" stroke-width="2"/></svg>'
    );
  const cut = mark.stroke
    ? `<path d="${esc(mark.stroke)}" stroke="var(--state-bg)" stroke-width="2.05" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`
    : "";
  return `<svg class="sds-mark" aria-hidden="true" viewBox="0 0 20 20" width="20" height="20" fill="currentColor"><path d="${esc(mark.path)}"/>${cut}</svg>`;
}

export function badgeLab(ctx) {
  const { $, all, main, state: s, data, t, presets, tab, icon, card, setTheme, escape: esc } = ctx;
  const lab = (s.lab ??= {
    theme: s.theme,
    mode: s.mode,
    variant: "recommended",
    size: "s",
    emphasis: "soft",
    icon: false,
  });
  // Start from the active studio profile when re-entering the lab.
  if (lab.source !== s.profile) {
    lab.source = s.profile;
    lab.theme = s.theme;
    lab.variant = s.theme === "custom" ? "current" : "recommended";
  }
  const groups = [
    ["badgeQueue", ["badgeReview", "badgeOwn"]],
    ["badgeRole", ["neutral", "info", "pending", "success", "warning", "danger"]],
    ["badgeProcess", ["pending", "signing", "signed", "submitted", "included", "finalized"]],
    ["badgeCheck", ["unknown", "uncertain", "unavailable", "unverified"]],
    ["badgeClosed", ["denied", "rejected", "reverted", "withdrawn", "expired", "invalidated"]],
  ];
  const options = (field, label, pairs) =>
    `<div class="lab-switch" role="group" aria-label="${label}">${pairs
      .map(([key, text]) => tab(`data-lab-${field}="${key}"`, text, lab[field] === key))
      .join("")}</div>`;
  const names = presets.map((key, i) => [key, t.choices[i]]);
  if (s.theme === "custom") names.unshift(["custom", s.name]);
  const item = (key, outcome) => {
    const tone = outcome
      ? data.transferMarks[key].tone
      : ({ badgeReview: "pending", badgeOwn: "neutral" }[key] ?? key);
    const label = key === "success" ? t.badgeSuccess : t[key];
    return `<span class="sds-status" data-shape="pill" data-tone="${tone}" ${outcome ? `data-outcome="${key}"` : ""}>${esc(label)}</span>`;
  };
  main.innerHTML = `<div class="lab">
    <div class="lab-head"><div><h1>${t.badgeLab}</h1><p>${t.badgeNote}</p><a href="#navigation" class="lab-link nav-lab-link">${t.navigation}${icon("next")}</a></div>
      <div class="lab-appearance">
        <label><i aria-hidden="true"></i><select id="lab-theme" aria-label="${t.choose}">
          ${names.map(([key, label]) => `<option value="${key}" ${key === lab.theme ? "selected" : ""}>${esc(label)}</option>`).join("")}
        </select>${icon("drop")}</label>
        ${options("mode", t.chooseMode, [
          ["light", t.light],
          ["dark", t.dark],
        ])}
      </div>
    </div>
    <div class="lab-layout">
      <section class="lab-live" aria-label="${t.badgePreview}">
        ${options("variant", t.badgeAppearance, [
          ["recommended", t.badgeRecommended],
          ["matched", t.badgeMatched],
          ["current", t.badgeCurrent],
        ])}
        <div class="lab-scenes">
          <div class="lab-request sds">
            <div><span class="sds-meta">${t.badgeRequest}</span>${item("badgeReview")}</div>
            <strong>Lumen Works</strong>
            <button type="button" class="sds-button" id="lab-open" aria-haspopup="dialog">${t.badgeOpen}</button>
          </div>
          <div class="lab-example"></div>
        </div>
        <div class="lab-ratio" role="group" aria-live="polite"></div>
        <button class="lab-edit" type="button">${t.badgeApply}${icon("next")}</button>
      </section>
      <section class="lab-directory" aria-label="${t.badge}">
        <details id="lab-controls"><summary>${icon("tune")}<strong>${t.badgeVariant}</strong><span></span>${icon("drop")}</summary>
          <div>
            ${options(
              "size",
              t.dimension,
              ["xs", "s", "m", "l"].map((size) => [size, size.toUpperCase()]),
            )}
            ${options("emphasis", t.emphasis, [
              ["soft", t.soft],
              ["strong", t.strong],
            ])}
            ${tab('id="lab-icon"', t.badgeIcon, lab.icon, "check")}
          </div>
        </details>
        <div class="lab-catalog sds">${groups
          .map(
            ([heading, keys], i) =>
              `<section><h2>${t[heading]}</h2><div>${keys.map((key) => item(key, i >= 2)).join("")}</div></section>`,
          )
          .join("")}</div>
      </section>
    </div>
  </div>`;
  const example = $(".lab-example");
  card(example, lab.mode);
  const status = $(".sds-card .sds-status", example);
  status.dataset.outcome = "pending";
  status.dataset.shape = "pill";
  status.textContent = t.pending;
  const scene = $(".lab-scenes");
  const badges = all(".lab .sds-status").filter((el) => !el.closest("dialog"));
  for (const badge of badges) {
    const key = badge.dataset.outcome;
    badge.insertAdjacentHTML(
      "afterbegin",
      badgeMark(data, badge.dataset.tone, key && data.transferMarks[key], esc),
    );
  }
  let profile, vars, mode;
  function paintColors() {
    const source = lab.theme === s.theme ? s.profile : data.profiles[lab.theme];
    profile = badgeProfile(source, lab.variant);
    mode = compile(profile, data.templates)[lab.mode];
    vars = mode.vars;
    for (const area of [scene, example, $(".lab-catalog")]) setTheme(area, lab.mode, mode);
    $(".lab-appearance i").style.backgroundColor = vars["--omw-ui-primary-fill"];
    const ratio = (label, ink, bg) =>
      `<div><span>${label}</span><b>${ctx.contrastRatio(vars[ink], vars[bg]).toFixed(2)}:1</b></div>`;
    $(".lab-ratio").innerHTML =
      ratio(t.badgeReview, "--pending", "--pending-bg") +
      ratio(t.action, "--on-fill", "--omw-ui-primary-fill");
    $(".lab-ratio").setAttribute("aria-label", t.badgeTint);
  }
  function paintStyle() {
    for (const badge of badges) {
      badge.dataset.size = lab.size;
      badge.dataset.emphasis = lab.emphasis;
      $("svg", badge).style.display = lab.icon ? "" : "none";
    }
    $("#lab-controls summary span").textContent = [
      lab.size.toUpperCase(),
      t[lab.emphasis],
      lab.icon ? t.badgeIcon : t.badgeLabel,
    ].join(" · ");
    $("#lab-icon").setAttribute("aria-pressed", lab.icon);
  }
  for (const field of ["variant", "size", "emphasis", "mode"]) {
    const buttons = all("[data-lab-" + field + "]");
    for (const button of buttons)
      button.onclick = () => {
        lab[field] = button.getAttribute("data-lab-" + field);
        for (const other of buttons) other.setAttribute("aria-pressed", other === button);
        if (field === "variant" || field === "mode") paintColors();
        else paintStyle();
      };
  }
  $("#lab-theme").onchange = (e) => {
    lab.theme = e.target.value;
    paintColors();
  };
  $("#lab-icon").onclick = () => {
    lab.icon = !lab.icon;
    paintStyle();
  };
  $("#lab-open").onclick = () => {
    const swatch = (key) =>
      `<bdi class="lab-color"><i style="background:${vars[key]}"></i>${vars[key].toUpperCase()}</bdi>`;
    ctx.showSheet(
      t.badgeQueue,
      `<div class="lab-detail sds"><strong>Lumen Works</strong>
      ${$(".lab-request .sds-status").outerHTML}
      <dl><div><dt>${t.badgeReview}</dt><dd>${swatch("--pending")}${swatch("--pending-bg")}</dd></div>
      <div><dt>${t.action}</dt><dd>${swatch("--omw-ui-primary-fill")}</dd></div></dl></div>`,
    );
    setTheme($(".lab-detail"), lab.mode, mode);
  };
  $(".lab-edit").onclick = () => {
    ctx.update({ ...structuredClone(profile), logo: { ...s.profile.logo } });
    s.theme = "custom";
    s.mode = lab.mode;
    location.hash = "studio";
  };
  paintColors();
  paintStyle();
}
