/* From Uiverse.io by Vosoone - https://uiverse.io/Vosoone/smooth-penguin-53
MIT License, Copyright (c) Vosoone (Vosoone) */
"use client";
import { useEffect, useState } from "react";
import styles from "./circuit.module.css";

export default function Circuit() {
  const [active, setActive] = useState(false);
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    let previous = location.pathname;
    let timer: number;
    function stop() {
      clearTimeout(timer);
      setActive(false);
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
      setActive(true);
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
  if (!active) return null;
  return (
    <div
      role="status"
      aria-label="Loading page"
      className={styles["main-container"]}
    >
      <div className={styles["loader"]}>
        <svg
          aria-hidden="true"
          viewBox="0 0 800 500"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient
              id="circuit-chipGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#2d2d2d"></stop>
              <stop offset="100%" stopColor="#0f0f0f"></stop>
            </linearGradient>

            <linearGradient
              id="circuit-textGradient"
              x1="0"
              y1="0"
              x2="0"
              y2="1"
            >
              <stop offset="0%" stopColor="#eeeeee"></stop>
              <stop offset="100%" stopColor="#888888"></stop>
            </linearGradient>

            <linearGradient
              id="circuit-pinGradient"
              x1="1"
              y1="0"
              x2="0"
              y2="0"
            >
              <stop offset="0%" stopColor="#bbbbbb"></stop>
              <stop offset="50%" stopColor="#888888"></stop>
              <stop offset="100%" stopColor="#555555"></stop>
            </linearGradient>
          </defs>

          <g aria-hidden="true">
            <path
              d="M100 100 H200 V210 H326"
              className={styles["trace-bg"]}
            ></path>
            <path
              d="M100 100 H200 V210 H326"
              className={styles["trace-flow"] + " " + styles["purple"]}
            ></path>

            <path
              d="M80 180 H180 V230 H326"
              className={styles["trace-bg"]}
            ></path>
            <path
              d="M80 180 H180 V230 H326"
              className={styles["trace-flow"] + " " + styles["blue"]}
            ></path>

            <path
              d="M60 260 H150 V250 H326"
              className={styles["trace-bg"]}
            ></path>
            <path
              d="M60 260 H150 V250 H326"
              className={styles["trace-flow"] + " " + styles["yellow"]}
            ></path>

            <path
              d="M100 350 H200 V270 H326"
              className={styles["trace-bg"]}
            ></path>
            <path
              d="M100 350 H200 V270 H326"
              className={styles["trace-flow"] + " " + styles["green"]}
            ></path>

            <path
              d="M700 90 H560 V210 H474"
              className={styles["trace-bg"]}
            ></path>
            <path
              d="M700 90 H560 V210 H474"
              className={styles["trace-flow"] + " " + styles["blue"]}
            ></path>

            <path
              d="M740 160 H580 V230 H474"
              className={styles["trace-bg"]}
            ></path>
            <path
              d="M740 160 H580 V230 H474"
              className={styles["trace-flow"] + " " + styles["green"]}
            ></path>

            <path
              d="M720 250 H590 V250 H474"
              className={styles["trace-bg"]}
            ></path>
            <path
              d="M720 250 H590 V250 H474"
              className={styles["trace-flow"] + " " + styles["red"]}
            ></path>

            <path
              d="M680 340 H570 V270 H474"
              className={styles["trace-bg"]}
            ></path>
            <path
              d="M680 340 H570 V270 H474"
              className={styles["trace-flow"] + " " + styles["yellow"]}
            ></path>
          </g>

          <rect
            x="330"
            y="190"
            width="140"
            height="100"
            rx="20"
            ry="20"
            fill="url(#circuit-chipGradient)"
            stroke="#222"
            strokeWidth="3"
            filter="drop-shadow(0 0 6px rgba(0,0,0,0.8))"
          ></rect>

          <g>
            <rect
              x="322"
              y="205"
              width="8"
              height="10"
              fill="url(#circuit-pinGradient)"
              rx="2"
            ></rect>
            <rect
              x="322"
              y="225"
              width="8"
              height="10"
              fill="url(#circuit-pinGradient)"
              rx="2"
            ></rect>
            <rect
              x="322"
              y="245"
              width="8"
              height="10"
              fill="url(#circuit-pinGradient)"
              rx="2"
            ></rect>
            <rect
              x="322"
              y="265"
              width="8"
              height="10"
              fill="url(#circuit-pinGradient)"
              rx="2"
            ></rect>
          </g>

          <g>
            <rect
              x="470"
              y="205"
              width="8"
              height="10"
              fill="url(#circuit-pinGradient)"
              rx="2"
            ></rect>
            <rect
              x="470"
              y="225"
              width="8"
              height="10"
              fill="url(#circuit-pinGradient)"
              rx="2"
            ></rect>
            <rect
              x="470"
              y="245"
              width="8"
              height="10"
              fill="url(#circuit-pinGradient)"
              rx="2"
            ></rect>
            <rect
              x="470"
              y="265"
              width="8"
              height="10"
              fill="url(#circuit-pinGradient)"
              rx="2"
            ></rect>
          </g>

          <text
            x="400"
            y="240"
            fontFamily="Arial, sans-serif"
            fontSize="22"
            fill="url(#circuit-textGradient)"
            textAnchor="middle"
            alignmentBaseline="middle"
          >
            Loading
          </text>

          <circle cx="100" cy="100" r="5" fill="black"></circle>
          <circle cx="80" cy="180" r="5" fill="black"></circle>
          <circle cx="60" cy="260" r="5" fill="black"></circle>
          <circle cx="100" cy="350" r="5" fill="black"></circle>

          <circle cx="700" cy="90" r="5" fill="black"></circle>
          <circle cx="740" cy="160" r="5" fill="black"></circle>
          <circle cx="720" cy="250" r="5" fill="black"></circle>
          <circle cx="680" cy="340" r="5" fill="black"></circle>
        </svg>
      </div>
    </div>
  );
}
