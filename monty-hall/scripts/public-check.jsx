import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { Thumbnail } from "@remotion/player";
import { publicRegistry } from "../src/lab/public-registry";
import { playerConfig } from "../src/lab/study";
import { catalog, groups, restoreMechanism } from "../studio/mechanisms";
import { snapshot, exportCommand, propsFor } from "../studio/session";
import { clickPcm, synchronizedBeat } from "../src/lab/NeutralEffects";

const { length } = catalog;
const ids = new Set(catalog.map((entry) => entry.id));
assert.equal(ids.size, length);
assert.deepEqual(ids, new Set(publicRegistry.map((entry) => entry.id)));
const links = [...readFileSync("../README.md", "utf8").matchAll(/#study=(\w+)/g)].map((m) => m[1]);
assert.deepEqual(new Set(links), ids);
assert.ok(readFileSync("../README.md", "utf8").includes(`${groups.length} 类机制 · ${length} 个交互示例`));
assert.equal(restoreMechanism("#study=Unknown&frame=300").pinned, false);
for (const study of catalog) {
  const frames = [0, study.poster, ...study.cues.map(([frame]) => frame), study.durationInFrames - 1];
  for (const frame of frames) {
    assert.ok(frame >= 0 && frame < study.durationInFrames);
    const markup = renderToStaticMarkup(<Thumbnail {...playerConfig(study)} inputProps={study.defaults} frameToDisplay={frame} />);
    assert.doesNotMatch(markup, /NaN|Infinity/);
  }
  const restored = restoreMechanism(snapshot(study, study.defaults, study.poster));
  assert.equal(restored.study.id, study.id);
  assert.equal(restored.frame, study.poster);
  assert.equal(restored.pinned, true);
  assert.deepEqual(restored.values, propsFor(study, study.defaults));
  assert.ok(exportCommand(study, study.defaults).includes(study.id));
  for (const [key, range] of Object.entries(study.ranges ?? {})) {
    for (const value of [range.min, range.max]) {
      const props = propsFor(study, { [key]: value });
      assert.equal(props[key], value);
      const roundtrip = restoreMechanism(snapshot(study, props, study.poster));
      assert.equal(roundtrip.values[key], value);
      const markup = renderToStaticMarkup(<Thumbnail {...playerConfig(study)} inputProps={props} frameToDisplay={study.poster} />);
      assert.doesNotMatch(markup, /NaN|Infinity/);
    }
  }
}
const base = publicRegistry.find(({ id }) => id === "BeatSync");
assert.equal(synchronizedBeat(base.defaults).frame, 60);
assert.equal(synchronizedBeat({ ...base.defaults, snap: false }).frame, 63);
const pcm = clickPcm(180, [24, 60], [63]);
assert.equal(pcm.length, 180 * 800);
assert.ok(pcm.some((sample) => sample !== 0));
assert.deepEqual(pcm, clickPcm(180, [24, 60], [63]));
console.log(`${length} independent studies and synchronized audio validated`);
