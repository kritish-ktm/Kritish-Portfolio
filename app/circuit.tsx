/* From Uiverse.io by Vosoone - https://uiverse.io/Vosoone/smooth-penguin-53
MIT License, Copyright (c) Vosoone (Vosoone) */
"use client";
import { useEffect, useState } from "react";
import styles from "./circuit.module.css";

import Radar from "./radar";
import { pageUrl } from "./page-model";

const traces = [
  [100, 100, 200],
  [80, 180, 180],
  [60, 260, 150],
  [100, 350, 200],
  [700, 90, 560],
  [740, 160, 580],
  [720, 250, 590],
  [680, 340, 570],
];

export default function Circuit({
  pages,
}: {
  pages: { slug: string; title: string }[];
}) {
  const [destination, setDestination] = useState("");
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let previous = location.pathname;
    let timer: number;
    function stop() {
      clearTimeout(timer);
      setDestination("");
    }
    function start(from: string, to: string) {
      if (
        reduced.matches ||
        from === to ||
        from.startsWith("/admin") ||
        to.startsWith("/admin")
      )
        return;
      clearTimeout(timer);
      setDestination(to);
      timer = window.setTimeout(stop, 2500);
    }
    function navigate(e: MouseEvent) {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        e.metaKey ||
        !(e.target instanceof Element)
      )
        return;
      const a = e.target.closest("a");
      if (
        !(a instanceof HTMLAnchorElement) ||
        a.origin !== location.origin ||
        a.hasAttribute("download") ||
        (a.target && a.target !== "_self")
      )
        return;
      start(location.pathname, a.pathname);
      previous = a.pathname;
    }
    function historyChange() {
      start(previous, location.pathname);
      previous = location.pathname;
    }
    document.addEventListener("click", navigate, true);
    window.addEventListener("popstate", historyChange);
    window.addEventListener("pagehide", stop);
    reduced.addEventListener("change", stop);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("click", navigate, true);
      window.removeEventListener("popstate", historyChange);
      window.removeEventListener("pagehide", stop);
      reduced.removeEventListener("change", stop);
    };
  }, []);
  if (!destination) return null;
  const label =
    pages.find((page) => pageUrl(page.slug) === destination)?.title ??
    (destination.startsWith("/blog/") ? "Post" : "Page");
  return (
    <div
      data-page-loader=""
      role="status"
      aria-label="Loading page"
      className={styles["main-container"]}
    >
      <div className={styles.loader} key={destination} aria-hidden="true">
        <div className={styles.board}>
          <div className={styles.scope}>
            <Radar />
          </div>
          <svg viewBox="0 0 800 480">
            <defs>
              <linearGradient id="circuit-chipGradient" x2="0" y2="1">
                <stop stopColor="#124433" />
                <stop offset="1" stopColor="#02100c" />
              </linearGradient>
            </defs>
            {traces.map(([x, y, bend], i) => {
              const left = x < 400;
              const pin = 210 + (i % 4) * 20;
              const d = `M${x} ${y} H${bend} V${pin} H${left ? 326 : 474}`;
              return (
                <g key={y}>
                  <path d={d} className={styles.trace} />
                  <path
                    d={d}
                    className={styles.flow}
                    pathLength="100"
                    style={{ animationDelay: `${-i * 0.19}s` }}
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r="10"
                    stroke="#49f6a985"
                    fill="#062219"
                  />
                  <circle cx={x} cy={y} r="4" fill="#93ffcf" />
                  <rect
                    x={left ? 321 : 469}
                    y={pin - 5}
                    width="10"
                    height="10"
                    fill="#5cfbb3"
                    rx="2"
                  />
                </g>
              );
            })}
            <rect
              x="330"
              y="190"
              width="140"
              height="100"
              rx="20"
              fill="url(#circuit-chipGradient)"
              stroke="#4bfca8"
              strokeWidth="2"
            />
            <text x="400" y="248" textAnchor="middle" className={styles.brand}>
              KRITISH
            </text>
          </svg>
        </div>
        <div className={styles.caption}>
          Loading <span>{label}</span>
        </div>
        <div className={styles.track} />
      </div>
    </div>
  );
}
