/* global mountMotion, mountWorkspaceHeader, mountBottomTabs, setCountBadge, compile */
export function navigationLab(ctx) {
  const { $, all, main, data, t, state, presets, tab, icon, setTheme, escape: esc } = ctx;
  const model = (state.navigation ??= { page: "transfer", count: "3", layout: "auto", scale: "100" });
  if (model.source !== state.profile) {
    model.source = state.profile;
    model.theme = state.theme;
  }
  const destinations = { home: t.navHome, inbox: t.navInbox, assets: t.navAssets,
    transfer: t.navTransfer, menu: t.navMore };
  const glyph = (name) => `<span class="sds-count-anchor"${name === "inbox" ? " data-sds-counter" : ""}><svg aria-hidden="true"
    viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none"
    stroke-linejoin="round" stroke-linecap="round"><path d="${data.navigationIcons[name]}"/></svg></span>`;
  const choices = (field, title, options) =>
    `<fieldset><legend>${title}</legend><div class="lab-switch">${options.map(([key, text]) =>
      tab('data-nav-' + field + '="' + key + '"', text, model[field] === key)).join("")}</div></fieldset>`;
  const themes = presets.map((name, i) => [name, t.choices[i]]);
  if (state.theme === "custom") themes.unshift(["custom", state.name]);
  main.innerHTML = `<div class="lab nav-lab">
    <div class="lab-head"><div><h1>${t.navigation}</h1><p>${t.navHint}</p></div>
      <div class="lab-appearance">
        <label><i aria-hidden="true"></i><select id="nav-theme" aria-label="${t.choose}">
          ${themes.map(([key, label]) => `<option value="${key}" ${model.theme === key ? "selected" : ""}>${esc(label)}</option>`).join("")}
        </select>${icon("drop")}</label>${ctx.modeTabs()}
      </div>
    </div>
    <div class="nav-demo-grid">
      <section class="nav-demo" aria-label="${t.navSample}">
        <div class="nav-card sds">
          <div class="nav-top sds-workspace-header">
            <div class="sds-header-row">
              <span class="sds-header-logo" aria-hidden="true">S</span>
              <button type="button" class="sds-header-scope" data-sds-toggle aria-expanded="false" aria-controls="nav-scope">
                <span><bdi>Seallar Labs</bdi><bdi id="nav-current-team">${t.navAllTeams}</bdi></span>
              </button>
              <button type="button" id="nav-bell" class="sds-count-trigger">${glyph("bell")}<span class="sds-count-exact">${t.navBell}</span></button>
              <button type="button" class="sds-header-profile" data-sds-toggle aria-controls="nav-profile"
                aria-label="${t.navProfile}" aria-expanded="false"><bdi aria-hidden="true">S</bdi></button>
            </div>
            <div id="nav-scope" data-sds-panel hidden>
              <label>${t.navScope}
                <select><option>${t.navAllTeams}</option><option>${t.navTeam}</option></select>
              </label>
            </div>
            <div id="nav-profile" data-sds-panel hidden>${t.navProfile} · ${t.navRole} · ${t.navSample}</div>
          </div>
          <div class="nav-active"><span>${t.navPage}</span><strong role="status"></strong></div>
          <nav class="sds-bottom-tabs" aria-label="${t.navigation}" data-layout="${model.layout}">
            ${Object.entries(destinations).map(([id, label]) =>
              `<button type="button" class="sds-tab" data-page="${id}"
                ${id === model.page ? 'aria-current="page"' : ""}
                ${["home", "assets"].includes(id) ? "data-sds-secondary" : ""}
                ${id === "menu" ? 'data-sds-more aria-haspopup="dialog"' : ""}>
                ${glyph(id)}<span class="sds-tab-label">${label}</span>
              </button>`).join("")}
          </nav>
        </div>
      </section>
      <div class="nav-settings">
        ${choices("layout", t.navLayout, [["auto",t.navAuto],["labels",t.navAll],["icons",t.navIcons],["active",t.navActive]])}
        ${choices("count", t.navCounts, [["0","0"],["3","3 / 2"],["12","12"],["204","99+"]])}
        ${choices("scale", t.navSize, ["100","125","150","200"].map((key) => [key, key+"%"]))}
      </div>
    </div>
    <details class="code-toggle"><summary>${t.viewCode}</summary><pre tabindex="0" class="code"></pre></details>
    <a class="lab-link nav-lab-link" href="#badges">${t.badgeLab}${icon("next")}</a>
  </div>`;
  const nav = $(".nav-card .sds-bottom-tabs");
  const demo = $(".nav-demo");
  const bell = $("#nav-bell");
  function paint() {
    const name = $("#nav-theme").value;
    model.theme = name;
    const profile = name === state.theme ? state.profile : data.profiles[name];
    const spec = compile(profile, data.templates)[state.mode];
    setTheme(demo, state.mode, spec);
    $(".nav-lab .lab-appearance i").style.background = "var(--swatch)";
    $(".nav-lab").style.setProperty("--swatch", spec.vars["--omw-ui-primary-fill"]);
    for (const token of ["--text-xs", "--text-sm", "--text-md", "--text-lg"])
      demo.style.setProperty(token, "calc(" + spec.vars[token] + " * " + Number(model.scale) / 100 + ")");
    nav.dataset.layout = model.layout;
    const count = Number(model.count);
    setCountBadge($(".sds-count-anchor", bell), count);
    setCountBadge($('[data-page="inbox"] .sds-count-anchor', nav), count === 3 ? 2 : count);
    $(".nav-active strong").textContent = destinations[model.page];
    $(".nav-lab .code").textContent = [
      "import '@seallar/design-system/kit/navigation.css'",
      "import { mountWorkspaceHeader, mountBottomTabs, setCountBadge } from '@seallar/design-system/kit/navigation.mjs'",
      "",
      "import '@seallar/design-system/kit/motion.css'",
      "import { mountMotion } from '@seallar/design-system/kit/motion.mjs'",
      "const stopMotion = mountMotion(surface)",
      "const stopHeader = mountWorkspaceHeader(header)",
      "const stop = mountBottomTabs(nav)",
      "setCountBadge(bellIcon, " + count + ")",
      "setCountBadge(inboxIcon, " + (count === 3 ? 2 : count) + ")",
      "",
      "stop() // on unmount",
      "stopHeader()",
      "stopMotion()",
    ].join("\n");
  }
  function select(id) {
    model.page = id;
    for (const item of all("[data-page]", nav)) {
      if (item.dataset.page === id) item.setAttribute("aria-current", "page");
      else item.removeAttribute("aria-current");
    }
    $(".nav-active strong").textContent = destinations[id];
  }
  for (const item of all("[data-page]", nav)) {
    item.onclick = () => {
      if (!item.hasAttribute("data-sds-more")) return select(item.dataset.page);
      item.focus({ preventScroll: true });
      ctx.showSheet(t.navMore, Object.entries(destinations).filter(([key]) => key !== "menu")
        .map(([id, label]) => `<button class="btn" data-go="${id}">${label}</button>`).join(""));
      for (const link of all("[data-go]", ctx.sheet)) link.onclick = () => {
        ctx.sheet.close();
        select(link.dataset.go);
      };
    };
  }
  bell.onclick = () => {
    bell.focus({ preventScroll: true });
    ctx.showSheet(t.navBell, `<p>${t.navSample} · ${t.navBell} ${model.count}</p>`);
  };
  for (const field of ["layout", "count", "scale"]) {
    const group = all("[data-nav-" + field + "]");
    for (const button of group) button.onclick = () => {
      model[field] = button.getAttribute("data-nav-" + field);
      for (const other of group) other.setAttribute("aria-pressed", other === button);
      paint();
    };
  }
  $("#nav-theme").onchange = paint;
  for (const button of all(".nav-lab [data-mode]")) button.onclick = () => {
    state.mode = button.dataset.mode;
    for (const other of all(".nav-lab [data-mode]")) other.setAttribute("aria-pressed", other === button);
    paint();
  };
  paint();
  const team = $("#nav-scope select");
  team.onchange = () => { $("#nav-current-team").textContent = team.value; };
  const stopHeader = mountWorkspaceHeader($(".nav-top"));
  const stopTabs = mountBottomTabs(nav);
  const stopMotion = mountMotion($(".nav-lab"));
  return () => { stopMotion(); stopHeader(); stopTabs(); };
}
