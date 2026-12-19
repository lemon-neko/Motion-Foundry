import { useId, useMemo, type ComponentType } from "react";
import { Audio, useCurrentFrame } from "remotion";
import { glide, mix, sampleImpact } from "../motion/presets";
import { resolveAnchor } from "../motion/anchor.mjs";
import { monoWav } from "../motion/wav";
import { portraitStudy } from "./portrait";
import type { Study } from "./study";

const bg = "#111b21", panel = "#172a33", line = "#42606c", dim = "#6c9099";
const ink = "#ecf8f5", accent = "#88e3d0", warm = "#ffb681";
const file = "NeutralEffects.tsx";
type Shot = { f: number; v: Study["defaults"] };
type View = Shot & { p: number };
type Meta = Omit<Study, "component" | "frame" | "width" | "height" | "fps" | "file">;

function Surface({ children }: { children: React.ReactNode }) {
  const id = useId();
  return <svg width="100%" height="100%" viewBox="0 0 1600 900">
    <defs><pattern id={id} width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" fill="none" stroke={line} strokeWidth="1" opacity=".32" /></pattern></defs>
    <rect width="1600" height="900" fill={bg} />
    <rect x="96" y="84" width="1408" height="732" rx="12" fill={panel} />
    <rect x="96" y="84" width="1408" height="732" rx="12" fill={`url(#${id})`} stroke={line} />
    {children}
  </svg>;
}

function landscape(meta: Meta, Scene: ComponentType<View>): Study {
  return { ...meta, file, width: 1600, height: 900, fps: 30,
    component: function Clip(v) {
      const f = useCurrentFrame();
      return <Surface><Scene f={f} p={f / (meta.durationInFrames - 1)} v={{ ...meta.defaults, ...v }} /></Surface>;
    },
  };
}

function Macro({ p, v }: View) {
  const target = 1060;
  const t = glide(p, .12, .51) * (1 - glide(p, .75, .96));
  const scale = mix(1, Number(v.zoom), t);
  const id = useId();
  return <>
    <defs><clipPath id={id}><rect x="100" y="88" width="1400" height="724" rx="10" /></clipPath></defs>
    <g clipPath={`url(#${id})`}>
      <g transform={`translate(800 450) scale(${scale}) translate(${-mix(800, target, t)} -450)`}>
        {Array.from({ length: 5 }, (_, i) => {
          const x = 280 + i * 195;
          return <g key={i} transform={`translate(${x} 450)`}>
            <circle r="66" stroke={i === 4 ? accent : dim} strokeWidth="3" fill={bg} />
            <path d="M-30 0H30M0-30V30" stroke={i === 4 ? accent : dim} strokeWidth="2" />
            {i === 4 && <circle r="19" fill={warm} />}
          </g>;
        })}
      </g>
    </g>
    {v.guide === true && <g stroke={accent} fill="none" opacity=".7"><path d="M775 420h-18v60h18m50-60h18v60h-18" strokeWidth="3" /><circle cx="800" cy="450" r="8" /></g>}
  </>;
}

function Handoff({ p, v }: View) {
  const slide = glide(p, .10, .42);
  const t = glide(p, .40, .91);
  const center = mix(800, 400, slide), radius = mix(120, 48, slide);
  const start = center + radius;
  const y = 450, end = 1220, rise = Number(v.strength);
  const points = Array.from({ length: 60 }, (_, i) => {
    const u = i / 59;
    return [mix(start, end, u), y - Math.sin(u * Math.PI) * rise];
  });
  const point = points[Math.round(t * 59)];
  return <>
    <circle cx={center} cy={y} r={radius} fill={bg} stroke={accent} strokeWidth="5" />
    <path d={points.map(([x, yy], i) => `${i ? "L" : "M"}${x} ${yy}`).join(" ")} fill="none" stroke={line} strokeDasharray="6 8" opacity={slide} />
    <path d={points.map(([x, yy], i) => `${i ? "L" : "M"}${x} ${yy}`).join(" ")} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - t} fill="none" stroke={accent} strokeWidth="5" opacity={slide} />
    <circle cx={point[0]} cy={point[1]} r="12" fill={warm} opacity={slide} />
    <circle cx={end} cy={y} r="24" fill="none" stroke={accent} strokeWidth="3" opacity={slide} />
  </>;
}

