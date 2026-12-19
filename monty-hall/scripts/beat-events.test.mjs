import { test } from "node:test";
import assert from "node:assert/strict";
import { beatEvents } from "../src/motion/beat-events.mjs";
const sample = {
  fps: 30,
  totalFrames: 120,
  shots: [{ id: "s1", from: 0, to: 120 }],
  captions: [{ from: 16, to: 63, text: "砰！" }],
  music: { beats: [{ frame: 18 }, { frame: 36 }] },
  direction: {
    s1: {
      cues: [
        {
          id: "hit",
          phrase: "砰",
          line: 0,
          tolerance: 2,
          words: [{ text: "砰", from: 0, to: 8 }],
        },
      ],
    },
  },
};
test("absolute frame and sample share the same snapped beat", () => {
  const [e] = beatEvents(sample);
  assert.deepEqual(
    [e.wordFrame, e.delta, e.frame, e.sample],
    [16, 2, 18, 28800],
  );
  assert.equal(beatEvents(sample, 44100)[0].sample, 26460);
});
test("without music keep the authored frame", () => {
  assert.equal(beatEvents({ ...sample, music: null })[0].frame, 16);
});
test("reject duplicate names or events outside the movie", () => {
  const s = structuredClone(sample);
  s.direction.s1.cues.push(s.direction.s1.cues[0]);
  assert.throws(() => beatEvents(s), /重复/);
  assert.throws(() => beatEvents({ ...sample, totalFrames: 18 }), /超出/);
});
