import { useCurrentFrame } from "remotion";
import type { ComponentType } from "react";
import { portrait } from "../motion/douyin";
import { DouyinCanvas } from "../motion/DouyinCanvas";
import type { Study } from "./study";

type Shot = { f: number; v: Study["defaults"] };
type Metadata = Omit<Study, keyof typeof portrait | "component" | "frame">;

// The inspector and the export use the same pure frame function and defaults.
export function portraitStudy(
  meta: Metadata,
  Scene: ComponentType<Shot>,
  unit = 1,
): Study {
  function Frame({ f, v }: Shot) {
    return (
      <DouyinCanvas unit={unit}>
        <Scene f={f} v={{ ...meta.defaults, ...v }} />
      </DouyinCanvas>
    );
  }
  return {
    ...meta,
    ...portrait,
    frame: Frame,
    component: function Clip(v) {
      return <Frame f={useCurrentFrame()} v={v} />;
    },
  };
}
