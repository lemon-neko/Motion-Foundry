import { scan } from "./scan";
import { useEffect } from "react";
import {
  createContext,
  useContext,
  useId,
  useRef,
  useLayoutEffect,
  useState,
  type ComponentType,
} from "react";
import { useCurrentFrame } from "remotion";
import { portrait, safe } from "../src/motion/douyin";
import { inspectFrame } from "./inspect";
import type { Study } from "../src/lab/study";

export const supportsPortrait = (s: Study) =>
  s.width === portrait.width &&
  s.height === portrait.height &&
  s.fps === portrait.fps;
type Settings = { guides: boolean; ui: boolean };
export const PreviewSettings = createContext<{
  settings: Settings;
  change: (s: Settings) => void;
}>({ settings: { guides: false, ui: false }, change: () => {} });
const icons = [
  "M0 33L-34 0C-60-31-20-59 0-31C20-59 60-31 34 0Z",
  "M-38 0A38 35 0 1 1 19 30L-14 43L-11 34Q-38 27-38 0M-23 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0M-5 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0M13 0a5 5 0 1 0 10 0a5 5 0 1 0-10 0",
  "M0-41L13-14L43-10L21 11L26 41L0 27L-26 41L-21 11L-43-10L-13-14Z",
  "M-43 34Q-39-14 5-17V-42L47-4L5 33V10Q-29 9-43 34",
];
function PlayerChrome() {
  const id = useId().replace(/[^a-z0-9]/gi, "");
  return (
    <g
      fill="white"
      textAnchor="middle"
      fontSize="42"
      fontFamily="system-ui,sans-serif"
      fontWeight="500"
    >
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor="#000" stopOpacity=".38" />
          <stop offset=".15" stopOpacity="0" />
          <stop offset=".71" stopOpacity="0" />
          <stop offset="1" stopOpacity=".79" />
        </linearGradient>
      </defs>
      <rect width="1080" height="1920" fill={`url(#${id})`} />
      <path
        d="M51 89h56m-56 20h56m-56 20h40M975 81a29 29 0 1 0 1 0M996 131l23 23M780 168h64"
        fill="none"
        stroke="white"
        strokeWidth="8"
        strokeLinecap="round"
      />
      {["直播", "同城", "关注", "精选", "推荐"].map((name, i) => (
        <text
          key={name}
          x={212 + i * 150}
          y="126"
          opacity={i === 4 ? 1 : 0.7}
          fontWeight={i === 4 ? 700 : 400}
        >
          {name}
        </text>
      ))}
      <g transform="translate(987 773)">
        <circle r="62" fill="#282534" stroke="white" strokeWidth="4" />
        <text y="14" fontFamily="serif">
          羽
        </text>
        <circle cy="60" r="24" fill="#fa3158" />
        <path d="M-13 60H13M0 47V73" stroke="white" strokeWidth="5" />
        {icons.map((d, i) => (
          <g key={d} transform={`translate(0 ${185 + i * 171})`}>
            <path d={d} fillRule="evenodd" />
            <text y="82" fontSize="32">
              {["1.2万", "328", "976", "分享"][i]}
            </text>
          </g>
        ))}
        <circle cy="905" r="63" fill="#18181d" />
        <circle cy="905" r="36" fill="#bf886e" />
        <circle cy="905" r="8" fill="#27212c" />
      </g>
      <g textAnchor="start" transform="translate(42 1550)">
        <text fontWeight="700">@Motion Foundry</text>
        <text fontSize="39" y="65">
          动效预览
        </text>
        <text fontSize="38" y="122">
          #运镜 #转场 #动态效果
        </text>
        <text fontSize="34" y="188">
          ♫ 合成音效
        </text>
      </g>
      <rect y="1782" width="1080" height="138" fill="#111115" />
      <path stroke="white" opacity=".5" d="M0 1782H1080" strokeWidth="4" />
      <rect
        x="481"
        y="1816"
        width="118"
        height="75"
        rx="19"
        stroke="white"
        strokeWidth="9"
        fill="none"
      />
      <path d="M518 1853h44M540 1831v44" stroke="white" strokeWidth="8" />
      {["首页", "朋友", "", "消息", "我"].map((name, i) => (
        <text key={i} x={108 + 216 * i} y="1868" opacity={i ? 0.7 : 1}>
          {name}
        </text>
      ))}
    </g>
  );
}
export function DouyinSafeArea({ guides, ui }: Settings) {
  const { x, y, width: w, height: h } = safe;
  if (!guides && !ui) return null;
  return (
    <svg
      data-debug="douyin"
      aria-hidden="true"
      viewBox={`0 0 ${portrait.width} ${portrait.height}`}
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
      }}
    >
      {ui && <PlayerChrome />}
      {guides && (
        <g fill="#91ffe0">
          <path
            fill="#05151d"
            opacity={ui ? 0.19 : 0.4}
            fillRule="evenodd"
            d={`M0 0H1080V1920H0Z M${x} ${y}h${w}v${h}h-${w}Z`}
          />
          <rect
            {...safe}
            fill="none"
            stroke="#91ffe0"
            strokeWidth="3"
            strokeDasharray="14 10"
          />
          {[
            [x, y, 1, 1],
            [x + w, y, -1, 1],
            [x, y + h, 1, -1],
            [x + w, y + h, -1, -1],
          ].map(([a, b, u, v]) => (
            <path
              key={a + "-" + b}
              stroke="#91ffe0"
              strokeWidth="8"
              fill="none"
              d={`M${a + u * 40} ${b}H${a}v${v * 40}`}
            />
          ))}
          <rect x={x} y={y - 50} width="229" height="50" rx="4" />
          <text
            x={x + 13}
            y={y - 13}
            fontSize="32"
            fill="#0a2423"
            fontFamily="monospace"
          >
            {w} × {h}
          </text>
        </g>
      )}
    </svg>
  );
}
export function previewComponent(
  Scene: Study["component"],
): ComponentType<Record<string, unknown>> {
  return function Preview(props) {
    const { settings } = useContext(PreviewSettings);
    const ref = useRef<HTMLDivElement>(null);
    const frame = useCurrentFrame();
    const [warn, setWarn] = useState("");
    useLayoutEffect(() => {
      if (!settings.guides || !ref.current) return;
      try {
        setWarn(inspectFrame(ref.current).join(" · "));
      } catch {
        setWarn("当前画面无法测量");
      }
    }, [frame, settings.guides, props]);
    return (
      <div ref={ref} style={{ position: "absolute", inset: 0 }}>
        <Scene {...props} />
        <DouyinSafeArea {...settings} />
        {settings.guides && warn && (
          <div className="layoutWarning">
            F{frame} · {warn}
          </div>
        )}
      </div>
    );
  };
}
export function PreviewPanel({
  study,
  values,
  seek,
}: {
  study: Study;
  values: Study["defaults"];
  seek: (frame: number) => void;
}) {
  const [running, start] = useState(false);
  const [report, reportTo] = useState("");
  const [jump, locate] = useState<number | null>(null);
  const params = JSON.stringify(values);
  useEffect(() => {
    if (!running) return;
    const iterator = scan(study, JSON.parse(params));
    let first: number | null = null,
      reason = "",
      count = 0;
    function batch() {
      try {
        for (let n = 0; n < 16; n++) {
          const row = iterator.next();
          if (row.done) {
            reportTo(
              count
                ? count + " 帧有风险 · " + reason
                : study.durationInFrames + " 帧通过检查",
            );
            locate(first);
            start(false);
            return;
          }
          const { f, issues } = row.value;
          if (issues.length) {
            if (first === null) {
              first = f;
              reason = issues[0];
            }
            count++;
          }
          if (!n)
            reportTo("检查中 " + (f + 1) + " / " + study.durationInFrames);
        }
        token = requestAnimationFrame(batch);
      } catch {
        reportTo("检查未完成，请重新加载画面");
        start(false);
      }
    }
    let token = requestAnimationFrame(batch);
    return () => {
      cancelAnimationFrame(token);
      iterator.return();
    };
  }, [running, study, params]);

  const { settings, change } = useContext(PreviewSettings);
  return (
    <section className="safety">
      <div className="sectionTop">
        <b>抖音预览</b>
        <small>
          {safe.width} × {safe.height}
        </small>
      </div>
      {(["guides", "ui"] as const).map((key) => (
        <label key={key} className="toggle">
          {key === "guides" ? "安全区辅助线" : "模拟抖音界面"}
          <input
            type="checkbox"
            checked={settings[key]}
            onChange={(e) =>
              change({ ...settings, [key]: e.currentTarget.checked })
            }
          />
        </label>
      ))}
      <small>仅预览 · 不进入导出画面</small>
      <LocalFilm />
      {study.frame && (
        <div className="audit">
          <button
            onClick={() => {
              reportTo("");
              locate(null);
              start(!running);
            }}
          >
            {running ? "停止检查" : "逐帧检查"}
          </button>
          {report && <span>{report}</span>}
          {jump !== null && (
            <button
              onClick={() => {
                change({ ...settings, guides: true });
                seek(jump);
              }}
            >
              定位 F{jump}
            </button>
          )}
        </div>
      )}
    </section>
  );
}

