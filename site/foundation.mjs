// All color and measurement values come from the active compiled DTCG profile.
export function foundation(ctx, host) {
  const { $, t, state, icon, escape, copy, setTheme } = ctx;
  const { vars, tokens } = state.compiled[state.mode];
  const entries = new Map();
  function collect(group, path = []) {
    for (const [key, item] of Object.entries(group)) {
      const keys = [...path, key];
      if (!("$value" in item)) {
        collect(item, keys);
        continue;
      }
      const [layer, name, level] = keys;
      const css =
        layer === "semantic"
          ? "--" + name
          : layer === "foundation"
            ? "--ods-" + name + "-" + level
            : "";
      const { $value: value, $type: type } = item;
      const alias = typeof value === "string" ? value.slice(1, -1) : "";
      entries.set(keys.join("."), { type, alias, css, value });
    }
  }
  collect(tokens);
  function resolve(item) {
    if (item.alias) return resolve(entries.get(item.alias));
    if (item.css) return vars[item.css];
    return item.value.value + item.value.unit;
  }
  const rows = [...entries].map(([path, item]) => {
    const value = resolve(item);
    const { type, alias, css } = item;
    const query = [path, type, css, alias, value].join(" ").toLowerCase();
    return { path, type, value, alias, css, query };
  });
  const names = { accent: t.primary, neutral: t.text };
  const families = Object.keys(tokens.foundation);
  const filters = {
    all: t.all,
    color: t.color,
    dimension: t.dimension,
    duration: "ms",
    shadow: t.shadow,
    alias: t.alias,
  };
  const label = (key) => names[key] || t[key];
  const types = ["xl", "lg", "md", "sm", "xs"];
  const space = [1, 2, 3, 4, 5, 6, 8];
  const radii = ["control", "card", "dialog"];

  host.innerHTML = `<div class="foundations">
    <section class="panel fd-colors">
      <div class="fd-heading"><h2>${t.color}</h2><button type="button" class="fd-seed"></button></div>
      <div class="fd-families" role="group" aria-label="${t.roles}">
        ${families.map((key) => `<button type="button" data-family="${key}"><i style="background:var(--ods-${key}-seed)"></i>${label(key)}</button>`).join("")}
      </div>
      <div class="fd-ramp"></div>
    </section>
    <div class="fd-specimens">
      <section class="panel fd-type">
        <h2>${t.type}</h2>
        <div class="fd-amount" dir="ltr">12.345678 <small>USDC</small></div>
        ${types.map((k) => `<div class="fd-size"><code>text-${k}</code><span style="font-size:var(--text-${k})">Aa 09</span><code>${vars["--text-" + k]}</code></div>`).join("")}
      </section>
      <section class="panel fd-details">
        <h2>${t.gap}</h2>
        <div class="fd-space">${space.map((n) => `<span><i style="height:var(--space-${n})"></i>${vars["--space-" + n]}</span>`).join("")}</div>
        <div class="fd-heading"><h3>${t.shadow}</h3><code>elevation</code></div>
        <div class="fd-radii">${radii.map((k) => `<span style="border-radius:var(--omw-ui-radius-${k})">${vars["--omw-ui-radius-" + k]}</span>`).join("")}</div>
        <div class="fd-heading"><h3>${t.icons}</h3><button type="button" class="fd-replay">${icon("play")}${t.replay}</button></div>
        <div class="fd-motion">${["feedback", "confirm"].map((k) => `<div><code>${k}</code><span style="--speed:var(--motion-${k})"><i></i></span><code>${vars["--motion-" + k]}</code></div>`).join("")}</div>
      </section>
    </div>
    <section class="panel fd-library">
      <div class="fd-heading"><h2>${t.tokens}</h2><output aria-live="polite"></output></div>
      <label class="fd-search">${icon("search")}<input class="field" type="search" placeholder="${t.search}" aria-label="${t.search}" spellcheck="false" autocomplete="off"></label>
      <div class="segments fd-filters" role="group" aria-label="${t.tokens}">
        ${Object.entries(filters)
          .map(([key, text]) => `<button type="button" data-filter="${key}">${text}</button>`)
          .join("")}
      </div>
      <div class="fd-results"></div>
    </section>
  </div>`;
  const root = $(".foundations", host);
  setTheme(root, state.mode);
  const seed = $(".fd-seed", root);
  const ramp = $(".fd-ramp", root);
  const search = $(".fd-search input", root);
  const results = $(".fd-results", root);
  function selectFamily(key) {
    root
      .querySelectorAll("[data-family]")
      .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.family === key)));
    const hex = vars["--ods-" + key + "-seed"];
    seed.dataset.value = hex;
    seed.setAttribute("aria-label", t.copy + " " + label(key) + " " + hex);
    seed.innerHTML = `<code>${hex}</code>${icon("copy")}`;
    ramp.innerHTML = Object.keys(tokens.foundation[key])
      .map((step) => {
        const value = vars["--ods-" + key + "-" + step];
        const title = escape([t.copy, label(key), step, value].join(" "));
        return `<button type="button" data-value="${value}" aria-label="${title}" title="${title}"><i style="background:${value}"></i><code>${step}</code></button>`;
      })
      .join("");
  }

  let filter = "all";
  function showTokens() {
    const term = search.value.toLowerCase().trim();
    const list = rows.filter(
      (row) =>
        row.query.includes(term) &&
        (filter === "all" || row.type === filter || (filter === "alias" && row.alias)),
    );
    root
      .querySelectorAll("[data-filter]")
      .forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
    $("output", root).textContent = list.length + " / " + rows.length;
    results.innerHTML =
      list
        .map(({ path, value, alias, type, css }) => {
          const detail = alias ? t.alias + " → " + alias : css;
          return `<button type="button" class="fd-token" data-value="${escape(value)}" aria-label="${escape([t.copy, path, detail, value].join(" "))}">
        <span><code>${escape(path)}</code>${detail ? "<small>" + escape(detail) + "</small>" : ""}</span>
        <span class="fd-value">${type === "color" ? '<i style="background:' + escape(value) + '"></i>' : ""}<code>${escape(value)}</code></span>${icon("copy")}
      </button>`;
        })
        .join("") || `<p role="status">${t.noResults}</p>`;
  }
  root.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;
    const { value, family, filter: selected } = button.dataset;
    if (value) copy(value);
    if (family) selectFamily(family);
    if (selected) {
      filter = selected;
      showTokens();
    }
    if (button.matches(".fd-replay")) {
      const track = $(".fd-motion", root);
      track.classList.remove("playing");
      void track.offsetWidth;
      track.classList.add("playing");
    }
  });
  search.addEventListener("input", showTokens);
  selectFamily("accent");
  showTokens();
}
