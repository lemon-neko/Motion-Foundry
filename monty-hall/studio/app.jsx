import { styleInfo, StyleFrame, treatments } from "../src/lab/StyleStudies";
import { createRoot } from "react-dom/client";
import { useState, useEffect, useRef } from "react";
import { Thumbnail, Player } from "@remotion/player";
import { playerConfig } from "../src/lab/study";
import { groups, filterCatalog } from "./mechanisms";
import { Playground } from "./Playground";
import "./style.css";

const paths = {
  视觉风格: "M2 8l10-5 10 5-10 5zM2 12l10 5 10-5M2 16l10 5 10-5",
  对比: "M3 4h18v16H3zM12 2v20",
  全部: "M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z",
  运镜: "M3 6h12v12H3z M15 10l6-3v10l-6-3z",
  转场: "M3 8h17l-4-4m5 12H4l4 4",
  动态效果:
    "M12 2Q12 12 2 12Q12 12 12 22Q12 12 22 12Q12 12 12 2Z M19 2v5m-2.5-2.5h5",
  图形演示: "M12 3 2 8l10 5 10-5z M2 12l10 5 10-5 M2 16l10 5 10-5",
  文字动效: "M4 8V4h16v4M12 4v16m-4 0h8",
  声画节奏: "M3 10v4M7.5 6v12M12 3v18M16.5 8v8M21 10v4",
  搜索: "M17 10a7 7 0 1 1-14 0a7 7 0 1 1 14 0M15 15l6 6",
  地图: "M4 5h2m4 0h10M4 12h2m4 0h10M4 19h2m4 0h10",
  外链: "M6 18 18 6M7 6h11v11",
};
function Icon({ name }) {
  return (
    <svg
      width="17"
      height="17"
      viewBox="0 0 24 24"
      aria-hidden="true"
      stroke="currentColor"
      strokeWidth="1.65"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
    >
      <path d={paths[name]} />
    </svg>
  );
}
function Preview({ study }) {
  const [playing, play] = useState(false);
  const props = {
    ...playerConfig(study),
    inputProps: study.defaults,
    style: { width: "100%", height: "100%" },
  };
  return (
    <div
      className="picture"
      onPointerEnter={(e) => {
        if (
          e.pointerType === "mouse" &&
          !window.matchMedia("(prefers-reduced-motion: reduce)").matches
        )
          play(true);
      }}
      onPointerLeave={() => play(false)}
    >
      <div className="motionFrame">
        {playing ? (
          <Player
            {...props}
            autoPlay
            loop
            initiallyMuted
            clickToPlay={false}
            doubleClickToFullscreen={false}
          />
        ) : (
          <Thumbnail {...props} frameToDisplay={study.poster} />
        )}
      </div>
      <small>{(study.durationInFrames / study.fps).toFixed(1)}s</small>
    </div>
  );
}
function Compare({ pair, setPair }) {
  const [frame, seek] = useState(46),
    [running, play] = useState(false);
  useEffect(() => {
    if (!running) return;
    let request, first;
    const tick = (time) => {
      first ??= time;
      seek((frame + Math.floor((time - first) * 0.03)) % 120);
      request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [running]);
  return (
    <div className="compareBox">
      <div className="comparePair">
        {pair.map((id, index) => {
          const row = styleInfo.get(id);
          return (
            <div key={index}>
              <div className="compareHead">
                <select
                  aria-label={index ? "第二种画风" : "第一种画风"}
                  value={id}
                  onChange={(e) =>
                    setPair(
                      pair.map((key, i) =>
                        i === index ? e.target.value : key,
                      ),
                    )
                  }
                >
                  {treatments.map(([key, , title]) => (
                    <option
                      value={key}
                      key={key}
                      disabled={key === pair[1 - index]}
                    >
                      {title}
                    </option>
                  ))}
                </select>
                <a href={"#study=" + id + "&frame=" + frame}>查看参数 ↗</a>
              </div>
              <StyleFrame finish={row[1]} frame={frame} />
              <p>{row[6]}</p>
            </div>
          );
        })}
      </div>
      <div className="compareTime">
        <button onClick={() => play(!running)}>
          {running ? "暂停" : "同步播放"}
        </button>
        <input
          type="range"
          min="0"
          max="119"
          aria-label="同步定位"
          value={frame}
          onChange={(e) => {
            play(false);
            seek(+e.target.value);
          }}
        />
        <output>{String(frame).padStart(3, "0")} / 119 F</output>
      </div>
    </div>
  );
}

export function Home() {
  const [hash, setHash] = useState(location.hash);
  const [group, setGroup] = useState("视觉风格");
  const [pair, setPair] = useState([treatments[0][0], treatments[1][0]]);
  const [q, setQ] = useState("");
  const search = useRef(null),
    pane = useRef(null);
  useEffect(() => {
    const update = () => setHash(location.hash);
    function shortcut(e) {
      if (
        e.key === "/" &&
        search.current &&
        e.target !== search.current &&
        !e.ctrlKey &&
        !e.metaKey &&
        !e.altKey
      ) {
        e.preventDefault();
        search.current.focus();
      }
    }
    window.addEventListener("hashchange", update);
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("keydown", shortcut);
    };
  }, []);
  useEffect(() => {
    pane.current?.scrollTo(0, 0);
  }, [group, q, hash]);
  if (new URLSearchParams(hash.slice(1)).has("study")) return <Playground />;
  const map = hash === "#map",
    compare = hash === "#compare",
    styles = group === "视觉风格",
    results = (g) =>
      filterCatalog(g, q).filter((s) => g || s.group !== "视觉风格"),
    rows = results(group);
  function choose(g) {
    setGroup(g);
    if (compare) location.hash = "gallery";
  }
  return (
    <div className="browse">
      <div
        className="librarySidebar"
        role="navigation"
        aria-label="风格与动效分类"
      >
        <div className="brand">
          <svg viewBox="0 0 38 32" width="29" aria-hidden="true">
            <path
              fill="currentColor"
              d="M0 28 13 4h8L8 28zm13 0L26 4h9L22 28zm14 0 7-13v13z"
            />
          </svg>
          Motion Foundry
        </div>
        <label className="search">
          <Icon name="搜索" />
          <input
            ref={search}
            type="search"
            aria-label="搜索风格与动效"
            placeholder="搜索风格与动效…"
            value={q}
            onChange={(e) => {
              const next = e.target.value;
              setQ(next);
              if (compare) location.hash = "gallery";
              if (
                next.trim() &&
                !filterCatalog(group, next).some(
                  (s) => group || s.group !== "视觉风格",
                )
              ) {
                const hits = filterCatalog("", next);
                if (hits.length)
                  setGroup(
                    hits.some((s) => s.group === "视觉风格") ? "视觉风格" : "",
                  );
              }
            }}
          />
          {!q && <kbd>/</kbd>}
        </label>

        <div className="filters">
          <button
            className="stylePrimary"
            aria-pressed={styles || compare}
            onClick={() => choose("视觉风格")}
          >
            <Icon name="视觉风格" />
            视觉风格<small>{results("视觉风格").length}</small>
          </button>
          <div className="librarySidebarTitle">动效细节</div>
          {["", ...groups.filter((g) => g !== "视觉风格")].map((g) => (
            <button
              key={g}
              aria-pressed={!compare && g === group}
              onClick={() => choose(g)}
            >
              <Icon name={g || "全部"} />
              {g || "全部动效"}
              <small>{results(g).length}</small>
            </button>
          ))}
        </div>
        <a
          className="git"
          href="https://github.com/lemon-neko/Motion-Foundry"
          target="_blank"
          rel="noreferrer"
        >
          GitHub <Icon name="外链" />
        </a>
      </div>
      <div className="shelf" ref={pane} role="main">
        <div className="shelfTitle">
          <h1>
            {compare ? "风格对比" : group || "全部动效"}{" "}
            <small aria-live="polite">{compare ? "" : rows.length}</small>
          </h1>
          <div className="views">
            <a aria-current={!map && !compare} href="#gallery">
              <Icon name="全部" />
              浏览
            </a>
            {(styles || compare) && (
              <a aria-current={compare} href="#compare">
                <Icon name="对比" />
                对比
              </a>
            )}
            <a aria-current={map} href="#map">
              <Icon name="地图" />
              {styles ? "选用指南" : "复用地图"}
            </a>
          </div>
        </div>
        {compare ? (
          <Compare pair={pair} setPair={setPair} />
        ) : (
          <>
            {!rows.length && (
              <div className="emptyResults">
                没有匹配项
                <button
                  onClick={() => {
                    setGroup("视觉风格");
                    setQ("");
                  }}
                >
                  清除筛选
                </button>
              </div>
            )}
            <div
              className={
                "collection" + (map ? " guide" : styles ? " styleGrid" : "")
              }
            >
              {rows.map((s) => (
                <a
                  className="tile"
                  key={s.id}
                  href={"#study=" + s.id}
                  aria-label={s.title}
                >
                  {!map && <Preview study={s} />}
                  <div className="legend">
                    <strong>{s.title}</strong>
                    <small>{styleInfo.get(s.id)?.[4] ?? s.group}</small>
                  </div>
                  {styles && (
                    <div className="swatches">
                      {styleInfo.get(s.id)[7].map((color) => (
                        <i
                          key={color}
                          title={color}
                          style={{ background: color }}
                        />
                      ))}
                      <span>{s.name}</span>
                    </div>
                  )}
                  {map && (
                    <>
                      <p>{s.note}</p>
                      <code>{s.id} ↗</code>
                    </>
                  )}
                </a>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
if (typeof document !== "undefined") createRoot(document.getElementById("root")).render(<Home />);
