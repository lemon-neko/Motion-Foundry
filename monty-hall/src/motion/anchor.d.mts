export type TimedText = { text: string; from: number; to: number };
export type WordCue = {
  words: readonly TimedText[];
  phrase: string;
  occurrence?: number;
  offset?: number;
  tolerance?: number;
};
export function resolveAnchor(
  caption: TimedText,
  cue: WordCue,
  beats?: readonly number[],
): { wordFrame: number; rawFrame: number; frame: number; delta: number };
export function shotAnchor(
  timeline: {
    shots: readonly { id: string; from: number; to: number }[];
    captions: readonly TimedText[];
    music?: { beats?: readonly { frame: number }[] } | null;
    direction?: Record<
      string,
      {
        cues?: readonly (WordCue & { id: string; line: number })[];
        labels?: readonly unknown[];
      }
    >;
  },
  shotId: string,
  cueId: string,
): ReturnType<typeof resolveAnchor>;
