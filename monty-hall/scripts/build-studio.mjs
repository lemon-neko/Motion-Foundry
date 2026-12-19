import assert from "node:assert/strict";
import { Script } from "node:vm";
import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, relative } from "node:path";
const outdir = "studio/build";
mkdirSync(outdir, { recursive: true });
const production = await build({
  entryPoints: ["studio/app.jsx"],
  bundle: true,
  loader: { ".html": "text" },
  metafile: true,
  minify: true,
  charset: "utf8",
  legalComments: "inline",
  target: "es2022",
  outdir,
  write: true,
  logLevel: "info",
});
if (production.errors.length) process.exit(1);
const allowed = new Set(readFileSync("../public-files.txt", "utf8").trim().split(/\r?\n/));
const root = resolve("..");
for (const input of Object.keys(production.metafile.inputs)) {
  const file = relative(root, resolve(input)).split("\\").join("/");
  if (file.startsWith("monty-hall/node_modules/")) continue;
  assert.ok(allowed.has(file), `Unapproved public bundle input: ${file}`);
}

const read = (p) => readFileSync(p, "utf8");
const css = read(outdir + "/app.css");
const js = read(outdir + "/app.js");
const html = read("studio/index.html")
  .replace(
    '<link rel="stylesheet" href="./build/app.css" />',
    () => "<style>" + css + "</style>",
  )
  .replace('<script defer src="./build/app.js"></script>', "")
  .replace(
    "</body>",
    () =>
      "<script>" + js.replace(/<\/script/gi, "<\\/script") + "</script></body>",
  );
assert.ok(
  html.includes("<style>" + css + "</style>") && !html.includes("./build/app."),
  "Standalone file must inline all assets",
);
const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
assert.equal(scripts.length, 1);
new Script(scripts[0][1]);
assert.doesNotMatch(html, /学习库|优秀作品怎么做|#learn|style-studies\.json/);
writeFileSync(outdir + "/Motion-Foundry.html", html.replace("<!doctype html>", "<!doctype html>\n<!-- Motion Foundry: public effects only -->"));
console.log("Open studio/index.html or share studio/build/Motion-Foundry.html");
