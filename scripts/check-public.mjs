import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const mode = process.argv[2] ?? "--index";
const ref = process.argv[3];
const permanentPrivate = /^(?:local-only\/|production\/|music\/|docs\/(?:motion-learning\.md|creative-references\.md|style-studies\.json)$|monty-hall\/(?:weather\/|studio\/Learning\.tsx$|src\/(?:timeline\.json$|films\.json$|Composition\.tsx$|Root\.tsx$|index\.ts$|lab\/(?:registry\.tsx$|glass\/|ticket\/))))/;
const privateAsset = /\.(?:mp4|mov|m4v|webm|mkv|avi|mp3|wav|m4a|aac|flac|prproj|aep|srt|fcpxml)$/i;
const list = (content) => content.split(/\r?\n/).filter(Boolean);

function validateManifest(files) {
  assert.equal(files.length, new Set(files).size, "Duplicate manifest entries");
  for (const file of files) {
    assert.match(file, /^(?!\/)(?!.*(?:^|\/)\.\.(?:\/|$))[\w./-]+$/, `Unsafe path ${file}`);
    assert.ok(!permanentPrivate.test(file) && !privateAsset.test(file), `Private path ${file}`);
  }
}
function ignoreFor(files) {
  return ["# Generated from public-files.txt by node scripts/check-public.mjs --write-ignore", "# Review new content before adding its exact path to the manifest.", "*", "!*/", ...files.map((file) => `!/${file}`), "", "/local-only/", "/production/", "/music/", "**/node_modules/", "**/renders/", "**/frames/", "**/studio/build/", ""].join("\n");
}
if (mode === "--write-ignore") {
  const files = list(readFileSync("public-files.txt", "utf8"));
  validateManifest(files);
  writeFileSync(".gitignore", ignoreFor(files));
} else {
  assert.ok(["--index", "--tree", "--pages"].includes(mode), "Unknown check mode");
  const tree = mode !== "--index";
  assert.ok(!tree || ref, "A commit is required");
  const rows = (tree ? git("ls-tree", "-rz", "--full-tree", ref) : git("ls-files", "--stage", "-z")).split("\0").filter(Boolean);
  const paths = rows.map((row) => {
    const [meta, file] = row.split("\t");
    assert.match(meta, /^100(?:644|755) /, `Non-regular tracked file ${file}`);
    return file;
  });
  if (mode === "--pages") {
    assert.deepEqual(paths.sort(), ["LICENSE", "index.html"], "Pages release must contain only HTML and license");
    const html = git("show", `${ref}:index.html`);
    assert.ok(html.includes("<!-- Motion Foundry: public effects only -->"), "Pages HTML must be built with the effect-only publication contract");
    assert.doesNotMatch(html, /学习库|优秀作品怎么做|#learn|style-studies\.json/);
    console.log("Pages file set and effect-only HTML validated");
  } else {
    const show = (file) => git("show", tree ? `${ref}:${file}` : `:${file}`);
    const files = list(show("public-files.txt"));
    validateManifest(files);
    const allowed = new Set(files);
    const actual = new Set(paths);
    const extra = paths.filter((file) => !allowed.has(file));
    const missing = files.filter((file) => !actual.has(file));
    assert.ok(!extra.length && !missing.length, `Public file mismatch\nUnexpected: ${extra.join(", ")}\nMissing: ${missing.join(", ")}`);
    assert.equal(show(".gitignore"), ignoreFor(files), "Regenerate .gitignore from the manifest");
    console.log(`${files.length} public files validated (${tree ? ref : "index"})`);
  }
}
