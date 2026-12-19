import type { ReactNode } from "react";
import { portrait, safe } from "./douyin";

// Always draw backgrounds in the full frame. Foreground is authored in place.
export function DouyinCanvas({
  children,
  unit = 1,
}: {
  children: ReactNode;
  unit?: number;
}) {
  return (
    <svg
      data-portrait=""
      viewBox={`0 0 ${portrait.width / unit} ${portrait.height / unit}`}
      width="100%"
      height="100%"
      style={{
        background: "#1a1e27",
        fontFamily: '"Songti SC","Noto Serif CJK SC","SimSun",serif',
      }}
    >
      {children}
    </svg>
  );
}
export function SafeContent({
  children,
  unit = 1,
}: {
  children: ReactNode;
  unit?: number;
}) {
  return (
    <g
      transform={`translate(${safe.x / unit} ${safe.y / unit})`}
      data-safe="前景"
    >
      {children}
    </g>
  );
}
