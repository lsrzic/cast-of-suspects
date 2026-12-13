// Captures the real server-rendered pages for the in-browser preview.
// Run with the site running on localhost:3100.
import { writeFileSync, readdirSync } from "node:fs";
const B = "http://localhost:3100";
const ids = readdirSync("engines").map((f) => f.replace(".json", ""));
const routes = ["/", "/terms", "/privacy", "/refunds", ...ids.map((id) => `/stories/${id}`)];
const clean = (h) =>
  h
    .replace(/<script[\s\S]*?<\/script>/g, "")
    .replace(/<template[\s\S]*?<\/template>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<link[^>]*>/g, "");
const out = { pages: {} };
for (const r of routes) {
  const html = await (await fetch(B + r)).text();
  const main = html.match(/<main class="flex-1">([\s\S]*?)<\/main>/)[1];
  out.pages[r] = clean(main);
  if (r === "/") {
    out.header = clean(html.match(/<header[\s\S]*?<\/header>/)[0]);
    out.footer = clean(html.match(/<footer[\s\S]*?<\/footer>/)[0]);
  }
}
const cssHref = (await (await fetch(B + "/")).text()).match(/href="(\/_next\/static\/[^"]+\.css)"/)[1];
let css = await (await fetch(B + cssHref)).text();
css = css.replace(/@font-face\{[^}]*\}/g, "");
writeFileSync("preview/captured.json", JSON.stringify(out));
writeFileSync("preview/site.css", css);
console.log(Object.keys(out.pages), css.length);
