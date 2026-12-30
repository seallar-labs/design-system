import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { badgeProfile, compile, contrastRatio, derive, parseBrand } from "../site/engine.mjs";

const read = (file) =>
  readFileSync(new URL("../" + file, import.meta.url), "utf8");
const json = (file) => JSON.parse(read(file));
const { themes } = json("manifest.json");
const modes = ["light", "dark"];
const templates = {
  light: json(themes.blue.light),
  dark: json(themes.blue.dark),
};

for (const [name, theme] of Object.entries(themes)) {
  test("Studio reproduces all " + name + " properties and tokens", () => {
    const preset = json(theme.profile);
    assert.deepEqual(badgeProfile(preset, "recommended"), preset);
    const result = compile(preset, templates);
    const blocks = read(theme.css).split(":root {").slice(1);
    assert.equal(blocks.length, 2);
    for (const [index, mode] of modes.entries()) {
      const declarations = [...blocks[index].matchAll(/(--[\w-]+): ([^;]+);/g)];
      const vars = Object.fromEntries(
        declarations.map(([, key, value]) => [key, value]),
      );
      assert.deepEqual(result[mode].vars, vars);
      assert.deepEqual(result[mode].tokens, json(theme[mode]));
    }
  });
}

test("Imported colors stay independent from newly generated defaults", () => {
  const profile = derive("#1765e7");
  profile.light.pending = "#235aca";
  profile.dark.pending = "#99beff";
  const snapshot = structuredClone(profile);
  const result = compile(profile, templates);
  for (const mode of modes) {
    assert.equal(result[mode].vars["--pending"], snapshot[mode].pending);
    assert.notEqual(badgeProfile(profile, "recommended")[mode].pending, snapshot[mode].pending);
  }
  assert.deepEqual(profile, snapshot);
});

test("Contrast uses unrounded sRGB values", () => {
  assert.equal(contrastRatio("#000000", "#FFFFFF"), 21);
  assert.equal(contrastRatio("#44bb99", "#44BB99"), 1);
  assert.ok(contrastRatio("#ffffff", "#777777") < 4.5);
  assert.ok(contrastRatio("#767676", "#ffffff") >= 4.5);
});

test("Badge comparisons keep the original document and button fixed across both modes", () => {
  const profiles = [
    ...Object.values(themes).map((theme) => json(theme.profile)),
    ...["#663acb", "#00ffff", "#fdfdfd", "#000000", "#e32a49"].map(derive),
  ];
  for (const source of profiles) {
    const saved = structuredClone(source);
    const original = badgeProfile(source, "current");
    const proposal = badgeProfile(source, "recommended");
    const matched = badgeProfile(source, "matched");
    const recommendation = compile(proposal, templates);
    const reference = compile(original, templates);
    assert.deepEqual(original, saved);
    assert.notEqual(original.light, source.light);
    assert.deepEqual(proposal.logo, saved.logo);
    for (const mode of modes) {
      assert.equal(matched[mode].pending, source[mode].accent);
      const v = recommendation[mode].vars;
      for (const key of ["--omw-ui-primary-fill", "--on-fill", "--omw-ui-surface", "--omw-ui-text"])
        assert.equal(v[key], reference[mode].vars[key]);
      assert.notEqual(v["--pending"], v["--omw-ui-primary-fill"]);
      for (const [fg, bg] of signals) assert.ok(contrastRatio(v[fg], v[bg]) >= 4.5);
    }
    assert.deepEqual(source, saved);
  }
  assert.throws(() => badgeProfile(profiles[0], "unsupported"));
});

const signals = [
  ["--info", "--info-bg"],
  ["--pending", "--pending-bg"],
  ["--warning", "--warning-bg"],
  ["--omw-ui-success", "--positive-bg"],
  ["--omw-ui-danger", "--omw-ui-danger-soft"],
];

