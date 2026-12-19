import { shotAnchor } from "./anchor.mjs";

// Shared integer timeline for the score, native renderer and Remotion markers.
export function beatEvents(timeline, sampleRate = 48000) {
  const { totalFrames, fps, direction = {} } = timeline;
  if (
    ![totalFrames, fps, sampleRate].every(
      (n) => Number.isSafeInteger(n) && n > 0,
    )
  )
    throw Error("帧数、帧率和采样率须为正整数");
  const ids = new Set();
  const result = [];
  for (const [shot, spec] of Object.entries(direction)) {
    for (const { id, phrase } of spec.cues ?? []) {
      if (!id || ids.has(id)) throw Error("重复或空的节奏标记 " + id);
      ids.add(id);
      const anchor = shotAnchor(timeline, shot, id);
      if (anchor.frame >= totalFrames) throw Error("落点超出全片 " + id);
      result.push({
        shot,
        id,
        phrase,
        ...anchor,
        sample: Math.round((anchor.frame * sampleRate) / fps),
      });
    }
  }
  return result.sort((a, b) => a.frame - b.frame);
}
