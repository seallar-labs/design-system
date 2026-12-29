// Generate an offline comparison from the same files consumers install.
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
const file = name => new URL("../" + name, import.meta.url);
const read = name => readFileSync(file(name), "utf8");
const { themes, a2ui, kit, release } = JSON.parse(read("manifest.json"));
const templates = Object.keys(a2ui.messages).map(lang =>
  `<template id="sample-${lang}">${read(kit.example.replace("{lang}", lang))}</template>`
).join("\n");
const modes = ["light", "dark"];
const panels = modes.map(mode =>
  `<section data-sds-mode="${mode}" data-sds-theme="blue">
    <h2>${mode === "light" ? "Light" : "Dark"}</h2>
    <div class="sample"></div>
  </section>`
).join("\n");
const options = Object.keys(themes).map(name =>
  `<option value="${name}">${name[0].toUpperCase() + name.slice(1)}</option>`
).join("");
const script = read(kit.module).replaceAll("\r\n", "\n") + `
const theme = document.querySelector("#theme");
const lang = document.querySelector("#lang");
const panels = document.querySelectorAll("section");
let unmount = [];
function render() {
  for (const stop of unmount) stop();
  const template = document.getElementById("sample-" + lang.value);
  unmount = [...panels].map(panel => {
    const host = panel.querySelector(".sample");
    host.lang = lang.value;
    host.replaceChildren(template.content.cloneNode(true));
    return mountKit(host);
  });
}
lang.addEventListener("change", render);
theme.addEventListener("change", () => {
  for (const panel of panels) panel.dataset.sdsTheme = theme.value;
});
render();`;
const hash = createHash("sha256").update(script).digest("base64");
const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'sha256-${hash}'; base-uri 'none'; form-action 'none'">
<title>Seallar Design System · Theme preview</title>
<style>
${read(kit.scoped)}
${read(kit.css)}
body{margin:0;background:#fafbfc;color:#142335;font:1rem/1.45 system-ui,sans-serif}
main{max-width:980px;margin:0 auto;padding:clamp(12px,4vw,48px)}
header,nav{display:flex;gap:14px;align-items:center;justify-content:space-between;flex-wrap:wrap}
h1{font-size:clamp(1.4rem,4vw,2.1rem);letter-spacing:-.04em;margin:0}
p{color:#435064;margin:4px 0 0;font-size:.925rem}
nav{gap:8px}select{border:1px solid #788697;border-radius:12px;background:white;color:inherit;
  font:inherit;min-height:44px;padding:0 10px}
select:focus-visible{outline:3px solid #2048ba;outline-offset:3px}
.comparison{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));margin:26px 0 20px;gap:16px}
section{background:var(--omw-ui-background);color:var(--ink);border-radius:22px;padding:clamp(16px,3vw,36px);min-width:0}
h2{margin:0 0 18px;font-size:1.125rem}
@media(max-width:800px){.comparison{grid-template-columns:100%}main{max-width:440px}}
</style></head><body><main>
<header><div><h1>Seallar Design System</h1>
<p>OnSeallar · Theme preview · ${release}</p></div>
<nav aria-label="Compare themes"><select id="theme" aria-label="Palette">${options}</select>
<select id="lang" aria-label="Language"><option value="en">English</option><option value="ko">한국어</option>
<option value="ja">日本語</option><option value="zh-CN">简体中文</option><option value="zh-TW">繁體中文</option></select></nav>
</header>
<div class="comparison">${panels}</div>
<p>One fictional payment in two themes. Product use requires an OnSeallar white-label agreement.</p>
</main>${templates}<script type="module">${script}</script></body></html>`;
writeFileSync(file("preview.html"), html);