function Ripple({ p, v }: View) {
  const descend = glide(p, 0, .28), strength = Number(v.strength) / 100;
  return <>
    <g transform="translate(800 491)">
      <ellipse rx="330" ry="190" fill={bg} stroke={line} strokeWidth="3" />
      {[0, .12, .24, .36].map((delay, i) => {
        const age = p - .28 - delay;
        const q = Math.max(0, Math.min(1, age / .38));
        return age < 0 ? null : <ellipse key={i} rx={mix(9, 290, q)} ry={mix(5, 165, q)} fill="none" stroke={accent} strokeWidth={mix(5, 1.5, q)} opacity={Math.min(1, (1 - q) * strength)} />;
      })}
      <circle r="9" fill={warm} opacity={glide(p, .27, .30) * (1 - glide(p, .73, .95))} />
    </g>
    <circle cx="800" cy={mix(204, 491, descend)} r={mix(22, 10, descend)} fill={accent} opacity={1 - glide(p, .28, .38)} />
  </>;
}

function Cracks({ p, v }: View) {
  const strength = Number(v.strength) / 100;
  return <g transform="translate(800 450)">
    <rect x="-290" y="-290" width="580" height="580" rx="18" fill="#1d333b" stroke={dim} strokeWidth="4" />
    {Array.from({ length: 7 }, (_, i) => {
      const angle = i * Math.PI * 2 / 7;
      const t = glide(p, .13 + .035 * i, .58 + .035 * i);
      const length = 185 * Math.min(1.35, strength);
      const branch = `M0 0L55 13L96 -17L${length * .75} 12L${length} -5 M96 -17L${length * .78} -65L${length} -90`;
      return <path key={i} transform={`rotate(${angle * 180 / Math.PI})`} d={branch} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - t} stroke={i % 2 ? accent : warm} strokeWidth="4" fill="none" strokeLinecap="round" strokeLinejoin="round" />;
    })}
    <circle r={8 + 10 * Math.sin(Math.PI * glide(p, .05, .2))} fill={warm} />
  </g>;
}

function Stamp({ p, v }: View) {
  const gain = Number(v.strength) / 100;
  const attach = glide(p, .43, .84), emphasize = glide(p, .08, .35);
  const x = mix(800, 1130, attach), y = mix(419, 450, attach);
  const size = mix(mix(74, 200 * gain, emphasize), 48, attach);
  return <>
    <rect x="1020" y="338" width="220" height="224" rx="25" fill={bg} stroke={line} strokeWidth="4" />
    <rect x="1048" y="366" width="164" height="168" rx="14" fill="#203c40" stroke={accent} strokeWidth="3" opacity={attach} />
    <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontFamily="ui-monospace,monospace" fontWeight="700" fontSize={size} fill={attach > .5 ? accent : ink}>A</text>
  </>;
}

const rate = 24000, fps = 30;
const latchBeats = [42, 72, 102, 132, 162];
export function clickPcm(duration: number, beats: readonly number[], strong: readonly number[] = []) {
  const samples = new Int16Array(duration * (rate / fps));
  for (const frame of new Set([...beats, ...strong])) {
    const isStrong = strong.includes(frame);
    const start = frame * (rate / fps);
    for (let i = 0; i < 1200 && start + i < samples.length; i++) {
      const t = i / rate;
      const amplitude = isStrong ? 6500 : 2700;
      const tone = Math.sin(t * 2 * Math.PI * (isStrong ? 1250 : 580));
      samples[start + i] = Math.max(-32767, Math.min(32767, samples[start + i] + Math.round(amplitude * tone * Math.exp(-t * 110))));
    }
  }
  return samples;
}
function Latch({ f, v }: View) {
  const gain = Number(v.strength) / 100;
  return <>
    {latchBeats.map((beat, index) => {
      const t = glide(f, beat - 15, beat), bounce = 1 - glide(f, beat, beat + 12);
      const gap = (230 * gain) * (1 - t), y = 265 + 90 * index;
      return <g key={beat} transform={`translate(800 ${y})`}>
        <line x1="-370" x2="370" y1="0" y2="0" stroke={line} strokeDasharray="4 6" />
        <rect x={-200 - gap} y="-20" width="200" height="40" rx="9" fill={t === 1 ? accent : dim} />
        <rect x={gap} y="-20" width="200" height="40" rx="9" fill={t === 1 ? accent : dim} />
        {f >= beat && <circle r={9 + 20 * (1 - bounce)} stroke={warm} strokeWidth="3" opacity={bounce} fill="none" />}
      </g>;
    })}
  </>;
}