function LocalFilm() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [file, open] = useState("");
  const [message, tell] = useState("");
  const [guides, guide] = useState(true);
  const [ui, simulate] = useState(true);
  useEffect(
    () => () => {
      if (file) URL.revokeObjectURL(file);
    },
    [file],
  );
  return (
    <>
      <input
        ref={input}
        type="file"
        hidden
        accept="video/*"
        aria-label="选择本机视频"
        onChange={(e) => {
          const source = e.currentTarget.files?.[0];
          if (!source) return;
          e.currentTarget.value = "";
          tell("");
          open(URL.createObjectURL(source));
          dialog.current?.showModal();
        }}
      />
      <button className="openFilm" onClick={() => input.current?.click()}>
        预览本地成片 ↗
      </button>
      <dialog
        className="localFilm"
        ref={dialog}
        aria-label="本地成片预览"
        onClose={() => open("")}
      >
        <div className="sectionTop">
          <b>本地成片</b>
          <button onClick={() => dialog.current?.close()}>关闭</button>
        </div>
        <div className="filmFrame">
          {file && (
            // eslint-disable-next-line @remotion/warn-native-media-tag -- Local file inspector runs outside the composition and owns its playback clock.
            <video
              src={file}
              controls
              playsInline
              controlsList="nofullscreen"
              disablePictureInPicture
              onLoadedMetadata={(e) => {
                const { videoWidth: w, videoHeight: h } = e.currentTarget;
                if (w * 16 !== h * 9) tell("当前视频并非 9∶16，已停用辅助层");
              }}
              onError={() => tell("浏览器无法播放此视频")}
            />
          )}
          {!message && <DouyinSafeArea guides={guides} ui={ui} />}
        </div>
        {message ? (
          <p>{message}</p>
        ) : (
          <div className="sectionTop">
            <label className="toggle">
              辅助线
              <input
                type="checkbox"
                checked={guides}
                onChange={() => guide(!guides)}
              />
            </label>
            <label className="toggle">
              模拟抖音
              <input
                type="checkbox"
                checked={ui}
                onChange={() => simulate(!ui)}
              />
            </label>
          </div>
        )}
        <small>仅在本机播放 · 已导出视频可目视检查遮挡</small>
      </dialog>
    </>
  );
}
