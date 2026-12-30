import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { artwork } from "../site/art.mjs";

const read = (path) => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const { themes, kit } = JSON.parse(read("manifest.json"));
const symbol = (role, theme = "blue", mode = "light") =>
  read(`symbols/${theme}/${mode}/${role}.svg`);

test("recoloring reproduces every shipped SVG including its motion and attribution", () => {
  let count = 0;
  for (const [theme, files] of Object.entries(themes)) {
    const css = read(files.css);
    const modes = [...css.matchAll(/:root\s*\{([^}]+)\}/g)];
    assert.equal(modes.length, 2);
    for (const [, rules] of modes) {
      const mode = rules.match(/color-scheme:\s*(light|dark);/)[1];
      const vars = Object.fromEntries(
        [...rules.matchAll(/(--ods-[\w-]+):\s*(#[\da-f]{6});/gi)].map(([, key, hex]) => [key, hex]),
      );
      for (const role of kit.roles) {
        const svg = artwork(symbol(role), role, vars);
        assert.equal(svg, symbol(role, theme, mode), `${theme} ${mode} ${role}`);
        assert.match(svg, /@media\(prefers-reduced-motion:no-preference\)/);
        count++;
      }
    }
  }
  assert.equal(count, 60);
});

test("partial palettes change only the requested gradient stops", () => {
  const svg = symbol("pending");
  const vars = {
    "--ods-pending-400": "#0bB7DE",
    "--ods-pending-800": '#123456" onload="alert(1)',
    "--ods-pending-900": "url(https://example.invalid/)",
    "--ods-pending-100": ["#123456"],
    "--ods-accent-400": "#000000",
  };
  // Level 400 is shared by the clock face and its edge.
  const light = read(themes.blue.css).split("}")[0];
  const color = light.match(/--ods-pending-400:\s*(#[\da-f]{6});/i)?.[1];
  assert.ok(color);
  const stop = `stop-color="${color}"`;
  assert.equal(svg.split(stop).length - 1, 2);
  const expected = svg.replaceAll(stop, 'stop-color="#0bB7DE"');
  assert.notEqual(expected, svg);
  assert.equal(artwork(svg, "pending", vars), expected);
  assert.equal(artwork(svg, "pending", {}), svg);
  assert.equal(artwork(svg, "unknown", vars), svg);
});
