import fs from "node:fs";
const root = "dist/component-audit/";
const runs = JSON.parse(fs.readFileSync(root + "results.json", "utf8"));
const api = JSON.parse(fs.readFileSync("apps/docs/public/sabled-api.json", "utf8"));
const escape = (value) =>
  String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
const sections = Object.keys(api.standalone).map((name) => {
  const rows = runs.filter((r) => r.name === name);
  if (
    new Set(rows.map((r) => r.theme + r.touch)).size !== 4 ||
    rows.some((r) => r.issues.length || !fs.existsSync(root + r.file))
  )
    throw Error("Incomplete audit for " + name);
  const flags = [...new Set(rows.flatMap((r) => r.review))];
  const props = api.props[name]
    .map(
      (p) =>
        "<tr><td>" +
        escape(p.name) +
        (p.required ? " *" : "") +
        "</td><td>" +
        escape(p.type) +
        "</td><td>" +
        escape(JSON.stringify(p.default) ?? "") +
        "</td></tr>",
    )
    .join("");
  return (
    '<section id="' +
    name +
    '" data-review="' +
    Boolean(flags.length) +
    '"><h2>' +
    name +
    "</h2><div>" +
    rows
      .map(
        (r) =>
          '<a href="' +
          r.file +
          '">' +
          r.theme +
          (r.touch ? " 320px" : " 1280px") +
          '<img loading="lazy" src="' +
          r.file +
          '" alt="' +
          name +
          '"></a>',
      )
      .join("") +
    "</div><p>" +
    escape(flags.join(", ")) +
    "</p><details><summary>API (" +
    api.props[name].length +
    ")</summary><table><tr><th>Prop (* required)</th><th>Type</th><th>Default</th></tr>" +
    props +
    "</table><pre>" +
    escape(api.standalone[name]) +
    "</pre></details></section>"
  );
});
fs.writeFileSync(
  root + "index.html",
  `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Sabled component audit</title>
<style>body{font:15px system-ui;margin:3%;color:#142138;background:#edf1f5}header,section{padding:16px;margin:12px 0;background:white;border-radius:12px}header{position:sticky;top:0}input{font:inherit;padding:8px;max-width:80%}div{display:grid;grid-template-columns:3fr 1fr 3fr 1fr;gap:8px}img{display:block;width:100%;max-height:320px;object-fit:contain;object-position:top left}td,th{padding:6px;text-align:left;border-bottom:1px solid #ccc;overflow-wrap:anywhere}p{color:#854209}pre{overflow:auto}summary{cursor:pointer}a{color:#164999}@media(max-width:720px){div{grid-template-columns:2fr 1fr}}</style>
<h1>Sabled UI ${api.version} / ${sections.length} components</h1>
<p>Review hints include native controls, hidden inputs and demo children. Inspect the effective target and parent motion before classifying a defect. Open an image at full size.</p>
<header><input aria-label="Component" placeholder="Find component"> <label><input type="checkbox"> Review hints only</label></header>
${sections.join("")}
<script>const [search,check]=document.querySelectorAll("input");document.oninput=()=>{for(const el of document.querySelectorAll("section"))el.hidden=!el.id.toLowerCase().includes(search.value.toLowerCase())||(check.checked&&el.dataset.review==="false")}</script></html>`,
);
