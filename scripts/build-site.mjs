// Compile a portable page from the same files shipped in the npm package.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { createHash } from "node:crypto";
import { strict as assert } from "node:assert";

const url = (path) => new URL("../" + path, import.meta.url);
const read = (path) => readFileSync(url(path), "utf8").replaceAll("\r\n", "\n");
const json = (path) => JSON.parse(read(path));
const manifest = json("manifest.json");
const { kit, a2ui, themes } = manifest;
const group = (names, fn) => Object.fromEntries(names.map((name) => [name, fn(name)]));
const languages = Object.keys(a2ui.messages);
const copy = group(languages, (l) => json("site/lang/" + l + ".json"));
for (const l of languages) {
  assert.deepEqual(Object.keys(copy[l]).sort(), Object.keys(copy.ko).sort(), l + " localization");
  assert.equal(copy[l].choices.length, Object.keys(themes).length);
}
const data = {
  manifest,
  copy,
  templates: group(["light", "dark"], (mode) => json(themes.blue[mode])),
  profiles: group(Object.keys(themes), (t) => json(themes[t].profile)),
  symbols: group(kit.roles, (key) => read("symbols/blue/light/" + key + ".svg")),
  icons: Object.fromEntries(
    kit.icons.map((file) => [file.split("/").pop().slice(0, -4), read(file)]),
  ),
  cards: group(languages, (l) => read(kit.example.replace("{lang}", l))),
  messages: group(languages, (l) => json(a2ui.messages[l])),
  mapping: json(a2ui.mapping),
  transferMarks: json(kit.transferMarks),
  navigationIcons: json(kit.navigation.icons),
  brandSchema: json("site/brand-v1.schema.json"),
  license: read("LICENSE"),
  notices: read("NOTICES.txt"),
  ofl: read("site/OFL.txt"),
  kitCSS: read(kit.css),
  runtime: read(kit.module),
};
const font = readFileSync(url("site/PretendardVariable.woff2")).toString("base64");
const style = `/* ${data.ofl} */
@font-face{font-family:Pretendard;src:url(data:font/woff2;base64,${font}) format("woff2");font-weight:100 900;font-display:swap}
${data.kitCSS}
${read(kit.navigation.css)}
${read(kit.controls)}
${read(kit.motion.css)}
${read(kit.reveal.css)}
${read(kit.reveal.exampleCSS)}
${read("site/navigation.css")}
${read("site/style.css")}
${read("site/foundation.css")}
${read("site/patterns.css")}
${read("site/badges.css")}
${read("site/motion.css")}
${read(kit.motion.exampleCSS)}
${Object.values(kit.motion.extensions).map(({ css }) => read(css)).join("\n")}
${read("site/accents.css")}
${read("site/collection.css")}`;
const modules = [
  kit.module,
  kit.navigation.module,
  kit.motion.module,
  kit.motion.example,
  kit.motion.extensions.accents.module,
  "site/accents.mjs",
  "site/lift.mjs",
  "site/collection.mjs",
  kit.reveal.module,
  kit.reveal.example,
  "site/navigation.mjs",
  "site/engine.mjs",
  "site/art.mjs",
  "site/studio.mjs",
  "site/foundation.mjs",
  "site/patterns.mjs",
  "site/badges.mjs",
  "site/motion.mjs",
  "site/library.mjs",
  "site/app.mjs",
];
const code = modules
  .map((file) => {
    const source = read(file).replace(/^export (?=(?:function|const) )/gm, "");
    if (file === kit.reveal.example) return source.replace('import { mountBloom, mountTilt } from "./reveal.mjs";', "");
    return file === "site/engine.mjs"
      ? "const {compile,derive,contrastRatio,parseBrand,badgeProfile} = (()=>{\n" +
          source +
          "\nreturn {compile,derive,contrastRatio,parseBrand,badgeProfile};})();"
      : source;
  })
  .join("\n");
const js = code + "\nstart(" + JSON.stringify(data).replaceAll("<", "\\u003c") + ");";
assert(!/<\/script/i.test(js));
const digest = createHash("sha256").update(js).digest("base64");
const html = `<!doctype html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; img-src data: blob:; font-src data:; style-src 'unsafe-inline'; script-src 'sha256-${digest}'; base-uri 'none'; form-action 'none'; object-src 'none'">
<title>Seallar Design System · SDS</title><style>${style}</style></head>
<body><header id="top"></header><main id="main" tabindex="-1"></main><footer id="end"></footer>
<dialog id="sheet" aria-labelledby="sheet-name"></dialog><div id="toast" role="status"></div>
<script type="module">${js}</script></body></html>`;
mkdirSync(url("dist/"), { recursive: true });
writeFileSync(url("dist/index.html"), html);
for (const name of ["LICENSE", "NOTICES.txt", "OFL.txt"]) {
  writeFileSync(url("dist/" + name), read((name === "OFL.txt" ? "site/" : "") + name));
}
