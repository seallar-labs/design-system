// Derive the opt-in CSS properties and keep the two legacy theme exports in sync.
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const file = name => new URL("../" + name, import.meta.url);
const read = name => readFileSync(file(name), "utf8").replaceAll("\r\n", "\n");
const manifest = JSON.parse(read("manifest.json"));
const { tokens, css } = manifest.kit.motion;
const { primitive, semantic } = JSON.parse(read(tokens));
const prop = (name) => "--sds-motion-" + name.replace(/[A-Z]/g, s => "-" + s.toLowerCase());
const values = [];
function value(type, v) {
  if (type === "cubicBezier") {
    assert(v.length === 4 && v.every(Number.isFinite) && v[0] >= 0 && v[0] <= 1 && v[2] >= 0 && v[2] <= 1);
    return "cubic-bezier(" + v.join(",") + ")";
  }
  if (type === "number") {
    assert(Number.isFinite(v) && v >= 0 && v <= 1.16);
    return String(v);
  }
  assert.equal(v.unit, { duration: "ms", dimension: "px" }[type]);
  assert(Number.isFinite(v.value) && v.value >= 0 && v.value <= (type === "duration" ? 550 : 56));
  return v.value + v.unit;
}
for (const [group, { $type, ...list }] of Object.entries(primitive))
  for (const [name, item] of Object.entries(list))
    values.push("  " + prop(group + "-" + name) + ": " + value($type, item.$value) + ";");
for (const [role, fields] of Object.entries(semantic)) {
  for (const [key, { $type, $value }] of Object.entries(fields)) {
    const [, group, name] = /^\{primitive\.(\w+)\.(\w+)\}$/.exec($value);
    assert.equal(primitive[group].$type, $type);
    assert(primitive[group][name]);
    values.push("  " + prop(role + "-" + key) + ": var(" + prop(group + "-" + name) + ");");
  }
}
const block = [
  "/* motion.tokens.json start */",
  ":where([data-sds-interactive], [data-sds-transition], [data-sds-bloom], [data-sds-tilt]) {",
  ...values, "}", "/* motion.tokens.json end */"
].join("\n");
function sync(path, output) {
  const current = read(path);
  if (current === output) return;
  if (!process.argv.includes("--write")) throw Error("Stale motion tokens in " + path);
  writeFileSync(file(path), output);
}
const source = read(css);
assert(source.includes("/* motion.tokens.json start */"));
sync(css, source.replace(/\/\* motion\.tokens\.json start \*\/[\s\S]*?\/\* motion\.tokens\.json end \*\//, block));
for (const theme of Object.values(manifest.themes)) {
  let sheet = read(theme.css);
  for (const mode of ["light", "dark"]) {
    const path = theme[mode], obj = JSON.parse(read(path));
    for (const [legacy, role] of [["feedback", "feedback"], ["confirm", "confirmed"]]) {
      const key = "motion-" + legacy;
      const name = semantic[role].duration.$value.split(".").pop().slice(0, -1);
      const duration = primitive.duration[name].$value;
      assert.equal(obj.semantic[key].$type, "duration");
      if (obj.semantic[key].$value.value !== duration.value)
        obj.semantic[key].$value = duration;
      const pattern = new RegExp("--" + key + ": [0-9]+ms;", "g");
      assert(sheet.match(pattern)?.length === 2);
      sheet = sheet.replace(pattern, "--" + key + ": " + value("duration", duration) + ";");
    }
    if (JSON.stringify(obj) !== JSON.stringify(JSON.parse(read(path))))
      sync(path, JSON.stringify(obj, null, 2) + "\n");
  }
  sync(theme.css, sheet);
}
