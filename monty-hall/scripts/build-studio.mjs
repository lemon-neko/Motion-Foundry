import assert from "node:assert/strict";
import { Script } from "node:vm";
import { build } from "esbuild";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, relative } from "node:path";

const outdir = "studio/build";
mkdirSync(outdir, { recursive: true });
const allowed = new Set(readFileSync("../public-files.txt", "utf8").trim().split(/\r?\n/));
const root = resolve("..");
const read = (p) => readFileSync(p, "utf8");

// Two editions, one mechanism core: the studio skin and the pixel-buddy skin.
// Each entry builds to a single self-contained HTML file.
const editions = [
  { entry: "studio/app.jsx", template: "studio/index.html", base: "app", out: "Motion-Foundry.html" },
  { entry: "studio/pixel-app.jsx", template: "studio/pixel.html", base: "pixel-app", out: "ClaudePixel.html" },
];

for (const edition of editions) {
  const production = await build({
    entryPoints: [edition.entry],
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
  for (const input of Object.keys(production.metafile.inputs)) {
    const file = relative(root, resolve(input)).split("\\").join("/");
    if (file.startsWith("monty-hall/node_modules/")) continue;
    assert.ok(allowed.has(file), `Unapproved public bundle input: ${file}`);
  }

  const css = read(`${outdir}/${edition.base}.css`);
  const js = read(`${outdir}/${edition.base}.js`);
  const html = read(edition.template)
    .replace(
      `<link rel="stylesheet" href="./build/${edition.base}.css" />`,
      () => "<style>" + css + "</style>",
    )
    .replace(`<script defer src="./build/${edition.base}.js"></script>`, "")
    .replace(
      "</body>",
      () =>
        "<script>" + js.replace(/<\/script/gi, "<\\/script") + "</script></body>",
    );
  assert.ok(
    html.includes("<style>" + css + "</style>") && !html.includes("./build/"),
    "Standalone file must inline all assets",
  );
  const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/gi)];
  assert.equal(scripts.length, 1);
  new Script(scripts[0][1]);
  assert.doesNotMatch(html, /学习库|优秀作品怎么做|#learn|style-studies\.json/);
  writeFileSync(
    `${outdir}/${edition.out}`,
    html.replace("<!doctype html>", "<!doctype html>\n<!-- Motion Foundry: public effects only -->"),
  );
  console.log(`Built ${edition.out}`);
}
console.log("Open studio/index.html or share studio/build/Motion-Foundry.html");