test("Generated palettes adapt every status and keep text and controls readable", () => {
  const seeds = [
    "#000000",
    "#ffffff",
    "#777777",
    "#747474",
    "#ff0000",
    "#00ff00",
    "#0000ff",
    "#ffff00",
    "#ff00ff",
    "#00ffff",
    "#ffdb32",
    "#0A684C",
    "#d1245a",
    "#5030a0",
  ];
  for (const seed of seeds) {
    const profile = derive(seed);
    assert.equal(profile.light.accent, seed.toLowerCase());
    assert.deepEqual(badgeProfile(profile, "recommended"), profile);
    const result = compile(profile, templates);
    for (const mode of modes) {
      const { vars } = result[mode];
      const surface = vars["--omw-ui-surface"];
      assert.equal(
        new Set(signals.map(([text]) => vars[text])).size,
        signals.length,
      );
      for (const [text, bg] of signals) {
        assert.ok(
          contrastRatio(vars[text], vars[bg]) >= 4.5,
          seed + " " + mode + " " + text,
        );
      }
      assert.ok(contrastRatio(vars["--omw-ui-text"], surface) >= 7);
      assert.ok(contrastRatio(vars["--omw-ui-primary"], surface) >= 3);
      assert.ok(contrastRatio(vars["--field-border"], surface) >= 3);
      for (const fill of [
        "--omw-ui-primary-fill",
        "--omw-ui-primary-fill-hover",
      ]) {
        assert.ok(contrastRatio(vars["--on-fill"], vars[fill]) >= 4.5);
      }
    }
  }
  const blue = compile(derive("#175ee3"), templates);
  const gold = compile(derive("#ffdb32"), templates);
  for (const mode of modes) {
    for (const [key] of signals)
      assert.notEqual(blue[mode].vars[key], gold[mode].vars[key]);
  }
});

test("Logo bounds are preserved without changing input templates or profiles", () => {
  const profile = derive("#067f63");
  profile.logo = { width: 180, height: 20 };
  const snapshot = structuredClone({ profile, templates });
  const result = compile(profile, templates);
  for (const mode of modes) {
    assert.equal(result[mode].vars["--logo-width"], "180px");
    assert.equal(result[mode].tokens.semantic["logo-height"].$value.value, 20);
  }
  result.light.tokens.component.logo.height.$value = "changed";
  assert.deepEqual({ profile, templates }, snapshot);
});

test("Malformed fields, executable values and unreadable canvases are rejected", () => {
  for (const color of [
    "#fff",
    "#012345ff",
    "red",
    "#ffffff; display:none",
    123,
    null,
  ]) {
    assert.throws(() => derive(color));
    assert.throws(() => contrastRatio("#444444", color));
  }
  for (const update of [
    (p) => {
      p.logo.width = 181;
    },
    (p) => {
      p.logo.height = 57;
    },
    (p) => {
      p.logo.width = 19;
    },
    (p) => {
      p.logo.height = 23.5;
    },
    (p) => {
      p.light.ink = "#ffffff";
    },
    (p) => {
      p.dark.background = "#ffffff";
    },
    (p) => {
      p.light.surface = "#000000";
    },
    (p) => {
      p.dark.pending = "var(--ink)";
    },
    (p) => {
      delete p.light.warning;
    },
    (p) => {
      p.light.extra = "#121212";
    },
    (p) => {
      p.logo = [];
    },
  ]) {
    const profile = derive("#975388");
    update(profile);
    assert.throws(() => compile(profile, templates));
  }
  const profile = derive("#2751cc");
  let accessed = false;
  Object.defineProperty(profile.light, "ink", {
    get() {
      accessed = true;
    },
  });
  assert.throws(() => compile(profile, templates));
  assert.equal(accessed, false);
});

test("AI input is limited to the studio envelope, never assets or commands", () => {
  const profile = json(themes.pine.profile);
  const validate = (doc) => compile(parseBrand(doc).profile, templates);
  const schema = json("site/brand-v1.schema.json");
  const base = { name: "Example", font: "Pretendard", version: 1, profile };
  assert.deepEqual(Object.keys(base).sort(), schema.required.slice().sort());
  assert.deepEqual(
    Object.keys(profile.light).sort(),
    schema.$defs.palette.required.slice().sort(),
  );
  assert.doesNotThrow(() => validate(JSON.stringify(base)));
  for (const extra of [
    { role: "admin" },
    { amount: "1" },
    { assets: {} },
    { apply: true },
    { profile: { ...profile, dark: { ...profile.dark, ink: "#000000" } } },
    { font: "url(other)" },
    { name: "<a>" },
    { name: "https://example.test" },
    { profile: { ...profile, logo: { width: 200, height: 23 } } },
    { name: "a".repeat(43) },
    { version: 2 },
    { css: "body{}" },
  ]) {
    assert.throws(() => validate(JSON.stringify({ ...base, ...extra })));
  }
  assert.throws(() => validate("invalid"));
  assert.throws(() => validate(JSON.stringify(base).padEnd(32769)));
});
