import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { mountKit } from "@seallar/design-system";

const pkg = "@seallar/design-system";
const url = (file) => import.meta.resolve(pkg + "/" + file);
const read = (file) => readFileSync(new URL(url(file)), "utf8");
const json = (file) => JSON.parse(read(file));
const metadata = json("package.json");
const manifest = json("manifest.json");
const { kit, themes, licensing, a2ui } = manifest;
const mapping = json(a2ui.mapping);

test("ESM entry point, declaration and manifest agree", () => {
  assert.equal(metadata.name, pkg);
  assert.equal(manifest.packageName, pkg);
  assert.equal(manifest.release, metadata.version);
  assert.deepEqual(Object.keys(themes).sort(), ["blue", "graphite", "pine", "plum", "yellow"]);
  assert.deepEqual(Object.keys(a2ui.messages).sort(), ["en", "ja", "ko", "zh-CN", "zh-TW"]);
  assert.equal(import.meta.resolve(pkg), url(kit.module));
  assert.equal(typeof mountKit, "function");
  assert.equal(metadata.exports["."].types, "./" + kit.types);
  assert.match(read(kit.types), /export declare function mountKit\(/);
});

test("Transfer marks cover named outcomes and never choose the transaction state", () => {
  const marks = json(kit.transferMarks);
  const tones = {
    pending: ["pending", "signing", "submitted", "included"],
    info: ["signed"],
    success: ["finalized"],
    danger: ["denied", "reverted"],
    warning: ["unknown", "unavailable", "uncertain", "unverified"],
    neutral: ["withdrawn", "expired", "invalidated", "rejected"],
  };
  assert.deepEqual(Object.keys(marks).sort(), Object.values(tones).flat().sort());
  for (const [tone, states] of Object.entries(tones)) {
    for (const name of states) {
      assert.equal(marks[name].tone, tone);
      assert.match(marks[name].path, /^[Mm][MmZzLlQqAaCcHhVvTtSs0-9., +\-]+$/);
      if ("stroke" in marks[name])
        assert.match(marks[name].stroke, /^[Mm][MmZzLlQqAaCcHhVvTtSs0-9., +\-]+$/);
    }
  }
  assert.notEqual(marks.denied.path, marks.rejected.path);
  assert.notEqual(marks.unavailable.path, marks.included.path);
});

test("Public distribution and white-label product terms stay aligned", () => {
  assert.equal(metadata.license, "SEE LICENSE IN LICENSE");
  assert.equal(metadata.publishConfig.access, "public");
  assert.equal(metadata.publishConfig.registry, "https://registry.npmjs.org/");
  assert.equal(licensing.distribution, "public");
  assert.match(read(licensing.terms), /written OnSeallar\s+white-label agreement/);
  assert.match(read(licensing.terms), /Anyone may access, download and inspect/);
  assert.equal(licensing.productUse, "OnSeallar white-label agreement required");
  assert.match(read(licensing.notices), /Copyright \(c\) 2026 OhMyWallet/);
  assert.doesNotMatch(JSON.stringify(manifest), /SDS Pro|LicenseRef-ODS|priorRights/);
  assert.deepEqual(metadata.files.slice().sort(), [
    "LICENSE", "NOTICES.txt", "README.ko.md", "a2ui/", "kit/", "manifest.json",
    "symbols/", "themes/", "tokens/",
  ]);
});

test("Every palette supplies six local illustrations per mode", () => {
  const paths = new Set();
  for (const theme of Object.keys(themes)) {
    for (const mode of ["light", "dark"]) {
      for (const role of kit.roles) {
        const path = kit.illustrations
          .replace("{theme}", theme)
          .replace("{mode}", mode)
          .replace("{role}", role);
        paths.add(path);
        const svg = read(path);
        assert.match(svg, /^<svg\b/);
        assert.match(svg, /OnSeallar white-label distribution/);
        assert.doesNotMatch(svg, /<script|<foreignObject|\son\w+=|href=["']https?:|SDS Pro/i);
      }
    }
  }
  assert.equal(paths.size, 60);
});

test("Kit icons and styles are self-contained", () => {
  assert.equal(new Set(kit.icons).size, 20);
  for (const icon of kit.icons) {
    const svg = read(icon);
    assert.match(icon, /^kit\/icons\/[\w-]+\.svg$/);
    assert.match(svg, /^<svg\b[^>]*\bviewBox=/);
    assert.doesNotMatch(svg, /<script|<foreignObject|\son\w+=|href=|url\(|SDS Pro/i);
  }
  assert.equal(read(kit.css), read(kit.compatibilityCss));
  assert.doesNotMatch(read(kit.css), /@import|url\(|@font-face/i);
  assert.doesNotMatch(read(kit.scoped), /:root/);
});

function resolveToken(tokens, path, seen = new Set()) {
  assert.ok(!seen.has(path), "Circular token reference at " + path);
  seen.add(path);
  const token = path.split(".").reduce((group, key) => group?.[key], tokens);
  assert.ok(token?.$value != null && token.$type, path);
  if (typeof token.$value !== "string") return token;
  const alias = token.$value.match(/^\{(.+)\}$/);
  assert.ok(alias, path);
  const source = resolveToken(tokens, alias[1], seen);
  assert.equal(source.$type, token.$type, path);
  return source;
}

function luminance(color) {
  assert.equal(color.colorSpace, "srgb");
  assert.equal(color.alpha, 1);
  const [r, g, b] = color.components.map((v) =>
    v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

for (const [name, theme] of Object.entries(themes)) {
  test(name + " resolves the A2UI mapping and keeps both palettes readable", () => {
    const profile = json(theme.profile);
    const scoped = read(kit.scoped);
    const host = '[data-sds-theme="' + name + '"]';
    assert.ok(scoped.includes(host + '[data-sds-mode="dark"]'));
    assert.ok(scoped.includes(host + ":not([data-sds-mode])"));
    const css = read(theme.css);
    for (const mode of ["light", "dark"]) {
      const tokens = json(theme[mode]);
      const value = (path) => resolveToken(tokens, path).$value;
      for (const group of Object.values(mapping)) {
        for (const path of Object.values(group)) value(path);
      }
      for (const size of ["width", "height"]) {
        assert.deepEqual(value("component.logo." + size), { value: profile.logo[size], unit: "px" });
      }
      const pending = value(mapping.status.color).components.map((v) => Math.round(v * 255));
      const hex = "#" + Buffer.from(pending).toString("hex");
      assert.equal(hex, profile[mode].pending.toLowerCase());
      assert.ok(css.includes("--pending: " + hex));
      for (const role of kit.roles) {
        const path = role === "action" ? "component.action" : "component.status." + role;
        const text = luminance(value(path + ".text"));
        const bg = luminance(value(path + ".background"));
        const ratio = (Math.max(text, bg) + 0.05) / (Math.min(text, bg) + 0.05);
        assert.ok(ratio >= 4.5, mode + " " + role + " contrast " + ratio);
      }
    }
  });
}

for (const [lang, file] of Object.entries(a2ui.messages)) {
  test(lang + " read-only A2UI values match the card and detail dialog", () => {
    const messages = json(file);
    assert.deepEqual(messages.map((m) => m.version), [a2ui.version, a2ui.version]);
    const [{ createSurface }, { updateComponents }] = messages;
    assert.equal(createSurface.surfaceId, updateComponents.surfaceId);
    assert.doesNotMatch(JSON.stringify(messages), /"(action|event|functionCall|url)"\s*:/);
    const [card, column, ...fields] = updateComponents.components;
    assert.equal(card.component, "Card");
    assert.equal(column.component, "Column");
    assert.equal(card.child, column.id);
    assert.deepEqual(column.children, fields.map((f) => f.id));
    assert.ok(fields.every((f) => f.component === "Text"));
    const data = Object.fromEntries(fields.map((f) => [f.id, f.text]));
    assert.equal(data.amount, "12.345678 USDC");
    assert.equal(data.payee, "Atlas Supply");
    assert.equal(data.network, "Base Sepolia · 84532");
    assert.equal(data.address, "0x" + "56".repeat(20));

    const html = read(kit.example.replace("{lang}", lang));
    assert.doesNotMatch(html, /<script|<iframe|<form|\son\w+=/i);
    const [summary, dialog] = html.split("<dialog");
    assert.ok(data.sample && summary.includes(data.sample));
    assert.equal(dialog.match(/<code\b[^>]*>([^<]+)<\/code>/)?.[1], data.address);
    for (const part of [summary, dialog]) {
      const amount = part.match(/<strong class="sds-amount"[^>]*>(.*?)<\/strong>/)?.[1];
      assert.equal(amount?.replace(/<[^>]*>/g, ""), data.amount);
      const badge = part.match(/<span class="sds-status"([^>]*)>([^<]+)<\/span>/);
      assert.ok(badge, "Text-only sample status");
      for (const field of ['data-tone="pending"', 'data-size="s"', 'data-shape="pill"', 'data-emphasis="soft"'])
        assert.ok(badge[1].includes(field), field);
      assert.equal(badge[2], data.status);
      for (const field of ["payee", "network", "status"]) {
        assert.ok(data[field] && part.includes(data[field]), field);
      }
    }
  });
}
