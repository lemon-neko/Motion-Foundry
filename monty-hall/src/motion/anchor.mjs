// Word ranges are local to a caption. Beats and resolved frames are global.
// All intervals here and in the player are half-open.
const compact = (s) => s.replace(/[\s，。！？、；：…“”‘’.,!?;:]/gu, "");
export function resolveAnchor(caption, cue, beats = []) {
  const { from, to, text } = caption;
  const { words, phrase, occurrence, offset = 0, tolerance = 0 } = cue;
  if (
    ![from, to, offset, tolerance].every(Number.isSafeInteger) ||
    from < 0 ||
    to <= from ||
    tolerance < 0
  )
    throw Error("字幕区间、偏移和吸附窗口必须使用有效整数帧");
  if (
    !Array.isArray(beats) ||
    !beats.every((f) => Number.isSafeInteger(f) && f >= 0)
  )
    throw Error("节拍必须是非负整数帧");
  if (
    !Array.isArray(words) ||
    !words.length ||
    typeof phrase !== "string" ||
    !compact(phrase)
  )
    throw Error("需要关键词和相对字幕的词级时间");
  let end = 0,
    line = "";
  const starts = new Map();
  for (const w of words) {
    if (
      typeof w.text !== "string" ||
      !compact(w.text) ||
      ![w.from, w.to].every(Number.isSafeInteger) ||
      w.from < end ||
      w.to <= w.from ||
      w.to > to - from
    )
      throw Error("词级时间越界、重叠或为空");
    starts.set(line.length, w.from);
    line += compact(w.text);
    end = w.to;
  }
  if (line !== compact(text)) throw Error("词级文本与字幕不符");
  const target = compact(phrase);
  const matches = [];
  for (const [i, t] of starts) {
    const right = i + target.length;
    if (
      line.startsWith(target, i) &&
      (right === line.length || starts.has(right))
    )
      matches.push(t);
  }
  if (matches.length > 1 && occurrence === undefined)
    throw Error("关键词重复，请声明 occurrence");
  const index = occurrence === undefined ? 1 : occurrence;
  if (!Number.isSafeInteger(index) || index < 1 || index > matches.length)
    throw Error("关键词未对齐词边界或序号不存在");
  const wordFrame = from + matches[index - 1],
    rawFrame = wordFrame + offset;
  if (rawFrame < from || rawFrame >= to) throw Error("偏移超出字幕范围");
  let frame = rawFrame,
    distance = Infinity;
  for (const beat of beats) {
    const d = Math.abs(beat - rawFrame);
    if (
      beat >= from &&
      beat < to &&
      d <= tolerance &&
      (d < distance || (d === distance && beat < frame))
    ) {
      frame = beat;
      distance = d;
    }
  }
  return { wordFrame, rawFrame, frame, delta: frame - rawFrame };
}

// A film component can request the same absolute frame as its preflight sheet.
export function shotAnchor(timeline, shotId, cueId) {
  const shot = timeline.shots.find((s) => s.id === shotId);
  const cue = timeline.direction?.[shotId]?.cues?.find((c) => c.id === cueId);
  if (!shot || !cue) throw Error("找不到镜头或锚点 " + shotId + " / " + cueId);
  const line = timeline.captions.filter(
    (c) => c.from >= shot.from && c.to <= shot.to,
  )[cue.line];
  if (!line) throw Error("字幕序号越界 " + shotId + " / " + cueId);
  return resolveAnchor(
    line,
    cue,
    (timeline.music?.beats ?? []).map((b) => b.frame),
  );
}
