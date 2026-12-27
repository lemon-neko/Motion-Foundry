import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { Thumbnail } from "@remotion/player";
import { publicRegistry } from "../src/lab/public-registry";
import { playerConfig } from "../src/lab/study";
import { catalog, groups, restoreMechanism } from "../studio/mechanisms";
import { snapshot, exportCommand, propsFor } from "../studio/session";
import { clickPcm } from "../src/motion/wav";
import { synchronizedBeat } from "../src/lab/NeutralEffects";

const { length } = catalog;
const ids = new Set(catalog.map((entry) => entry.id));
assert.equal(ids.size, length);
assert.deepEqual(ids, new Set(publicRegistry.map((entry) => entry.id)));
const links = [...readFileSync("../README.md", "utf8").matchAll(/#study=(\w+)/g)].map((m) => m[1]);
assert.deepEqual(new Set(links), ids);
assert.ok(readFileSync("../README.md", "utf8").includes(`${filterCatalog("视觉风格","").length} 种视觉风格 · ${groups.length-1} 类动效 · ${length} 个交互示例`));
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


import {strikes, sweep, seedPosition} from "../src/motion/fields";
import {filterCatalog} from "../studio/mechanisms";
for (const lag of [0,5,6]) {
  const hits = strikes(lag);
  const swing = catalog.find(s=>s.id==="SwingPulse");
  assert.deepEqual(swing.cuesFor({amount:lag}).map(c=>c[0]), hits.slice(0,4));
  const track = clickPcm(120,hits,hits.filter((_,i)=>i%2===0));
  for (const hit of hits) {
    assert.equal(track[hit*800-1],0);
    assert.notEqual(track[hit*800+1],0);
  }
}
for (const delay of [0,8,16]) {
  assert.deepEqual([0,58,119].map(f=>sweep(f,delay)),[0,1,0]);
}
assert.deepEqual(seedPosition(0,19,1),[0,0]);
assert.equal(filterCatalog("动态效果","液态 金属")[0].id,"Alloy");

import {treatments} from "../src/lab/StyleStudies";
assert.equal(treatments.length,14);
assert.equal(filterCatalog("视觉风格","扫描")[0].id,"CoastCloud");
assert.equal(groups[0],"视觉风格");
for (const [id,,,,,,,,related] of treatments) {
  assert.equal(catalog.find(s=>s.id===id).group,groups[0]);
  for(const target of related) assert.ok(ids.has(target));
}
assert.equal(filterCatalog("视觉风格","水墨")[0].id,"CoastInk");

import { Home } from "../studio/app.jsx";
for(const hash of ["#gallery","#map","#compare"]) {
  globalThis.location={hash};
  const page=renderToStaticMarkup(<Home/>);
  assert.match(page,/视觉风格/);
  if(hash==="#compare") {
    assert.equal(page.match(/<canvas/g).length,2);
    assert.equal(page.match(/&amp;frame=46/g).length,2);
    assert.match(page,/同步播放/);
  } else {
    assert.equal(page.match(/class="tile"/g).length,treatments.length);
    assert.equal(page.match(/class="swatches"/g).length,treatments.length);
  }
}
delete globalThis.location;
console.log(`${length} studies, gallery, comparison and synchronized audio validated`);

import {fracture,cutPhase} from "../src/motion/optics";
const area = fracture(800,450).reduce((sum,{poly})=>sum+poly.reduce((v,[x,y],i)=>{
  const [a,b]=poly[(i+1)%poly.length];
  return v+(x*b-y*a)/2;
},0),0);
assert.ok(Math.abs(area-360000)<1e-6);
assert.deepEqual([0,18,66,84,116,119].map(cutPhase),[0,0,1,1,0,0]);
const customizable=catalog.filter(s=>s.choices?.source);
assert.equal(customizable.length,8);
assert.equal(customizable.filter(s=>s.choices.target).length,5);
for(const s of customizable){
  for(const key of Object.keys(s.choices)){
    assert.equal(propsFor(s,{[key]:"invalid"})[key],s.defaults[key]);
    for(const [id] of treatments){
      const hash=snapshot(s,{[key]:id},s.poster);
      assert.equal(restoreMechanism(hash).values[key],id);
    }
  }
}
console.log("Style selections, transition endpoints and fragment area validated");

import { arms, crossBeat, dollyScale, elasticWidths, tileTurn, turn } from "../src/motion/kinetics";
for (const distance of [75, 500]) assert.equal(dollyScale(distance, 0), 1);
for (const x of [0, 0.5, 1]) for (const y of [0, 0.5, 1]) {
  assert.equal(tileTurn(0, x, y), 1);
  assert.equal(tileTurn(1, x, y), -1);
}
for (let n = 2; n <= 9; n++) {
  arms(turn, n).forEach((v, i) => assert.ok(Math.abs(v - arms(0, n)[i]) < 1e-9));
  for (const gain of [0.5, 5]) {
    const widths = elasticWidths(n, 716, n, gain);
    assert.ok(widths.every(w => w > 0));
    assert.ok(Math.abs(widths.reduce((a,b) => a+b, 0) - 716) < 1e-9);
  }
}
const poly = catalog.find(s => s.id === "CrossBeat");
for (let amount = 3; amount <= 7; amount++) {
  const {weak, strong} = crossBeat(amount);
  const hits = [...new Set([...weak, ...strong])].sort((a,b) => a-b);
  assert.deepEqual(poly.cuesFor({amount}).map(c => c[0]), hits.slice(0,4));
  const samples = clickPcm(120, weak, strong);
  const accents = clickPcm(120, [], strong);
  for (const f of hits) {
    assert.ok(samples[f*800+1] > 0);
    if (strong.includes(f)) assert.equal(samples[f*800+1], accents[f*800+1]);
  }
}