function Iris({ f, v }: Shot) {
  const id = useId();
  const depart = Number(v.depart), p = glide(f, depart - 20, depart + 30);
  const radius = mix(38, 620, p), shift = v.parallax === true ? 42 : 0;
  return <>
    <defs><clipPath id={id}><circle cx="270" cy="440" r={radius} /></clipPath></defs>
    <rect width="540" height="960" fill={bg} />
    {Array.from({ length: 10 }, (_, i) => <path key={i} d={`M0 ${i * 96}H540M${i * 60} 0V960`} stroke={line} opacity=".5" />)}
    <g clipPath={`url(#${id})`}>
      <rect width="540" height="960" fill="#227278" />
      {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={270 + mix(-shift, shift, p)} cy={440} r={80 + i * 63} stroke="#c5eee4" strokeWidth="2" opacity=".6" fill="none" />)}
    </g>
    <circle cx="270" cy="440" r={radius} stroke={accent} strokeWidth="3" fill="none" opacity={1 - glide(f, depart + 20, depart + 40)} />
    <g data-safe="视线焦点"><circle cx="270" cy="440" r="10" fill={warm} /><path d="M250 440h40m-20-20v40" stroke={ink} strokeWidth="1.5" /></g>
  </>;
}

const beats = [24, 60, 96, 132];
export function synchronizedBeat(v: Study["defaults"]) {
  const result = resolveAnchor({ text: "SYNC", from: 18, to: 150 }, { words: [{ text: "SYNC", from: 45, to: 96 }], phrase: "SYNC", offset: Number(v.offset), tolerance: v.snap === true ? 4 : 0 }, beats);
  return { phrase: "SYNC", ...result };
}
function Sync({ f, v }: Shot) {
  const hit = synchronizedBeat(v).frame;
  const { push, sweep } = sampleImpact(f, hit, fps);
  return <>
    <rect width="540" height="960" fill={bg} />
    <g transform={`translate(270 420) scale(${1 + push * .22})`} data-safe="节拍主体">
      <rect x="-144" y="-95" width="288" height="190" rx="16" fill={panel} stroke={f >= hit ? accent : line} strokeWidth="3" />
      <text textAnchor="middle" dominantBaseline="middle" fontFamily="monospace" fontSize="65" fontWeight="bold" fill={f >= hit ? accent : ink}>SYNC</text>
      <rect x="-140" y={mix(-92, 84, sweep)} width="280" height="10" fill={warm} opacity={push} />
    </g>
    <g data-safe="节拍指示" transform="translate(270 635)">
      {beats.map((beat, i) => <circle key={beat} cx={-96 + i * 64} r="10" fill={Math.abs(f - beat) < 5 ? accent : line} />)}
    </g>
  </>;
}

