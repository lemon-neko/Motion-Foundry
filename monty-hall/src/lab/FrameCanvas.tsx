import { useLayoutEffect, useRef } from "react";
import type { Study } from "./study";
export const landscape = {
  width: 800,
  height: 450,
  fps: 30,
  durationInFrames: 120,
} as const;
type G = CanvasRenderingContext2D;
export type Paint = (g: G, frame: number, layer: (index: 0 | 1) => G) => void;

// Isolate drawing state, including the current path, on every seek.
export function renderFrame(g: G, frame: number, paint: Paint, buffers: G[]) {
  function prepare(ctx: G) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.beginPath();
    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }
  const used: G[] = [];
  const layer = (index: 0 | 1) => {
    const { width, height } = g.canvas;
    let ctx = buffers[index];
    if (!ctx || ctx.canvas.width !== width || ctx.canvas.height !== height) {
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      ctx = canvas.getContext("2d", { willReadFrequently: true })!;
      buffers[index] = ctx;
    }
    if (!used.includes(ctx)) {
      ctx.save();
      prepare(ctx);
      used.push(ctx);
    }
    return ctx;
  };
  g.save();
  try {
    prepare(g);
    paint(g, frame, layer);
  } finally {
    for (const ctx of [...used, g]) {
      ctx.restore();
      ctx.beginPath();
    }
  }
}
export function FrameCanvas({
  frame,
  paint,
  width = landscape.width,
  height = landscape.height,
}: {
  frame: number;
  paint: Paint;
  width?: number;
  height?: number;
}) {
  const ref = useRef<HTMLCanvasElement>(null),
    layers = useRef<G[]>([]);
  useLayoutEffect(() => {
    renderFrame(ref.current!.getContext("2d")!, frame, paint, layers.current);
  }, [frame, paint, width, height]);
  return (
    <canvas
      width={width}
      height={height}
      ref={ref}
      style={{ display: "block", width: "100%", height: "auto" }}
    />
  );
}
export function catalogRow(s: Study) {
  return [s.id, s.group, s.title, s.name, s.tags ?? s.note] as const;
}
