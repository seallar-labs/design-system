// Palette validation and OKLab ramps follow the existing white-label theme compiler.
const paletteKeys = [
  "accent",
  "background",
  "surface",
  "ink",
  "info",
  "pending",
  "warning",
  "success",
  "danger",
];

// Read only the expected data properties. No brand-supplied CSS names or expressions.
function fields(value, keys) {
  if (
    !value ||
    typeof value !== "object" ||
    Array.isArray(value) ||
    Reflect.ownKeys(value).length !== keys.length
  ) {
    throw new Error("Invalid theme fields");
  }
  const result = {};
  for (const key of keys) {
    const field = Object.getOwnPropertyDescriptor(value, key);
    if (!field || !("value" in field)) throw new Error("Missing theme field: " + key);
    result[key] = field.value;
  }
  return result;
}

function dimension(value, max) {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 20 || value > max)
    throw new Error("Invalid logo size");
  return value + "px";
}

function hex(value) {
  if (typeof value !== "string" || !/^#[0-9a-f]{6}$/i.test(value))
    throw new Error("Expected an opaque sRGB color in #RRGGBB");
  return value.toLowerCase();
}

const channels = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));

function mix(a, b, weight) {
  const end = channels(b);
  return (
    "#" +
    channels(a)
      .map((n, i) =>
        Math.round(n + (end[i] - n) * weight)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

function luminance(color) {
  const [r, g, b] = channels(color).map((n) => {
    const c = n / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// Test actual rounded colors on every surface where this role will be used.
function foreground(surfaces, ink) {
  const levels = surfaces.map(luminance);
  return (seed, minimum = 4.5) => {
    for (let step = 0; step <= 50; step++) {
      const color = mix(seed, ink, step / 50);
      const level = luminance(color);
      if (levels.every((bg) => contrast(bg, level) >= minimum)) return color;
    }
    throw new Error("Insufficient theme contrast");
  };
}

function palette(colors, dark) {
  const accent = hex(colors.accent);
  const surface = hex(colors.surface);
  const background = hex(colors.background);
  const ink = hex(colors.ink);
  // Disallow inverted canvas values and insufficient body contrast.
  for (const level of [luminance(surface), luminance(background)]) {
    if ((dark ? level > 0.035 : level < 0.88) || contrast(level, luminance(ink)) < 7)
      throw new Error("Invalid surface or ink contrast");
  }

  const white = "#ffffff";
  const black = "#000000";
  const whiteText = contrast(luminance(accent), 1) >= 4.5;
  const onFill = whiteText ? white : black;
  const hover = mix(accent, whiteText ? black : white, 0.12);
  const subtle = mix(surface, ink, 0.075);
  const raised = mix(surface, ink, 0.035);
  // Bright marks on a pale canvas need ink links, not yellow text on white.
  const brightOnLight = !dark && luminance(accent) > 0.5;
  const soft = mix(surface, accent, dark ? 0.105 : brightOnLight ? 0.23 : 0.07);
  const text = foreground([surface, background, subtle, raised, soft], ink);
  const rail = dark ? background : mix(ink, black, 0.15);
  const active = mix(rail, mix(accent, white, 0.35), 0.2);
  const railText = foreground([rail, active], white);
  // Each role has its own seed. The tint follows the tenant surface, and text
  // moves toward the chosen ink only as far as needed for legibility.
  function signal(seed, pairWithBrand = false) {
    const base = hex(seed);
    const tint =
      pairWithBrand && brightOnLight
        ? mix(surface, mix(accent, base, 0.08), 0.28)
        : mix(surface, base, dark ? 0.13 : 0.075);
    const label = foreground([surface, background, raised, tint], ink)(base);
    return { label, tint };
  }
  const info = signal(colors.info);
  const pending = signal(colors.pending, true);
  const warning = signal(colors.warning);
  const success = signal(colors.success);
  const danger = signal(colors.danger);
  return {
    "--info": info.label,
    "--info-bg": info.tint,
    "--pending": pending.label,
    "--pending-bg": pending.tint,
    "--warning": warning.label,
    "--warning-bg": warning.tint,
    "--omw-ui-success": success.label,
    "--positive-bg": success.tint,
    "--omw-ui-danger": danger.label,
    "--omw-ui-danger-soft": danger.tint,
    "--destructive-fill": danger.label,
    "--on-destructive": contrast(luminance(danger.label), 1) >= 4.5 ? white : black,
    "--omw-ui-background": background,
    "--omw-ui-surface": surface,
    "--omw-ui-text": ink,
    "--omw-ui-primary-fill": accent,
    "--omw-ui-primary-fill-hover": hover === accent ? mix(accent, onFill, 0.1) : hover,
    "--omw-ui-primary": text(brightOnLight ? ink : accent, 3),
    "--on-fill": onFill,
    "--omw-ui-link": text(brightOnLight ? ink : mix(accent, ink, 0.12)),
    "--omw-ui-primary-soft": soft,
    "--omw-ui-secondary": text(mix(surface, ink, dark ? 0.7 : 0.65)),
    "--omw-ui-subtle": subtle,
    "--omw-ui-border": mix(surface, ink, 0.11),
    "--surface-2": raised,
    "--field-border": text(mix(surface, ink, 0.45), 3),
    "--control-border": mix(surface, ink, 0.18),
    "--rail": rail,
    "--rail-line": mix(rail, white, 0.12),
    "--rail-active": active,
    "--rail-accent": railText(mix(accent, white, 0.48)),
    "--rail-icon": railText(mix(rail, white, 0.64)),
    "--rail-text": railText(mix(rail, white, 0.84)),
  };
}

// All brands share the same OKLab lightness stops. The exact seed lives outside
// the ramp so a bright brand accent never reverses the order of the swatches.
const stops = {
  50: 0.974,
  100: 0.937,
  200: 0.878,
  300: 0.799,
  400: 0.705,
  500: 0.612,
  600: 0.527,
  700: 0.446,
  800: 0.361,
  900: 0.283,
  950: 0.205,
};
const roles = ["accent", "neutral", "info", "pending", "warning", "success", "danger"];
const token = (components) => ({
  $type: "color",
  $value: { colorSpace: "srgb", components, alpha: 1 },
});

function chroma(rgb) {
  if (rgb.every((v) => v === rgb[0])) return [0, 0];
  const [r, g, b] = rgb.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  return [
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ];
}

function linearRgb(lightness, a, b) {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

function swatch(lightness, a, b) {
  // Soften both ends. If outside sRGB, reduce chroma along the same hue ray
  // instead of clipping individual channels and changing the hue.
  let low = 0;
  let high = Math.sqrt(4 * lightness * (1 - lightness));
  let scale = high;
  for (let i = 0; i < 14; i++) {
    const rgb = linearRgb(lightness, a * scale, b * scale);
    if (rgb.every((v) => v >= 0 && v <= 1)) {
      low = scale;
      if (scale === high) break;
    } else high = scale;
    scale = (low + high) / 2;
  }
  return token(
    linearRgb(lightness, a * low, b * low).map((v) => {
      const encoded = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055;
      return Math.round(255 * encoded) / 255;
    }),
  );
}

function foundation(palette) {
  const colors = {};
  for (const role of roles) {
    const hex = palette[role === "neutral" ? "ink" : role];
    if (typeof hex !== "string" || !/^#[0-9a-f]{6}$/i.test(hex))
      throw new Error("Invalid foundation seed for " + role);
    const rgb = channels(hex).map((v) => v / 255);
    const [a, b] = chroma(rgb);
    const ramp = { seed: token(rgb) };
    for (const [step, lightness] of Object.entries(stops)) {
      ramp[step] = swatch(lightness, a, b);
    }
    colors[role] = ramp;
  }
  return colors;
}

export function contrastRatio(hexA, hexB) {
  return contrast(luminance(hex(hexA)), luminance(hex(hexB)));
}

function cssColor({ components, alpha }) {
  const rgb = components.map((value) => Math.round(value * 255));
  if (alpha < 1) return "rgb(" + rgb.join(" ") + " / " + alpha + ")";
  return "#" + rgb.map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

// Keep the requested primary. Give the surrounding neutrals a little of its hue.
// Signal colors retain their own hue families, even for a red or green brand.
export function derive(accent) {
  const seed = hex(accent);
  const [a, b] = chroma(channels(seed).map((value) => value / 255));
  const shade = (lightness, tint = 1) => cssColor(swatch(lightness, a * tint, b * tint).$value);
  const level = luminance(seed);
  return badgeProfile({
    logo: { width: 32, height: 32 },
    light: {
      accent: seed,
      background: shade(0.968, 0.13),
      surface: "#ffffff",
      ink: shade(0.25, 0.14),
    },
    dark: {
      accent: shade(0.79 + 0.13 * level),
      background: shade(0.19, 0.06),
      surface: shade(0.245, 0.075),
      ink: shade(0.971, 0.1),
    },
  }, "recommended");
}

// Generate status seeds only for new palettes and explicit previews. Imported
// profiles go directly through compile(), retaining each supplied role.
export function badgeProfile(profile, variant) {
  if (variant === "current") return structuredClone(profile);
  if (variant !== "recommended" && variant !== "matched") throw Error("Unknown badge palette");
  const draft = structuredClone(profile);
  // Compare directions in OKLab's chromatic plane. Keep the two variants
  // identical except for the waiting signal, including on a custom dark theme.
  const direction = (value) => chroma(channels(hex(value)).map((x) => x / 255));
  for (const mode of ["light", "dark"]) {
    const p = draft[mode];
    const dark = mode === "dark";
    const adapt = (light, night) => mix(dark ? night : light, p.accent, 0.055);
    const [a, b] = direction(p.accent);
    const similarity = (value) => {
      const [x, y] = direction(value);
      return (a * x + b * y) / Math.hypot(x, y);
    };
    const iris = adapt("#693bd6", "#c1a8ff");
    const azure = adapt("#075bbf", "#85c4ff");
    let waiting = Math.hypot(a, b) < 0.035 || similarity(iris) < similarity(azure) ? iris : azure;
    // Yellow CTA themes already supply a warm tint in the light compiler.
    if (luminance(profile.light.accent) > 0.5 && (!dark || b > 0)) {
      waiting = adapt("#12459b", "#93bdff");
    }
    p.pending = variant === "matched" ? p.accent : waiting;
    p.info = adapt("#3d5775", "#acccec");
    p.success = adapt("#007654", "#60e2b3");
    p.warning = adapt("#b14400", "#ffb568");
    p.danger = adapt("#c32145", "#ff94ab");
  }
  return draft;
}

function measure({ value, unit }) {
  return value + unit;
}

function declaration({ $type, $value }) {
  if (typeof $value === "string") {
    const alias = /^\{semantic\.([\w-]+)\}$/.exec($value);
    if (!alias) throw new Error("Expected a semantic alias");
    return "var(--" + alias[1] + ")";
  }
  if ($type === "color") return cssColor($value);
  if ($type === "duration" || $type === "dimension") return measure($value);
  if ($type === "shadow") {
    const { offsetX, offsetY, blur, spread, color } = $value;
    return [offsetX, offsetY, blur, spread].map(measure).join(" ") + " " + cssColor(color);
  }
  throw new Error("Unsupported semantic token");
}

// Only the brand profile comes from the editor. The two trusted, bundled DTCG
// templates supply the component references, aliases, sizes and other constants.
function compileMode(colors, dark, size, template) {
  const overrides = { ...size, ...palette(colors, dark) };
  const tokens = {
    foundation: foundation(colors),
    semantic: structuredClone(template.semantic),
    component: structuredClone(template.component),
  };
  for (const [key, value] of Object.entries(overrides)) {
    const target = tokens.semantic[key.slice(2)];
    if (target?.$type === "color") {
      target.$value = token(channels(value).map((n) => n / 255)).$value;
    } else if (target?.$type === "dimension" && key.startsWith("--logo-")) {
      target.$value = { value: parseInt(value, 10), unit: "px" };
    } else {
      throw new Error("Unexpected template token " + key);
    }
  }
  const vars = {};
  for (const [key, item] of Object.entries(tokens.semantic)) {
    vars["--" + key] = declaration(item);
  }
  for (const [role, ramp] of Object.entries(tokens.foundation)) {
    for (const [level, item] of Object.entries(ramp)) {
      vars["--ods-" + role + "-" + level] = declaration(item);
    }
  }
  return { vars, tokens };
}

export function compile(profile, templates) {
  const theme = fields(profile, ["logo", "light", "dark"]);
  const logo = fields(theme.logo, ["width", "height"]);
  const size = {
    "--logo-width": dimension(logo.width, 180),
    "--logo-height": dimension(logo.height, 56),
  };
  return {
    light: compileMode(fields(theme.light, paletteKeys), false, size, templates.light),
    dark: compileMode(fields(theme.dark, paletteKeys), true, size, templates.dark),
  };
}

// Studio and host use the same versioned, data-only envelope. The palette
// compiler validates every dimension, color, alias and contrast constraint.
export function parseBrand(json, legacy = false) {
  if (typeof json !== "string" || new TextEncoder().encode(json).length > 32768)
    throw Error("Brand file too large");
  const value = JSON.parse(json);
  if (legacy && value && value.version === undefined)
    return { version: 1, name: "OnSeallar", font: "Pretendard", profile: value };
  const doc = fields(value, ["version", "name", "font", "profile"]);
  if (
    doc.version !== 1 ||
    typeof doc.name !== "string" ||
    !/^[\p{L}\p{M}\p{N} &._()'-]{1,42}$/u.test(doc.name) ||
    !doc.name.trim() ||
    typeof doc.font !== "string" ||
    !/^[\p{L}\p{N} ._-]{1,56}$/u.test(doc.font) ||
    !doc.font.trim()
  ) throw Error("Invalid brand settings");
  return { ...doc, name: doc.name.trim() };
}