const strength = { min: 40, max: 140, unit: "%", label: "动作幅度" };
const latchBase = landscape({ id: "LatchRhythm", title: "逐拍扣合", name: "Beat lock", group: "声画节奏", note: "比较两侧图形收紧与合成提示音的落点。", durationInFrames: 215, defaults: { strength: 100 }, ranges: { strength }, poster: 132, cues: [[42,"首拍"],[102,"第三拍"],[162,"收束"]] }, Latch);
const latch: Study = { ...latchBase, sound: true, component: function Clip(v) {
  const src = useMemo(() => monoWav(clickPcm(latchBase.durationInFrames, [], latchBeats), rate), []);
  return <><latchBase.component {...v} /><Audio src={src} /></>;
} };
const sync = portraitStudy({ id: "BeatSync", title: "词拍联动", name: "Word to beat", file, group: "声画节奏", note: "拖动偏移，观察通用字形、提示音与节拍标记的相对时刻。", durationInFrames: 180, defaults: { offset: 0, snap: true }, ranges: { offset: { min: -15, max: 24, unit: "帧", label: "触发偏移" } }, switches: { snap: "吸附相邻节拍" }, poster: 64, cues: [[18,"预备"],[60,"触发"],[90,"回落"]], timingFor: synchronizedBeat, cuesFor: v => { const hit = synchronizedBeat(v).frame; return [[18,"预备"],[hit,"触发"],[hit + 30,"回落"]]; } }, Sync, 2);

export const neutralStudies: Study[] = [
  landscape({ id: "MacroDive", title: "微距推拉", name: "Macro dive", group: "运镜", note: "调节倍率，观察图形中心与细节在推拉时的空间关系。", durationInFrames: 255, defaults: { zoom: 4, guide: true }, ranges: { zoom: { min: 2, max: 5, unit: "倍", label: "缩放倍率" } }, switches: { guide: "显示焦点" }, poster: 130, cues: [[30,"开始推进"],[130,"焦点"],[218,"回拉"]] }, Macro),
  landscape({ id: "TraceHandoff", title: "回拉接线", name: "Pull-back reveal", group: "转场", note: "保持同一亮点，观察轮廓移位后轨迹如何接续。", durationInFrames: 216, defaults: { strength: 100 }, ranges: { strength: { ...strength, label: "曲线振幅" } }, poster: 152, cues: [[22,"移位"],[94,"交接"],[196,"抵达"]] }, Handoff),
  landscape({ id: "DropRipple", title: "落水涟漪", name: "Drop ripple", group: "动态效果", note: "观察碰触后同心波纹的传播与衰减。", durationInFrames: 103, defaults: { strength: 100 }, ranges: { strength }, poster: 54, cues: [[28,"触面"],[54,"传播"],[88,"消退"]] }, Ripple),
  landscape({ id: "CrackBloom", title: "裂纹生长", name: "Fracture", group: "动态效果", note: "用示意折线路径查看分支增长与时序错开。", durationInFrames: 214, defaults: { strength: 100 }, ranges: { strength: { ...strength, label: "分支长度" } }, poster: 136, cues: [[28,"起点"],[100,"分叉"],[174,"完成"]] }, Cracks),
  landscape({ id: "TypeStamp", title: "大字回贴", name: "Type stamp", group: "文字动效", note: "通用字形扩大，再移动并缩回到目标区域。", durationInFrames: 239, defaults: { strength: 100 }, ranges: { strength: { ...strength, label: "强调幅度" } }, poster: 90, cues: [[20,"强调"],[90,"放大"],[202,"归位"]] }, Stamp),
  latch,
  portraitStudy({ id: "IrisTransition", title: "穿孔换景", name: "Iris match", file, group: "转场", note: "扩大圆形遮罩，保持中央定位点。比较背景的相对位移。", durationInFrames: 180, defaults: { depart: 64, parallax: true }, ranges: { depart: { min: 50, max: 80, unit: "帧", label: "扩张时刻" } }, switches: { parallax: "相对位移" }, poster: 64, cues: [[20,"预备"],[64,"扩张"],[113,"全景"]], cuesFor: v => [[20,"预备"],[Number(v.depart),"扩张"],[Number(v.depart) + 49,"全景"]] }, Iris, 2),
  { ...sync, sound: true, component: function Clip(v) {
    const values = { ...sync.defaults, ...v }, hit = synchronizedBeat(values).frame;
    const src = useMemo(() => monoWav(clickPcm(sync.durationInFrames, beats, [hit]), rate), [hit]);
    return <><sync.component {...values} /><Audio src={src} /></>;
  } },
];
