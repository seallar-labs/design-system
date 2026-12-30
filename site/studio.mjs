export function studio(ctx) {
  const {
    $,
    all,
    main,
    t,
    state: s,
    icon,
    presets,
    modes,
    roles,
    tab,
    data,
    showSheet,
    sheet,
    fillCard,
    card,
    modeTabs,
    update,
    derive,
    contrastRatio,
    toast,
    exportSheet,
    renderStamp,
    phone,
  } = ctx;
  const init = s.profile;
  const paletteKeys = [
    "accent",
    "background",
    "surface",
    "ink",
    "pending",
    "info",
    "warning",
    "success",
    "danger",
  ];
  const label = (key) => t[{ accent: "primary", ink: "text" }[key] || key];
  const cssKeys = {
    accent: "--omw-ui-primary-fill",
    background: "--omw-ui-background",
    surface: "--omw-ui-surface",
    ink: "--omw-ui-text",
    pending: "--pending",
    info: "--info",
    warning: "--warning",
    success: "--omw-ui-success",
    danger: "--omw-ui-danger",
  };
  const bgKeys = {
    pending: "--pending-bg",
    info: "--info-bg",
    warning: "--warning-bg",
    success: "--positive-bg",
    danger: "--omw-ui-danger-soft",
  };
  const validHex = (value) => /^#[0-9a-f]{6}$/i.test(value);
  const presetsHtml = presets
    .map((name, i) => {
      const accent = data.profiles[name].light.accent;
      return `<button class="preset" data-preset="${name}" aria-label="${t.choices[i]}" title="${t.choices[i]}" style="--chip:${accent}"><i>${icon("check")}</i></button>`;
    })
    .join("");
  const duo = () => s.compare && !phone.matches;
  const pick = (id, heading, value) =>
    `<div class="hex"><label style="background:${value}"><input id="${id}-well" type="color" aria-label="${heading}" value="${value}"></label><input type="text" class="hextext" id="${id}" maxlength="7" aria-label="${heading} HEX" value="${value.toUpperCase()}" spellcheck="false" autocapitalize="characters"></div>`;
  main.innerHTML = `<section class="intro">
    <div><h1>${t.studio}</h1><p>${t.studioIntro}</p></div>
    <div class="tools"><button class="btn" id="load" title="${t.import}" aria-label="${t.import}">${icon("import")}<span>${t.import}</span></button><input hidden type="file" id="fileload" accept=".json,application/json">
    <button class="btn primary" id="export">${icon("export")}${t.export}</button></div>
    </section>
    <div class="studio">
      <aside id="config">
        <div class="palette">
          <div class="line"><h2>${t.primary}</h2><button id="reset" class="small-icon" aria-label="${t.restore}" title="${t.restore}">${icon("reset")}</button></div>
          <div class="seed">${pick("seed", t.primary, init.light.accent)}<button class="link" id="custom">${icon("tune")}${t.custom}</button></div>
          <details class="sample-presets"><summary>${t.preset}</summary><div class="swatches">${presetsHtml}</div></details>
          <div class="error" id="invalid" role="alert"></div>
        </div>
        <div class="setup">
          <div class="line"><h2>${t.brand}</h2><button id="mobile-reset" class="small-icon" aria-label="${t.restore}" title="${t.restore}">${icon("reset")}</button></div>
          <div class="brandrow"><button class="upl" aria-label="${t.logoAdd}" title="${t.logoAdd}" id="upload"><span class="stamp"></span><i>${icon("photo")}</i></button>
          <input type="file" id="logo-file" hidden accept="image/png,image/jpeg,image/webp">
          <label><span>${t.name}</span><input class="field" type="text" aria-label="${t.name}" id="name" maxlength="42" placeholder="OnSeallar" dir="auto"></label></div>
          <div class="line"><button id="add" class="link">${icon("import")}${t.logoAdd}</button><button class="link" id="remove">${t.remove}</button></div>
          <div class="dimensions"><span>${t.logo}</span><label><span>${t.width}</span><input type="number" id="width" min="20" max="180"></label><span>×</span><label><span>${t.height}</span><input type="number" id="height" min="20" max="56"></label></div>
          <label class="line"><span>${t.font}</span><select class="field" id="font"><option>Pretendard</option><option value="system">${t.system}</option><option>Georgia</option><option value="custom">${t.ownFont}</option></select></label>
          <div id="customfont" hidden><label>${t.fontTip}<input class="field" aria-label="${t.fontName}" id="font-name" placeholder="Arial"></label></div>
          <div class="error" role="alert" id="font-error"></div>
        </div>
        <div class="role-edit"><div class="line"><h2>${t.shade}</h2><button class="link" id="edit">${t.edit}${icon("next")}</button></div>
        <div id="signal-chips"></div></div>
        <button id="check" class="line">${icon("pass")}<span>${t.check}</span><strong id="minimum"></strong>${icon("next")}</button>
      </aside>
      <section class="canvas">
        <div class="stage-top"><h2>${t.previewTitle}</h2><div id="views"></div></div>
        <div class="samples">${modes.map((m) => `<div class="variant" data-side="${m}"><div class="mode-title">${icon(m === "light" ? "sun" : "night")}${t[m]}</div><div class="demo"></div></div>`).join("")}</div>
        <div class="simulation"><div id="status" aria-label="${t.statusTitle}"></div><p>${t.sampleHelp}</p></div>
      </section>
    </div>`;
  for (const m of modes) card($('[data-side="' + m + '"] .demo'), m, s.role, true);
  const minRatio = (mode) => {
    const v = s.compiled[mode].vars;
    return [
      [t.text, v["--omw-ui-text"], v["--omw-ui-surface"]],
      [t.onPrimary, v["--on-fill"], v["--omw-ui-primary-fill"]],
      ...roles.map((key) => [t[key], v[cssKeys[key]], v[bgKeys[key]]]),
    ].map(([key, fg, bg]) => [key, contrastRatio(fg, bg), fg, bg]);
  };
  const draw = () => {
    for (const m of modes) {
      const item = $('[data-side="' + m + '"]');
      item.hidden = !duo() && m !== s.mode;
      fillCard($(".demo", item), m, s.role, true);
    }
    const v = s.compiled[s.mode].vars;
    const signals = $("#signal-chips");
    signals.innerHTML = roles
      .map(
        (k) =>
          `<button title="${t[k]}" aria-label="${t[k]}" data-key="${k}" style="color:${v[cssKeys[k]]};background:${v[bgKeys[k]]}">${data.icons[k]}</button>`,
      )
      .join("");
    for (const b of all("[data-key]", signals)) b.onclick = () => editor(b.dataset.key);
    const checks = modes.flatMap(minRatio);
    $("#minimum").textContent = Math.min(...checks.map((x) => x[1])).toFixed(2) + ":1";
    $("#minimum").title = t.min;
    $("#upload").style.setProperty("--fill", s.profile.light.accent);
    $("#upload").style.setProperty("--on-fill", s.compiled.light.vars["--on-fill"]);
    renderStamp($("#upload .stamp"));
    $("#remove").hidden = !s.logo;
    for (const b of all(".preset"))
      b.setAttribute("aria-pressed", String(b.dataset.preset === s.theme));
    for (const b of all("[data-role]"))
      b.setAttribute("aria-pressed", String(b.dataset.role === s.role));
    $("#status").style.setProperty("--status-ink", s.compiled[s.mode].vars[cssKeys[s.role]]);
    $("#status").style.setProperty("--status-bg", s.compiled[s.mode].vars[bgKeys[s.role]]);
  };
  $("#status").innerHTML = roles
    .map((k) => tab('data-role="' + k + '"', data.icons[k] + t[k], s.role === k))
    .join("");
  for (const b of all("[data-role]"))
    b.onclick = () => {
      s.role = b.dataset.role;
      draw();
    };
  function setViews() {
    $("#views").innerHTML = modeTabs(true);
    for (const b of all("[data-mode]"))
      b.onclick = () => {
        const m = b.dataset.mode;
        s.compare = m === "both";
        if (!s.compare) s.mode = m;
        setViews();
        draw();
        $('[data-mode="' + m + '"]').focus({ preventScroll: true });
      };
  }
  function fresh() {
    const a = s.profile.light.accent;
    $("#seed").value = a.toUpperCase();
    $("#seed-well").value = a;
    $("#seed-well").parentElement.style.background = a;
    $("#name").value = s.name;
    for (const k of ["width", "height"]) $("#" + k).value = s.profile.logo[k];
    const custom = !["system", "Pretendard", "Georgia"].includes(s.font);
    $("#font").value = custom ? "custom" : s.font;
    $("#customfont").hidden = !custom;
    $("#font-name").value = custom ? s.font : "";
    $("#invalid").textContent = "";
    $("#font-error").textContent = "";
    $("#export").disabled = false;
    draw();
  }
  const bad = (msg) => {
    $("#invalid").textContent = msg;
    $("#export").disabled = true;
  };
  function setSeed(value) {
    if (!validHex(value)) return bad(t.hexError);
    const p = derive(value);
    p.logo = s.profile.logo;
    update(p);
    s.theme = "custom";
    fresh();
  }
  $("#seed").oninput = (e) => setSeed(e.target.value);
  $("#seed-well").oninput = (e) => setSeed(e.target.value);
  for (const b of all("[data-preset]"))
    b.onclick = () => {
      s.theme = b.dataset.preset;
      const p = structuredClone(data.profiles[s.theme]);
      p.logo = s.profile.logo;
      update(p);
      fresh();
    };
  const clearLogo = () => {
    if (s.logo) URL.revokeObjectURL(s.logo);
    s.logo = "";
  };
  const reset = () => {
    clearLogo();
    s.name = "OnSeallar";
    s.font = "Pretendard";
    s.role = "pending";
    s.theme = "blue";
    update(structuredClone(data.profiles.blue));
    fresh();
  };
  $("#reset").onclick = $("#mobile-reset").onclick = reset;
  $("#name").oninput = (e) => {
    s.name = e.target.value.trim() || "OnSeallar";
    draw();
  };
  $("#name").onblur = () => {
    $("#name").value = s.name;
  };
  for (const key of ["width", "height"]) {
    const field = $("#" + key);
    field.oninput = () => {
      if (field.validity.valid && field.value) {
        update({ ...s.profile, logo: { ...s.profile.logo, [key]: Number(field.value) } });
        draw();
      }
    };
    field.onblur = () => {
      field.value = s.profile.logo[key];
    };
  }
  $("#upload").onclick = $("#add").onclick = () => $("#logo-file").click();
  $("#remove").onclick = () => {
    clearLogo();
    draw();
  };
  $("#logo-file").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 2 * 1024 * 1024)
      return toast(t.imageError);
    const href = URL.createObjectURL(file);
    const img = new Image();
    img.src = href;
    try {
      await img.decode();
      if (img.naturalWidth * img.naturalHeight > 16777216) throw Error();
      clearLogo();
      s.logo = href;
      const width = Math.max(
        20,
        Math.min(180, Math.round((img.naturalWidth / img.naturalHeight) * s.profile.logo.height)),
      );
      update({ ...s.profile, logo: { ...s.profile.logo, width } });
      fresh();
      toast(t.local);
    } catch {
      URL.revokeObjectURL(href);
      toast(t.imageError);
    }
  };
  const safeFont = (name) => typeof name === "string" && /^[\p{L}\p{N} ._-]{1,56}$/u.test(name);
  $("#font").onchange = (e) => {
    $("#customfont").hidden = e.target.value !== "custom";
    $("#font-error").textContent = "";
    if (e.target.value === "custom") $("#font-name").focus();
    else {
      s.font = e.target.value;
      draw();
    }
  };
  $("#font-name").onchange = async (e) => {
    const name = e.target.value.trim();
    const err = $("#font-error");
    try {
      if (!safeFont(name)) throw Error();
      const trial = new FontFace("SDSFontTest", 'local("' + name + '")');
      await trial.load();
      s.font = name;
      err.textContent = "";
      draw();
    } catch {
      err.textContent = t.fontError;
    }
  };
  $("#load").onclick = () => $("#fileload").click();
  $("#fileload").onchange = async (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    try {
      if (file.size > 32768) throw Error();
      const cfg = parseBrand(await file.text(), true);
      update(cfg.profile);
      clearLogo();
      s.font = cfg.font;
      s.name = cfg.name;
      s.theme = "custom";
      fresh();
      const adjusted = modes.some((m) =>
        roles.some((key) => s.compiled[m].vars[cssKeys[key]] !== cfg.profile[m][key].toLowerCase()),
      );
      toast(adjusted ? t.changed : t.imported);
    } catch {
      toast(t.fileError);
    }
  };
  $("#export").onclick = exportSheet;
  $("#check").onclick = () =>
    showSheet(
      t.check,
      "<p>" +
        t.compare +
        "</p>" +
        modes
          .map(
            (m) =>
              "<h3>" +
              t[m] +
              "</h3>" +
              minRatio(m)
                .map(
                  ([key, value, fg, bg]) =>
                    `<div class="metric"><b style="color:${fg};background:${bg}">Aa</b><span>${key}</span><strong>${value.toFixed(2)}:1</strong></div>`,
                )
                .join(""),
          )
          .join(""),
    );
  function editor(focus) {
    let draft = structuredClone(s.profile),
      mode = s.mode;
    showSheet(t.custom, '<div id="editor"></div>');
    const area = $("#editor");
    function paint() {
      area.innerHTML = `<p>${t.autoIntro}</p><div class="auto">${pick("auto", t.primary, draft.light.accent)}<button class="btn" id="derive">${t.auto}</button></div>
      <div class="segments">${modes.map((m) => tab('data-edit="' + m + '"', t[m], m === mode)).join("")}</div>
      <div class="edits">${paletteKeys.map((k) => `<div class="line"><span>${label(k)}</span>${pick("role-" + k, label(k), draft[mode][k])}</div>`).join("")}</div>
      <div id="edit-foot"><div class="error" role="alert" id="editing-error"></div><div class="pair"><button id="cancel" class="btn">${t.cancel}</button><button id="apply" class="btn primary">${t.try}</button></div></div>`;
      for (const b of all("[data-edit]"))
        b.onclick = () => {
          mode = b.dataset.edit;
          paint();
          $('[data-edit="' + mode + '"]').focus({ preventScroll: true });
        };
      const error = $("#editing-error");
      const bind = (id, apply) => {
        const inp = $("#" + id),
          well = $("#" + id + "-well");
        const change = (target) => {
          const v = target.value;
          if (validHex(v)) {
            inp.value = v.toUpperCase();
            well.value = v;
            well.parentElement.style.background = v;
            apply(v);
          }
          const invalid = all(".hextext", area).some((n) => !validHex(n.value));
          error.textContent = invalid ? t.hexError : "";
          $("#apply").disabled = invalid;
          for (const btn of all("[data-edit]")) btn.disabled = invalid;
        };
        inp.oninput = () => change(inp);
        well.oninput = () => change(well);
      };
      bind("auto", (value) => {
        draft = { ...derive(value), logo: draft.logo };
        for (const k of paletteKeys) {
          const hex = draft[mode][k],
            field = $("#role-" + k),
            well = $("#role-" + k + "-well");
          field.value = hex.toUpperCase();
          well.value = hex;
          well.parentElement.style.background = hex;
        }
      });
      for (const k of paletteKeys)
        bind("role-" + k, (value) => {
          draft[mode][k] = value;
        });
      $("#derive").onclick = () => {
        if (!validHex($("#auto").value)) {
          error.textContent = t.hexError;
          return;
        }
        draft = { ...derive($("#auto").value), logo: draft.logo };
        paint();
        $("#role-accent").focus();
      };
      $("#cancel").onclick = () => sheet.close();
      $("#apply").onclick = () => {
        try {
          update(draft);
        } catch {
          error.textContent = t.invalid;
          return;
        }
        s.theme = "custom";
        s.mode = mode;
        sheet.close();
        setViews();
        fresh();
        if (!duo()) $(".canvas").scrollIntoView({ block: "nearest" });
        if (
          modes.some((m) =>
            roles.some((key) => s.compiled[m].vars[cssKeys[key]] !== draft[m][key].toLowerCase()),
          )
        )
          toast(t.changed);
      };
    }
    paint();
    if (focus) $("#role-" + focus).focus();
    else sheet.scrollTop = 0;
  }
  $("#edit").onclick = $("#custom").onclick = () => editor();
  // Keep DOM and keyboard order identical to the small-screen layout.
  const single = matchMedia("(max-width:760px)");
  function placeSample() {
    const canvas = $(".canvas");
    if (single.matches) $(".palette").after(canvas);
    else $("#config").after(canvas);
  }
  placeSample();
  single.addEventListener("change", placeSample);
  setViews();
  fresh();
  return () => single.removeEventListener("change", placeSample);
}
