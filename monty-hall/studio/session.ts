import { publicRegistry as registry } from "../src/lab/public-registry";
import type { Study } from "../src/lab/study";
export const clampFrame = (s: Study, n: number) =>
  Number.isFinite(n)
    ? Math.min(s.durationInFrames - 1, Math.max(0, Math.round(n)))
    : 0;
export const bounds = { count: [3, 13], spread: [60, 120] } as const;
export function propsFor(s: Study, raw: unknown): Record<string, unknown> {
  const v = { ...s.defaults };
  if (!raw || typeof raw !== "object") return v;
  const input = raw as Record<string, unknown>;
  for (const [key, { min, max }] of Object.entries(s.ranges ?? {})) {
    const n = input[key];
    if (typeof n === "number" && Number.isInteger(n) && n >= min && n <= max)
      v[key] = n;
  }
  for (const [key,{options}] of Object.entries(s.choices??{})){
    const choice=input[key];
    if(typeof choice==="string"&&Object.hasOwn(options,choice)) v[key]=choice;
  }
  if (s.countLabel) {
    for (const key of ["count", "spread"] as const) {
      const n = input[key],
        [min, max] = bounds[key];
      if (typeof n === "number" && Number.isInteger(n) && n >= min && n <= max)
        v[key] = n;
    }
    if (
      typeof input.accent === "string" &&
      /^#[0-9a-f]{6}$/i.test(input.accent)
    )
      v.accent = input.accent;
  }
  for (const key of Object.keys(v)) {
    if (typeof v[key] === "boolean" && typeof input[key] === "boolean")
      v[key] = input[key];
  }
  return v;
}
export function snapshot(s: Study, raw: unknown, frame: number) {
  return (
    "#" +
    new URLSearchParams({
      study: s.id,
      frame: String(clampFrame(s, frame)),
      props: JSON.stringify(propsFor(s, raw)),
    }).toString()
  );
}
export function restore(hash: string) {
  const q = new URLSearchParams(hash.slice(1));
  const found = registry.find((s) => s.id === q.get("study"));
  const study = found ?? registry[0];
  let data: unknown;
  try {
    data = JSON.parse(q.get("props") ?? "null");
  } catch {
    data = null;
  }
  const pinned = !!found && q.has("frame");
  return {
    study,
    frame: pinned ? clampFrame(study, Number(q.get("frame"))) : 0,
    pinned,
    values: propsFor(study, data),
  };
}
export function exportCommand(s: Study, raw: unknown) {
  const data = propsFor(s, raw);
  return (
    "npm run lab:render -- " +
    s.id +
    " renders/" +
    s.id +
    ".mp4" +
    (Object.keys(data).length ? " --props='" + JSON.stringify(data) + "'" : "")
  );
}
