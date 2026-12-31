/* global motionLab, navigationLab, patterns, foundation, badgeLab, badgeMark */
export function library(ctx) {
  const {
    main,
    state: s,
    page,
    t,
    data,
    modeTabs,
    $,
    all,
    icon,
    card,
    tab,
    roles,
    escape: esc,
    copy,
    src,
    illustration,
    download,
    exportSheet,
    setTheme,
  } = ctx;
  if (page === "motion") return motionLab(ctx);
  if (page === "navigation") return navigationLab(ctx);
  if (page === "badges") return badgeLab(ctx);
  const m = s.mode;
  const intro = {
    foundation: t.tokenIntro,
    components: t.componentsIntro,
    icons: t.iconIntro,
    patterns: t.patternIntro,
    a2ui: t.a2uiIntro,
    developers: t.devIntro,
  };
  const code = (id, label, text) =>
    `<article class="panel code-panel"><div class="line"><h2>${label}</h2><button class="btn" data-code="${id}">${icon("copy")}${t.copy}</button></div><pre tabindex="0" class="code" id="${id}">${esc(text)}</pre></article>`;
  main.innerHTML = `<section class="intro"><div><h1>${page === "a2ui" ? "A2UI" : t[page]}</h1><p>${intro[page]}</p></div><div class="tools">${page === "developers" ? "" : modeTabs()}
    <button class="btn primary" id="export">${icon("export")}${t.export}</button></div></section><div id="library"></div>`;
  const host = $("#library");
  for (const b of all("[data-mode]"))
    b.onclick = () => {
      s.mode = b.dataset.mode;
      ctx.render();
      $('[data-mode="' + s.mode + '"]').focus({ preventScroll: true });
    };
  $("#export").onclick = exportSheet;
  if (page === "foundation") return foundation(ctx, host);
  if (page === "patterns" || page === "a2ui") return patterns(ctx, host);
  if (page === "components") {
    const outcomes = ["denied", "rejected", "uncertain", "included", "finalized"];
    const defaults = { size: "s", emphasis: "soft", icon: false, outcome: null };
    const badge = (s.badge ??= { ...defaults });
    const choices = (key, label, options) =>
      `<div class="segments" role="group" aria-label="${label}">${options
        .map(([value, name]) => tab(`data-option="${key}" value="${value}"`, name, badge[key] === value))
        .join("")}</div>`;
    host.innerHTML = `<a href="#motion" class="lab-link nav-lab-link">${t.motion}${icon("next")}</a><a href="#navigation" class="lab-link nav-lab-link">${t.navigation}${icon("next")}</a><div class="comp-layout"><div class="comp-stage"><div id="example"></div></div>
      <section class="panel">
        <div class="line badge-heading"><h2>${t.badge}</h2><a class="lab-link" href="#badges">${t.badgeLab}${icon("next")}</a><button type="button" id="badge-icon" aria-pressed="${badge.icon}">${icon("check")}${t.badgeIcon}</button></div>
        <div class="badge-states" id="variants" role="group" aria-label="${t.statusTitle}">${roles.map((k) => tab('data-state="' + k + '"', t[k], s.role === k)).join("")}</div>
        <div class="badge-options">
          ${choices("size", t.dimension, ["xs", "s", "m", "l"].map((key) => [key, key.toUpperCase()]))}
          ${choices("emphasis", t.emphasis, [["soft", t.soft], ["strong", t.strong]])}
        </div>
        <section class="outcome-picker" aria-labelledby="outcome-heading">
          <h3 id="outcome-heading">${t.transferBadges}</h3>
          <div class="badge-states" id="transfer-badges" role="group" aria-labelledby="outcome-heading">
            ${outcomes.map((key) => tab(`data-state="${key}"`, t[key], key === badge.outcome)).join("")}
          </div>
        </section>
        <h2>${t.buttons}</h2>
        <div id="controls" class="sds"><label class="sds-field">${t.amount}<input id="amount" readonly dir="ltr"></label>
        <div class="sds-pair"><button class="sds-button secondary" id="revert">${t.reset}</button><button class="sds-button" id="action">${t.details}</button></div>
        <button class="sds-toggle" role="switch" aria-checked="false" id="busy">${t.loading}<i></i></button></div>
        <h2>${t.states}</h2>
        <div class="segments wrap">${["empty", "loading", "error"].map((k) => tab('data-result="' + k + '"', t[k], k === "empty")).join("")}</div>
        <div class="sds" id="notice" role="status"></div>
      </section></div><details class="code-toggle"><summary>${t.viewCode}</summary>
        ${code("badge-markup", t.badge, "")}${code("markup", t.example, data.cards[s.lang])}</details>`;
    setTheme($(".comp-stage"), m);
    setTheme($("#variants"), m);
    setTheme($("#transfer-badges"), m);
    setTheme($("#controls"), m);
    setTheme($("#notice"), m);
    card($("#example"), m, s.role);
    $("#amount").value = $("#example .sds-card .sds-amount").textContent;
    const status = $("#example .sds-card .sds-status");
    const sample = document.createElement("template");
    sample.innerHTML = data.cards[s.lang];
    function paintBadge(node, key, selected) {
      const mark = outcomes.includes(key) ? data.transferMarks[key] : null;
      node.dataset.shape = "pill";
      node.dataset.size = badge.size;
      node.dataset.emphasis = selected ? badge.emphasis : "soft";
      node.dataset.tone = mark?.tone ?? key;
      if (mark) node.dataset.outcome = key;
      else delete node.dataset.outcome;
      node.replaceChildren();
      if (badge.icon) node.innerHTML = badgeMark(data, key, mark, esc);
      node.append(key === "success" ? t.badgeSuccess : t[key]);
    }
    function showBadge() {
      for (const b of all(".badge-options [data-option]"))
        b.setAttribute("aria-pressed", badge[b.dataset.option] === b.value);
      $("#badge-icon").setAttribute("aria-pressed", badge.icon);
      const selected = badge.outcome ?? s.role;
      paintBadge(status, selected, true);
      for (const option of all(".badge-states [data-state]")) {
        const key = option.dataset.state;
        option.setAttribute("aria-pressed", key === selected);
        const item = document.createElement("span");
        item.className = "sds-status";
        paintBadge(item, key, key === selected);
        const frame = document.createElement("span");
        frame.className = "sds";
        frame.append(item);
        option.replaceChildren(frame);
      }
      $("#badge-markup").textContent = `<span class="sds">\n  ${status.outerHTML}\n</span>`;
      for (const target of all(".sds-status", sample.content))
        target.replaceWith(status.cloneNode(true));
      $("#markup").textContent = sample.innerHTML;
    }
    showBadge();
    for (const b of all(".badge-options [data-option]"))
      b.onclick = () => {
        badge[b.dataset.option] = b.value;
        showBadge();
      };
    $("#badge-icon").onclick = () => {
      badge.icon = !badge.icon;
      showBadge();
    };
    for (const b of all(".badge-states [data-state]"))
      b.onclick = () => {
        const key = b.dataset.state;
        badge.outcome = outcomes.includes(key) ? key : null;
        if (!badge.outcome) s.role = key;
        showBadge();
      };
    const busy = $("#busy"),
      action = $("#action");
    function load(active) {
      busy.setAttribute("aria-checked", active);
      action.disabled = active;
      action.setAttribute("aria-busy", active);
      action.textContent = active ? t.working : t.details;
    }
    busy.onclick = () => load(!action.disabled);
    action.onclick = () => $("#example [data-preview]").click();
    $("#revert").onclick = () => {
      load(false);
      Object.assign(badge, defaults);
      $("[data-state=pending]").click();
      notice("empty");
    };
    const notice = (key) => {
      for (const b of all("[data-result]"))
        b.setAttribute("aria-pressed", key === b.dataset.result);
      const role = key === "error" ? "danger" : key === "loading" ? "pending" : "info";
      $("#notice").innerHTML =
        `<div class="sds-alert" data-tone="${role}">${data.icons[role]}<span>${t[key]}</span></div>`;
    };
    for (const b of all("[data-result]")) b.onclick = () => notice(b.dataset.result);
    notice("empty");
  }
  if (page === "icons") {
    host.innerHTML = `<a href="#motion" class="lab-link nav-lab-link">${t.motion}${icon("next")}</a><section class="panel gallery"><h2>${t.illustrations}</h2>
      <div class="art-grid">${data.manifest.kit.roles.map((k) => `<article><button data-replay="${k}" aria-label="${t[k]} · ${t.replay}"><img src="${src(k, m)}" alt=""><span>${t[k]}${icon("play")}</span></button><button data-save="${k}" aria-label="${t[k]} SVG ${t.download}">${icon("export")}</button></article>`).join("")}</div>
      <div class="line"><h2>${t.small}</h2><div class="segments">${[16, 20, 24].map((n) => tab('data-size="' + n + '"', n + "px", n === 20)).join("")}</div></div>
      <div class="glyph-grid">${Object.keys(data.icons)
        .map(
          (k) =>
            `<button data-glyph="${k}" title="${t.download} SVG"><span>${data.icons[k]}</span>${k}</button>`,
        )
        .join("")}</div>
      </section>`;
    const panel = $(".gallery");
    setTheme(panel, m);
    for (const b of all("[data-size]"))
      b.onclick = () => {
        for (const a of all("[data-size]")) a.setAttribute("aria-pressed", a === b);
        panel.style.setProperty("--glyph", b.dataset.size + "px");
      };
    for (const b of all("[data-replay]"))
      b.onclick = () => {
        const img = $("img", b);
        img.src = src(b.dataset.replay, m) + encodeURIComponent("<!--" + performance.now() + "-->");
      };
    for (const b of all("[data-save]"))
      b.onclick = () =>
        download(
          "sds-" + b.dataset.save + ".svg",
          illustration(b.dataset.save, m),
          "image/svg+xml",
        );
    for (const b of all("[data-glyph]"))
      b.onclick = () =>
        download("sds-" + b.dataset.glyph + ".svg", data.icons[b.dataset.glyph], "image/svg+xml");
  }
  if (page === "developers") {
    const pkg = data.manifest.packageName;
    const setup = `import '${pkg}/themes/scoped.css'
import '${pkg}/kit/sds.css'
import { mountKit } from '${pkg}'
import sample from '${pkg}/kit/example.${s.lang}.html?raw'

const host = document.getElementById('payment')
host.dataset.sdsTheme = '${s.theme}'
host.dataset.sdsMode = '${m}'
host.innerHTML = sample
const unmount = mountKit(host)`;
    host.innerHTML = `<div class="docs">${code("cmd", t.install, "npm install --save-exact " + pkg + "@" + data.manifest.release)}
      ${code("snippet", t.setup, setup.replace("import '" + pkg + "/themes/scoped.css'", s.theme === "custom" ? "import './sds-custom.css'" : "import '" + pkg + "/themes/scoped.css'"))}
      <p>${t.devHint}</p><div class="downloads">${["CSS", "JS", "HTML"].map((k) => `<button class="btn" data-output="${k}">${icon("export")}${k}</button>`).join("")}</div>
      <h2>${t.footer}</h2><p>${t.terms}</p><details><summary>${t.licenseLink}</summary><pre>${esc(data.license)}</pre></details>
      <details><summary>${t.notices}</summary><pre>${esc(data.notices + "\n" + data.ofl)}</pre></details></div>`;
    for (const b of all("[data-output]"))
      b.onclick = () => {
        if (b.dataset.output === "CSS") download("sds.css", data.kitCSS, "text/css");
        if (b.dataset.output === "JS") download("preview.mjs", data.runtime, "text/javascript");
        if (b.dataset.output === "HTML")
          download("example." + s.lang + ".html", data.cards[s.lang], "text/html");
      };
  }
  for (const b of all("[data-code]")) b.onclick = () => copy($("#" + b.dataset.code).textContent);
}
