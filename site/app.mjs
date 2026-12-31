/* global studio, library, artwork, compile, parseBrand, derive, contrastRatio, mountKit */
export function start(data) {
  mountFocus(document.body);
  const $ = (s, root = document) => root.querySelector(s);
  const all = (s, root = document) => [...root.querySelectorAll(s)];
  const escape = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c],
    );
  const paths = {
    sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0",
    night: "M20.8 14a9 9 0 1 1-10.9-11A8 8 0 0 0 20.8 14Z",
    split: "M12 3v18m-7-18h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2Zm11 5h1m-1 4h1m-1 4h1",
    export: "M12 3v12m-5-5 5 5 5-5M4 15v4q0 2 2 2h12q2 0 2-2v-4",
    import: "M12 15V3M7 8l5-5 5 5M4 15v4q0 2 2 2h12q2 0 2-2v-4",
    close: "m6 6 12 12M6 18 18 6",
    menu: "M3 6h18M3 12h18M3 18h18",
    drop: "m6 9 6 6 6-6",
    next: "m9 6 6 6-6 6",
    check: "m4 12 5 5L20 6",
    tune: "M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0m6 10a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
    reset: "M3 4v6h6M3 10a9 9 0 1 1 2 8",
    globe: "M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18",
    copy: "M9 8h10q2 0 2 2v9q0 2-2 2h-9q-2 0-2-2V10q0-2 1-2ZM4 16q-1 0-1-2V5q0-2 2-2h9q2 0 2 1",
    external: "M7 17 18 6M7 6h11v11",
    play: "M7 4v16l13-8Z",
    search: "M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6",
    pass: "M12 2 3 6v5q0 7 9 11 9-4 9-11V6ZM8 12l3 3 5-6",
    photo:
      "M5 3h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2V5q0-2 2-2Zm-2 14 5-5 4 4 4-5 5 6M11 8a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0",
  };
  const icon = (name) =>
    `<svg class="ui-icon" aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;
  const mark = `<svg class="seal" aria-hidden="true" viewBox="0 0 40 40"><rect width="40" height="40" rx="12" fill="var(--fill,#1765e7)"/><g fill="var(--on-fill,#fff)"><path d="M30.5 9H17.1a8.2 8.2 0 0 0-8.2 8.2v3.6l7-5.4c1-.8 2.1-1.2 3.4-1.2h4.5c1.2 0 2.1-.4 3-1.2zM9.5 31h13.4a8.2 8.2 0 0 0 8.2-8.2v-3.6l-7 5.4c-1 .8-2.1 1.2-3.4 1.2h-4.5c-1.2 0-2.4.4-3 1.2zM10 23.5 18 17.4c.7-.5 1.4-.8 2.4-.8H30l-8 6.1c-.7.5-1.4.8-2.4.8z"/></g></svg>`;
  const locales = {
    ko: "한국어",
    en: "English",
    ja: "日本語",
    "zh-CN": "简体中文",
    "zh-TW": "繁體中文",
  };
  const pages = ["studio", "foundation", "components", "icons", "patterns", "a2ui", "developers"];
  const root = document.documentElement,
    main = $("#main"),
    sheet = $("#sheet");
  const phone = matchMedia("(max-width: 1000px)");
  const presets = Object.keys(data.profiles);
  const roles = ["pending", "info", "warning", "success", "danger"];
  const modes = ["light", "dark"];
  const state = {
    lang: "ko",
    theme: "blue",
    profile: structuredClone(data.profiles.blue),
    name: "OnSeallar",
    font: "Pretendard",
    logo: "",
    role: "pending",
    mode: "light",
    compare: !phone.matches,
    night: matchMedia("(prefers-color-scheme: dark)").matches,
  };
  let t,
    page,
    clearPage = () => {},
    release = [],
    timer;
  const update = (profile) => {
    state.compiled = compile(profile, data.templates);
    state.profile = profile;
  };
  update(state.profile);
  function toast(text) {
    const area = sheet.open ? $(".feedback", sheet) : $("#toast");
    clearTimeout(timer);
    area.textContent = text;
    timer = setTimeout(() => (area.textContent = ""), 2800);
  }
  async function copy(value) {
    try {
      await navigator.clipboard.writeText(value);
      toast(t.copied);
    } catch {
      showSheet(
        t.copy,
        `<p>${t.copyError}</p><textarea class="field" readonly rows="4">${escape(value)}</textarea>`,
      );
      $("textarea", sheet).select();
    }
  }
  function showSheet(title, content) {
    if (sheet.open) sheet.close();
    sheet.innerHTML = `<header><h2 id="sheet-name">${title}</h2><button aria-label="${t.close}" id="dismiss">${icon("close")}</button></header><div class="body">${content}</div><div class="feedback" role="status"></div>`;
    $("#dismiss").onclick = () => sheet.close();
    sheet.showModal();
    sheet.scrollTop = 0;
  }
  sheet.onclick = (e) => {
    if (e.target === sheet && !sheet.matches(":hover")) sheet.close();
  };
  function download(name, value, type = "application/json") {
    const text = typeof value === "string" ? value : JSON.stringify(value, null, 2) + "\n";
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([text], { type }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  }
  function fileButton(id, label, detail = "") {
    return `<button class="file-row" data-file="${id}"><span>${label}${detail ? "<small>" + detail + "</small>" : ""}</span>${icon("export")}</button>`;
  }
  const fontStack = () =>
    state.font === "system" ? "system-ui" : '"' + state.font + '", system-ui';
  function exportSheet() {
    let settings;
    try {
      settings = parseBrand(JSON.stringify({
        version: 1, name: state.name, font: state.font, profile: state.profile,
      }));
    } catch {
      toast(t.nameError);
      return;
    }
    showSheet(
      t.export,
      `<p>${t.saving}</p>${fileButton("json", t.settings, "JSON")}${fileButton("css", t.css, "CSS · " + t.light + " / " + t.dark)}${modes.map((m) => fileButton(m, "DTCG · " + t[m], "2025.10 JSON")).join("")}${fileButton("schema", "AI · JSON Schema", "sds-brand.v1.schema.json")}${fileButton("terms", t.licenseLink, "LICENSE")}`,
    );
    const rules = (m) =>
      '[data-sds-theme="custom"][data-sds-mode="' +
      m +
      '"] {\n  color-scheme: ' +
      m +
      ";\n  --brand-font: " +
      fontStack() +
      ";\n" +
      Object.entries(state.compiled[m].vars)
        .map(([k, v]) => "  " + k + ": " + v + ";")
        .join("\n") +
      "\n}\n";
    for (const b of all("[data-file]", sheet))
      b.onclick = () => {
        const f = b.dataset.file;
        if (f === "schema") return download("sds-brand.v1.schema.json", data.brandSchema);
        if (f === "terms") return download("LICENSE", data.license, "text/plain");
        if (f === "json") return download("sds-brand.json", settings);
        if (f === "css")
          return download(
            "sds-custom.css",
            modes.map(rules).join("\n") +
              '\n[data-sds-theme="custom"] :is(.sds,.sds button),.sds[data-sds-theme="custom"] { font-family: var(--brand-font), sans-serif; }\n',
            "text/css",
          );
        download("sds-" + f + ".tokens.json", state.compiled[f].tokens);
      };
  }
  const tab = (action, label, on, svg = "") =>
    `<button type="button" ${action} aria-pressed="${on}">${svg ? icon(svg) : ""}${label}</button>`;
  function setTheme(host, m, spec = state.compiled[m]) {
    for (const [key, value] of Object.entries(spec.vars)) host.style.setProperty(key, value);
    host.style.colorScheme = m;
    host.style.setProperty("--brand-font", fontStack());
  }
  function illustration(key, m) {
    return artwork(data.symbols[key], key, state.compiled[m].vars);
  }
  const src = (key, m) =>
    "data:image/svg+xml;charset=utf-8," + encodeURIComponent(illustration(key, m));
  function renderStamp(el) {
    // A missing local logo should never assign another company's mark.
    const initials = !state.logo && state.name !== "OnSeallar";
    el.classList.toggle("initial", initials);
    if (initials) {
      el.setAttribute("aria-hidden", "true");
      el.textContent = Array.from(state.name.toUpperCase())[0];
      return;
    }
    el.removeAttribute("aria-hidden");
    el.innerHTML = mark;
    if (state.logo) {
      const img = document.createElement("img");
      img.alt = "";
      img.src = state.logo;
      el.replaceChildren(img);
    }
  }
  function fillCard(root, m, role = "pending", brand = false) {
    setTheme(root, m);
    const status = $(".sds-card .sds-status", root);
    status.dataset.tone = role;
    status.textContent = t[role];
    if (!brand) return;
    const meta = $(".sds-meta", root);
    meta.innerHTML = '<span class="stamp"></span><b dir="auto"></b>';
    renderStamp($(".stamp", meta));
    $("b", meta).textContent = state.name;
    const emblem = $(".sds-emblem", root);
    const img = document.createElement("img");
    img.alt = "";
    img.src = src(role === "pending" ? "action" : role, m);
    emblem.replaceChildren(img);
  }
  function card(host, m, role = "pending", brand = false) {
    host.innerHTML = data.cards[state.lang]; // Bundled, audited kit template only.
    fillCard(host, m, role, brand);
    release.push(mountKit(host));
  }
  function clearCards() {
    for (const unmount of release) unmount();
    release = [];
  }
  const modeTabs = (withBoth = false) =>
    `<div class="segments" aria-label="${t.chooseMode}">${[...modes, ...(withBoth && !phone.matches ? ["both"] : [])].map((m) => tab('data-mode="' + m + '"', t[m], m === (withBoth && state.compare && !phone.matches ? "both" : state.mode), { light: "sun", dark: "night", both: "split" }[m])).join("")}</div>`;
  function render() {
    clearPage();
    clearCards();
    if (sheet.open) sheet.close();
    t = data.copy[state.lang];
    root.lang = state.lang;
    root.dataset.scheme = state.night ? "night" : "day";
    page = location.hash.slice(1) || (location.pathname.endsWith("/badges.html") ? "badges" : "studio");
    if (page !== "motion" && page !== "navigation" && page !== "badges" && !pages.includes(page)) page = "studio";
    const title = (k) => (k === "badges" ? t.badgeLab : k === "a2ui" ? "A2UI" : t[k]);
    const nav = pages
      .map((k) => `<a href="#${k}" ${k === page || (k === "components" && ["badges", "navigation", "motion"].includes(page)) ? 'aria-current="page"' : ""}>${title(k)}</a>`)
      .join("");
    document.title = title(page) + " · Seallar Design System";
    $("#top").innerHTML =
      `<div class="nav-bar"><a class="identity" href="#studio" aria-label="Seallar Design System">${mark}<strong>SDS</strong></a><nav>${nav}</nav>
      <div class="utilities"><button class="small-icon" id="night" aria-label="${t.mode}" aria-pressed="${state.night}">${icon(state.night ? "sun" : "night")}</button>
      <label class="lang" data-sds-focus-proxy>${icon("globe")}<span>${locales[state.lang]}</span>${icon("drop")}<select aria-label="${t.language}" id="language">${Object.entries(
        locales,
      )
        .map(
          ([key, label]) =>
            '<option value="' +
            key +
            '" ' +
            (key === state.lang ? "selected" : "") +
            ">" +
            label +
            "</option>",
        )
        .join("")}</select></label>
      <button class="small-icon" id="menu" aria-label="${t.menu}">${icon("menu")}</button></div></div>`;
    $("#menu").onclick = () => {
      showSheet(t.menu, "<nav>" + nav + "</nav>");
      for (const a of all("a", sheet)) a.onclick = () => sheet.close();
    };
    $("#language").onchange = (e) => {
      state.lang = e.target.value;
      render();
      $("#language").focus();
    };
    $("#night").onclick = () => {
      state.night = !state.night;
      root.dataset.scheme = state.night ? "night" : "day";
      $("#night").setAttribute("aria-pressed", state.night);
      $("#night").innerHTML = icon(state.night ? "sun" : "night");
    };
    $("#end").innerHTML =
      `<span>Seallar Design System <b>v${data.manifest.release}</b></span><div><a href="https://github.com/seallar-labs/design-system" rel="noopener" target="_blank">GitHub ${icon("external")}</a><a href="https://www.npmjs.com/package/@seallar/design-system" rel="noopener" target="_blank">npm ${icon("external")}</a><button id="license">${t.licenseLink}</button></div>`;
    $("#license").onclick = () =>
      showSheet(
        t.licenseLink,
        "<p>" +
          t.terms +
          "</p><pre>" +
          escape(data.license + "\n" + data.notices + "\n" + data.ofl) +
          "</pre>",
      );
    const ctx = {
      $,
      all,
      main,
      t,
      state,
      page,
      tab,
      modes,
      roles,
      phone,
      presets,
      update,
      render,
      modeTabs,
      data,
      mark,
      icon,
      escape,
      copy,
      toast,
      card,
      clearCards,
      setTheme,
      fillCard,
      showSheet,
      sheet,
      src,
      illustration,
      renderStamp,
      download,
      exportSheet,
      derive,
      contrastRatio,
    };
    clearPage = (page === "studio" ? studio(ctx) : library(ctx)) || (() => {});
  }
  phone.addEventListener("change", () => {
    state.compare = !phone.matches;
    if (!sheet.open) render();
  });
  window.addEventListener("hashchange", () => {
    render();
    window.scrollTo(0, 0);
    main.focus({ preventScroll: true });
  });
  render();
}
