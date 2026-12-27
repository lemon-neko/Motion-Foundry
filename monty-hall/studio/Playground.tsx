import { styleInfo } from "../src/lab/StyleStudies";
import {
  PreviewPanel,
  PreviewSettings,
  previewComponent,
  supportsPortrait,
} from "./DouyinPreview";
import { useMemo } from "react";
import { useCallback, useEffect, useRef, useState, memo } from "react";
import {
  Player,
  Thumbnail,
  type PlayerRef,
  type CallbackListener,
} from "@remotion/player";
import { playerConfig, type Study } from "../src/lab/study";
import {
  bounds,
  clampFrame,
  exportCommand,
  propsFor,
  snapshot,
} from "./session";
import {
  catalog,
  groups,
  filterCatalog,
  restoreMechanism as restore,
} from "./mechanisms";
import { PixelMascot } from "./PixelMascot";

const repo = "https://github.com/lemon-neko/Motion-Foundry";

const paths = {
  search: "M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15l6 6",
  share:
    "M9 15l6-6M10 6l2-2a5.65 5.65 0 0 1 8 8l-2 2M14 18l-2 2a5.65 5.65 0 0 1-8-8l2-2",
  next: "M6 5l10 7-10 7zM19 5v14",
  previous: "M18 5L8 12l10 7zM5 5v14",
  expand: "M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5",
  arrow: "M6 18L18 6M7 6h11v11",
  download: "M12 3v12m-5-5l5 5 5-5M4 15v5h16v-5",
  close: "M5 5l14 14M19 5L5 19",
  play: "M6 4l13 8-13 8z",
  pause: "M6 5h4v14H6zm8 0h4v14h-4z",
  code: "M7 7l-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
};
function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      aria-hidden="true"
      stroke="currentColor"
      fill={name === "play" || name === "pause" ? "currentColor" : "none"}
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  );
}
type Values = Record<string, unknown>;
const cardSize = { width: "100%", height: "100%" };
const Library = memo(function Library({
  id,
  select,
  edition = "studio",
}: {
  id: string;
  select: (study: Study) => void;
  edition?: string;
}) {
  const [query, search] = useState("");
  const [category, setCategory] = useState("");
  const list = filterCatalog(category, query);
  // Opening a shared frame should keep its selected card discoverable.
  const activeCard = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    const card = activeCard.current;
    const scrollBox = card?.closest(".list");
    if (!card || !scrollBox) return;
    const box = scrollBox.getBoundingClientRect(),
      rect = card.getBoundingClientRect();
    if (rect.bottom > box.bottom || rect.top < box.top)
      scrollBox.scrollTop += rect.top - box.top - 36;
    if (rect.right > box.right || rect.left < box.left)
      scrollBox.scrollLeft += rect.left - box.left - 12;
  }, [id, category, query]);
  const choose = (group: string) => {
    setCategory(group);
    search("");
    const matches = filterCatalog(group, "");
    if (!matches.some((s) => s.id === id)) select(matches[0]);
  };
  return (
    <nav aria-label="风格与动效">
      <div className="libraryTitle">
        <b>风格与动效</b>
        <small>{list.length}</small>
      </div>
      <label className="search">
        <Icon name="search" />
        <input
          type="search"
          aria-label="搜索风格与动效"
          placeholder="搜水墨、剪纸、推拉…"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      <div className="categories" role="group" aria-label="分类筛选">
        {["", ...groups].map((group) => (
          <button
            type="button"
            key={group}
            aria-pressed={category === group}
            onClick={() => choose(group)}
          >
            {group || "全部"}
            <span>
              {group
                ? catalog.filter((s) => s.group === group).length
                : catalog.length}
            </span>
          </button>
        ))}
      </div>
      <div className="list" key={category}>
        {groups.map((group) => {
          const items = list.filter((s) => s.group === group);
          return items.length ? (
            <section key={group}>
              <h3>
                {group}
                <span>{String(items.length).padStart(2, "0")}</span>
              </h3>
              {items.map((s) => (
                <button
                  key={s.id}
                  ref={id === s.id ? activeCard : null}
                  aria-current={id === s.id}
                  onClick={() => select(s)}
                >
                  <span
                    aria-hidden="true"
                    className={
                      "thumb " + (s.width < s.height ? "vertical" : "")
                    }
                  >
                    <Thumbnail
                      {...playerConfig(s)}
                      inputProps={s.defaults}
                      frameToDisplay={s.poster}
                      style={cardSize}
                    />
                  </span>
                  <span>
                    {s.title}
                    <small>{s.name}</small>
                  </span>
                </button>
              ))}
            </section>
          ) : null;
        })}
        {!list.length && (
          <button onClick={() => search("")}>无结果 · 清空搜索</button>
        )}
      </div>
      {edition === "pixel" && (
        <button
          type="button"
          className="pixelBuddy"
          onClick={() => {
            const buddy = catalog.find((s) => s.id === "ClaudePixel");
            if (buddy) select(buddy);
          }}
        >
          <PixelMascot size={52} />
          <span>
            你好，我是像素伙伴！
            <small>点我看组装 &rarr; 挥手 &rarr; 节拍</small>
          </span>
        </button>
      )}
    </nav>
  );
});
type ControlsProps = {
  seek: (frame: number) => void;
  study: Study;
  values: Values;
  change: (v: Values) => void;
  tell: (msg: string) => void;
};
function Inspector({ study: s, values, change, tell, seek }: ControlsProps) {
  const editable = !!Object.keys(s.defaults).length;
  const timing = s.timingFor?.(values);
  function variant(save: boolean) {
    try {
      if (save) {
        localStorage.setItem(s.id, JSON.stringify(values));
        tell("已保存在当前浏览器");
        return;
      }
      const data = localStorage.getItem(s.id);
      if (!data) return tell("还没有保存过这组参数");
      const parsed = JSON.parse(data);
      const next = propsFor(s, parsed);
      if (!parsed || Object.keys(next).some((key) => next[key] !== parsed[key]))
        return tell("保存的参数无效");
      change(next);
      tell("已读取参数");
    } catch {
      tell("无法访问本地版本");
    }
  }
  return (
    <aside>
      {supportsPortrait(s) && (
        <PreviewPanel
          key={s.id + JSON.stringify(values)}
          study={s}
          values={values}
          seek={seek}
        />
      )}
      <div className="sectionTop">
        <b>{styleInfo.has(s.id)?"风格笔记":"镜头笔记"}</b>
        <a
          href={repo + "/blob/main/monty-hall/src/lab/" + s.file}
          target="_blank"
          rel="noreferrer"
        >
          <Icon name="code" /> 源码
        </a>
      </div>
      <p>{s.note}</p>
      {styleInfo.has(s.id) && <div className="styleLinks">
        <small>适配动效</small>
        {styleInfo.get(s.id)?.[8].map(id=><a key={id} href={catalog.find(item=>item.id===id)?.choices?.source ? "#study="+id+"&props="+encodeURIComponent(JSON.stringify({source:s.id})) : "#study="+id}>{catalog.find(item=>item.id===id)?.title} ↗</a>)}
      </div>}
      {timing && (
        <div className="meta">
          <div>「{timing.phrase}」词首 <b>F{timing.wordFrame}</b></div>
          <div>偏移后 <b>F{timing.rawFrame}</b></div>
          <div>
            实际落点
            <b>F{timing.frame}（{timing.delta > 0 ? "+" : ""}{timing.delta} 帧）</b>
          </div>
        </div>
      )}
      {editable && (
        <section>
          <div className="sectionTop">
            <b>画面参数</b>
            <button onClick={() => change(s.defaults)}>重置</button>
          </div>
          {Object.entries(s.choices ?? {}).map(([key, {label,options}]) => (
            <label className="toggle" key={key}>
              {label}
              <select aria-label={label} value={String(values[key])}
                onChange={e=>change({...values,[key]:e.target.value})}>
                {Object.entries(options).map(([id,title])=><option key={id} value={id}>{title}</option>)}
              </select>
            </label>
          ))}
          {Object.entries(s.ranges ?? {}).map(
            ([key, { label, min, max, unit }]) => (
              <label className="param" key={key}>
                {label}
                <small>
                  {Number(values[key])} {unit}
                </small>
                <input
                  type="range"
                  min={min}
                  max={max}
                  aria-label={label}
                  value={Number(values[key])}
                  onChange={(e) =>
                    change({ ...values, [key]: Number(e.target.value) })
                  }
                />
              </label>
            ),
          )}
          {s.countLabel && (
            <>
              {(["count", "spread"] as const).map((k) => (
                <label key={k} className="param">
                  {k === "count" ? s.countLabel : "展开范围"}
                  <small>
                    {Number(values[k])}
                    {k === "spread" ? "%" : ""}
                  </small>
                  <input
                    aria-label={k === "count" ? s.countLabel : "展开范围"}
                    type="range"
                    min={bounds[k][0]}
                    max={bounds[k][1]}
                    value={Number(values[k])}
                    onChange={(e) =>
                      change({ ...values, [k]: Number(e.target.value) })
                    }
                  />
                </label>
              ))}
              <label className="color">
                强调色<small>{String(values.accent)}</small>
                <input
                  aria-label="强调色"
                  type="color"
                  value={String(values.accent)}
                  onChange={(e) =>
                    change({ ...values, accent: e.target.value })
                  }
                />
              </label>
            </>
          )}
          {Object.entries(s.switches ?? {}).map(([key, title]) => (
            <label key={key} className="toggle">
              {title}
              <input
                type="checkbox"
                checked={values[key] === true}
                onChange={(e) => change({ ...values, [key]: e.target.checked })}
              />
            </label>
          ))}
          {"captions" in values && (
            <label className="toggle">
              显示字幕
              <input
                type="checkbox"
                checked={!!values.captions}
                onChange={(e) =>
                  change({ ...values, captions: e.target.checked })
                }
              />
            </label>
          )}
          <div className="actions">
            <button onClick={() => variant(true)}>保存参数</button>
            <button onClick={() => variant(false)}>读取</button>
          </div>
        </section>
      )}
      <section className="meta">
        <h3>画面规格</h3>
        <div>
          分辨率
          <small>
            {s.width} × {s.height}
          </small>
        </div>
        <div>
          帧率<small>{s.fps} FPS</small>
        </div>
        <div>
          时长<small>{(s.durationInFrames / s.fps).toFixed(2)} s</small>
        </div>
      </section>
    </aside>
  );
}
type Session = ReturnType<typeof restore>;
function Stage({
  session,
  player,
  values,
}: {
  session: Session;
  player: React.RefObject<PlayerRef | null>;
  values: Values;
}) {
  const { study: s, pinned } = session;
  const component = useMemo(
    () => (supportsPortrait(s) ? previewComponent(s.component) : s.component),
    [s],
  );
  const [rate, speed] = useState(1);
  const [audible, setAudible] = useState(false);
  const [playing, play] = useState(false);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const initial = pinned ? session.frame : reduced ? s.poster : 0;
  const [frame, show] = useState(initial);
  const last = s.durationInFrames - 1;
  const seek = useCallback(
    (f: number) => {
      const p = player.current;
      if (!p) return;
      p.pause();
      const n = clampFrame(s, f);
      p.seekTo(n);
      show(n);
    },
    [player, s],
  );
  const step = useCallback(
    (delta: number) => seek((player.current?.getCurrentFrame() ?? 0) + delta),
    [player, seek],
  );
  useEffect(() => {
    const p = player.current;
    if (!p) return;
    const frameChanged: CallbackListener<"frameupdate"> = (e) =>
      show(e.detail.frame);
    const sync = () => play(p.isPlaying());
    const keys = (e: KeyboardEvent) => {
      if (
        e.altKey ||
        e.metaKey ||
        e.ctrlKey ||
        e.defaultPrevented ||
        document.querySelector("dialog[open]")
      )
        return;
      if (
        (e.target as Element)?.closest(
          "input,textarea,select,[contenteditable]",
        )
      )
        return;
      if (e.code === "Space" && (e.target as Element)?.closest("button,a"))
        return;
      if (e.code === "Space") {
        e.preventDefault();
        if (!e.repeat) p.toggle();
      }
      if (["ArrowLeft", "ArrowRight"].includes(e.code)) {
        e.preventDefault();
        step((e.code === "ArrowLeft" ? -1 : 1) * (e.shiftKey ? 10 : 1));
      }
    };
    sync();
    p.addEventListener("frameupdate", frameChanged);
    p.addEventListener("play", sync);
    p.addEventListener("pause", sync);
    window.addEventListener("keydown", keys);
    return () => {
      p.removeEventListener("frameupdate", frameChanged);
      p.removeEventListener("play", sync);
      p.removeEventListener("pause", sync);
      window.removeEventListener("keydown", keys);
    };
  }, [player, step]);
  const cues = s.cuesFor?.(values) ?? s.cues;
  const active = cues.filter(([f]) => frame >= f).length - 1;
  return (
    <main className={s.width > s.height ? "landscape" : undefined}>
      <div className="title">
        <div>
          <small>
            {s.group} / {s.name}
          </small>
          <h1>{s.title}</h1>
        </div>
        <small>
          {s.width} × {s.height} · {s.fps} FPS
        </small>
      </div>
      <div className="canvas">
        <Player
          {...playerConfig(s)}
          component={component}
          ref={player}
          inputProps={values}
          loop
          initiallyMuted
          autoPlay={!pinned && !reduced}
          initialFrame={initial}
          playbackRate={rate}
          clickToPlay
          spaceKeyToPlayOrPause={false}
          style={cardSize}
        />
      </div>
      <div className="transport">
        <div className="tools">
          <button
            title="上一帧 (←)"
            aria-label="上一帧"
            onClick={() => step(-1)}
          >
            <Icon name="previous" />
          </button>
          <button
            className="play"
            title="空格"
            aria-label={playing ? "暂停" : "播放"}
            onClick={() => player.current?.toggle()}
          >
            <Icon name={playing ? "pause" : "play"} />
          </button>
          <button
            title="下一帧 (→)"
            aria-label="下一帧"
            onClick={() => step(1)}
          >
            <Icon name="next" />
          </button>
          <output aria-live="off">
            {String(frame).padStart(3, "0")} <span>/ {last} F</span>
          </output>
          <small className="keyhint">←/→ 逐帧 · Shift 10 帧</small>
          <select
            aria-label="播放速度"
            value={rate}
            onChange={(e) => speed(Number(e.target.value))}
          >
            {[0.25, 0.5, 1, 1.5, 2].map((n) => (
              <option key={n} value={n}>
                {n}×
              </option>
            ))}
          </select>
          {s.sound && (
            <button
              aria-label={audible ? "静音" : "开启声音"}
              title={audible ? "静音" : "开启声音"}
              aria-pressed={audible}
              onClick={() => {
                const p = player.current;
                if (!p) return;
                if (audible) p.mute();
                else p.unmute();
                setAudible(!audible);
              }}
            >
              {audible ? "静音" : "听音"}
            </button>
          )}
          <button
            title="全屏"
            aria-label="全屏"
            onClick={() => player.current?.requestFullscreen()}
          >
            <Icon name="expand" />
          </button>
        </div>
        <div className="rail">
          <div className="track">
            <div style={{ width: (100 * frame) / last + "%" }} />
            {cues.map(([f]) => (
              <i key={f} style={{ left: (100 * f) / last + "%" }} />
            ))}
          </div>
          <input
            aria-label="逐帧定位"
            type="range"
            min={0}
            max={last}
            value={frame}
            onChange={(e) => seek(+e.target.value)}
          />
        </div>
        <div className="cues">
          {cues.map(([f, label], i) => (
            <button key={f} aria-current={i === active} onClick={() => seek(f)}>
              <small>{String(f).padStart(3, "0")} F</small>
              {label}
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
export function Playground({
  edition = "studio",
}: { edition?: "studio" | "pixel" } = {}) {
  const [settings, changeSettings] = useState({ guides: false, ui: false });
  const [session, open] = useState(() => restore(location.hash));
  const [navigation, navigate] = useState(0);
  const [drafts, update] = useState<Record<string, Values>>(() => ({
    [session.study.id]: session.values,
  }));
  const [message, tell] = useState("");
  const [mode, modal] = useState<"export" | "share">("share");
  const [link, setLink] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const player = useRef<PlayerRef>(null);
  const { study: s } = session;
  const values = drafts[s.id] ?? session.values;
  const change = (v: Values) => {
    update((prev) => ({ ...prev, [s.id]: propsFor(s, v) }));
    tell("");
  };
  useEffect(() => {
    const read = () => {
      const next = restore(location.hash);
      open(next);
      navigate((n) => n + 1);
      update((prev) => ({ ...prev, [next.study.id]: next.values }));
    };
    window.addEventListener("hashchange", read);
    return () => window.removeEventListener("hashchange", read);
  }, []);
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => tell(""), 2600);
    return () => clearTimeout(t);
  }, [message]);
  const select = useCallback((study: Study) => {
    tell("");
    open({ study, frame: 0, pinned: false, values: study.defaults });
    try {
      history.replaceState(null, "", "#study=" + study.id);
    } catch {
      /* local file preview */
    }
  }, []);
  const show = (kind: typeof mode) => {
    player.current?.pause();
    modal(kind);
    dialog.current?.showModal();
  };
  const command = exportCommand(s, values);
  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      tell("已复制到剪贴板");
    } catch {
      dialog.current?.querySelector("textarea")?.select();
      tell("请手动复制选中的内容");
    }
  };
  const share = () => {
    const hash = snapshot(s, values, player.current?.getCurrentFrame() ?? 0);
    const url = new URL(location.href);
    url.hash = hash;
    setLink(location.protocol === "file:" ? hash : url.href);
    show("share");
  };
  return (
    <div className={"app app-" + edition}>
      <header>
        <div className="brand">
          {edition === "pixel" ? (
            <PixelMascot size={36} />
          ) : (
            <svg viewBox="0 0 38 32" width="34" aria-hidden="true">
              <path
                fill="currentColor"
                d="M0 28 13 4h8L8 28zm13 0L26 4h9L22 28zm14 0 7-13v13z"
              />
            </svg>
          )}
          Motion Foundry
          {edition === "pixel" && <span className="editionTag">PIXEL</span>}
        </div>
        {edition === "studio" && <a className="homeLink" href="#gallery">‹ 浏览</a>}
        <span className="version">
          {edition === "pixel"
            ? "Pixel buddy edition"
            : styleInfo.size + " 种画风 · " + (catalog.length-styleInfo.size) + " 项动效"}
        </span>
        <a className="repo" href={repo} target="_blank" rel="noreferrer">
          GitHub <Icon name="arrow" />
        </a>
        <button className="share" onClick={share} aria-label="分享当前帧">
          <Icon name="share" />
          <span>分享</span>
        </button>
        <button className="primary" onClick={() => show("export")}>
          <Icon name="download" />
          导出
        </button>
      </header>
      <div className="workspace">
        <Library key={navigation} id={s.id} select={select} edition={edition} />
        <PreviewSettings.Provider value={{ settings, change: changeSettings }}>
          <Stage
            key={s.id + "-" + session.frame + "-" + session.pinned}
            session={session}
            player={player}
            values={values}
          />
          <Inspector
            seek={(f) => {
              player.current?.pause();
              player.current?.seekTo(f);
            }}
            study={s}
            values={values}
            change={change}
            tell={tell}
          />
        </PreviewSettings.Provider>
      </div>
      <dialog ref={dialog} aria-label="工作台操作" onClose={() => tell("")}>
        <button
          className="close"
          aria-label="关闭"
          onClick={() => dialog.current?.close()}
        >
          <Icon name="close" />
        </button>
        <h2>{mode === "export" ? "导出 MP4" : "分享当前帧"}</h2>
        <p>
          {mode === "export"
            ? "在 monty-hall 目录完成 npm ci 后执行。需要 Chrome，导出当前机制示例，播放倍速仅影响预览。"
            : link.startsWith("#")
              ? "离线模式。把这段参数接在另一份工作台地址末尾，即可恢复这个画面。"
              : "打开链接将暂停在这一帧，并还原当前画面参数。"}
        </p>
        <textarea
          readOnly
          aria-label="复制内容"
          value={mode === "export" ? command : link}
          onFocus={(e) => e.target.select()}
        />
        <button
          className="primary"
          onClick={() => copy(mode === "export" ? command : link)}
        >
          复制
          {mode === "export" ? "命令" : link.startsWith("#") ? "参数" : "链接"}
        </button>
        {message && <p role="status">{message}</p>}
      </dialog>
      {message && !dialog.current?.open && (
        <div className="toast" role="status">
          {message}
        </div>
      )}
    </div>
  );
}
