import type { ComponentType } from "react";

type Cue = readonly [frame: number, label: string];
export type Study = {
  id: string;
  title: string;
  name: string;
  note: string;
  tags?: string;
  file: string;
  group: string;
  sound?: boolean;
  component: ComponentType<Record<string, unknown>>;
  frame?: ComponentType<{ f: number; v: Record<string, unknown> }>;
  width: number;
  height: number;
  fps: number;
  durationInFrames: number;
  poster: number;
  cues: readonly Cue[];
  cuesFor?: (values: Record<string, unknown>) => readonly Cue[];
  timingFor?: (values: Record<string, unknown>) => {
    phrase: string;
    wordFrame: number;
    rawFrame: number;
    frame: number;
    delta: number;
  };
  defaults: Record<string, unknown>;
  countLabel?: string;
  ranges?: Record<
    string,
    { label: string; min: number; max: number; unit: string }
  >;
  choices?: Record<string,{label:string; options:Record<string,string>}>;
  switches?: Record<string, string>;
};

export function playerConfig(s: Study) {
  return {
    compositionWidth: s.width,
    compositionHeight: s.height,
    durationInFrames: s.durationInFrames,
    fps: s.fps,
    component: s.component,
  };
}
