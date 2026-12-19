import { createRoot } from "react-dom/client";
import { flushSync } from "react-dom";
import type { Study } from "../src/lab/study";
import { inspectFrame } from "./inspect";

export function* scan(study: Study, values: Study["defaults"]) {
  const Frame = study.frame;
  if (!Frame) throw Error("未注册帧组件");
  const host = document.createElement("div");
  host.style.cssText = `position:absolute;left:-10000px;top:0;width:${study.width}px;height:${study.height}px;visibility:hidden;pointer-events:none`;
  document.body.appendChild(host);
  const root = createRoot(host);
  try {
    for (let f = 0; f < study.durationInFrames; f++) {
      flushSync(() => root.render(<Frame f={f} v={values} />));
      yield { f, issues: inspectFrame(host) };
    }
  } finally {
    root.unmount();
    host.remove();
  }
}
