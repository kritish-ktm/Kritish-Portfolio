"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { pageUrl } from "./page-model";

const query = "(prefers-reduced-motion: reduce)";
function subscribe(cb: () => void) {
  const media = matchMedia(query);
  media.addEventListener("change", cb);
  return () => media.removeEventListener("change", cb);
}
export function useStill() {
  return useSyncExternalStore(
    subscribe,
    () => matchMedia(query).matches,
    () => true,
  );
}

const navIcons: Record<string, string> = {
  Home: "house",
  About: "person",
  Resume: "file-earmark-text",
  Portfolio: "grid",
  Blog: "journal-text",
  Contact: "send",
};

export function Header({
  pages,
}: {
  pages: { title: string; slug: string }[];
}) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => setOpen(false), [path]);
  return (
    <header
      id="top"
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          toggle.current?.focus();
        }
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <div
        className={
          "wrap bar" +
          (pages.length > 6 || pages.some((p) => p.title.length > 10)
            ? " compact"
            : "")
        }
      >
        <Link className="logo" href="/" onClick={() => setOpen(false)}>
          Kritish<span aria-hidden="true">Kritish</span>
        </Link>
        <button
          ref={toggle}
          aria-controls="nav"
          aria-expanded={open}
          aria-label="Menu"
          onClick={() => setOpen(!open)}
        >
          <i className={open ? "bi bi-x-lg" : "bi bi-list"} />
        </button>
        <nav id="nav" aria-label="Main" className={open ? "open" : ""}>
          {pages.map(({ title: page, slug }) => (
            <Link
              key={slug}
              href={pageUrl(slug)}
              aria-current={
                path === pageUrl(slug)
                  ? "page"
                  : path.startsWith(pageUrl(slug) + "/")
                    ? "location"
                    : undefined
              }
              onClick={() => setOpen(false)}
            >
              <i
                aria-hidden
                className={"bi bi-" + (navIcons[page] ?? "file-text")}
              />
              {page}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
import type { Site } from "./site";
export function Socials({ socials }: Pick<Site, "socials">) {
  return (
    <div className="socials">
      {socials.map(([label, url]) => (
        <a key={url} href={url} aria-label={label}>
          <i
            aria-hidden
            className={
              "bi bi-" +
              (/^(github|instagram|linkedin|facebook|whatsapp|youtube|twitter-x|discord|tiktok)$/i.test(
                label,
              )
                ? label.toLowerCase()
                : "link-45deg")
            }
          />
        </a>
      ))}
    </div>
  );
}
export function Portrait({
  name,
  src = "/images/portrait.webp",
}: {
  name: string;
  src?: string;
}) {
  return (
    <img
      className="portrait"
      src={src}
      alt={name}
      draggable={false}
      onContextMenu={(e) => e.preventDefault()}
      width="780"
      height="1082"
    />
  );
}
export function Typewriter({ roles }: { roles: string[] }) {
  const still = useStill();
  const [word, setWord] = useState(roles[0]);
  useEffect(() => {
    if (still) return;
    let i = 0,
      n = roles[0].length,
      back = true,
      timer: number;
    function tick() {
      n += back ? -1 : 1;
      setWord(roles[i].slice(0, n));
      if (!n) {
        i = (i + 1) % roles.length;
        back = false;
      } else if (n === roles[i].length) back = true;
      timer = window.setTimeout(
        tick,
        n === roles[i].length ? 2000 : back ? 50 : 100,
      );
    }
    timer = window.setTimeout(tick, 2000);
    return () => clearTimeout(timer);
  }, [still, roles]);
  return (
    <p>
      <span className="sr">I'm a {roles[0]}</span>
      <span aria-hidden>
        I'm a <span className="typed">{still ? roles[0] : word}</span>
      </span>
    </p>
  );
}

export function Badge({
  profile,
  socials,
  card,
  preview = false,
}: Pick<Site, "profile" | "socials" | "card"> & { preview?: boolean }) {
  const { name, locationName, title } = profile;
  const still = useStill();
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const host = root.current;
    if (!host || still || preview) return;
    const card = host.querySelector("article")!;
    const strap = host.querySelector("b")!;
    let x = 0,
      y = 0,
      vx = 0,
      vy = 0,
      id = -1,
      ox = 0,
      oy = 0,
      last = 0,
      frame = 0;
    function draw() {
      const length = strap.offsetHeight;
      const angle = Math.atan2(x, Math.max(1, length + y));
      strap.style.transform =
        "rotate(" +
        -angle +
        "rad) scaleY(" +
        Math.hypot(x, length + y) / length +
        ")";
      card.style.transform =
        "translate(" + x + "px," + y + "px) rotate(" + -angle * 0.36 + "rad)";
    }
    function update(now: number) {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      vx += (-95 * x - 9 * vx) * dt;
      vy += (-145 * y - 14 * vy) * dt;
      x += vx * dt;
      y += vy * dt;
      if (Math.abs(x) + Math.abs(y) + Math.abs(vx) + Math.abs(vy) < 0.2) {
        x = y = vx = vy = 0;
      } else frame = requestAnimationFrame(update);
      draw();
    }
    function release(e: PointerEvent) {
      if (e.pointerId !== id) return;
      id = -1;
      last = performance.now();
      frame = requestAnimationFrame(update);
    }
    function start(e: PointerEvent) {
      if (e.button !== 0 || id !== -1 || (e.target as Element).closest("a"))
        return;
      cancelAnimationFrame(frame);
      id = e.pointerId;
      vx = vy = 0;
      ox = e.clientX - x;
      oy = e.clientY - y;
      card.setPointerCapture(id);
    }
    function move(e: PointerEvent) {
      if (e.pointerId !== id) return;
      const anchor = host!.getBoundingClientRect();
      const margin = card.offsetWidth / 2 + 8;
      x = Math.max(
        margin - anchor.left,
        Math.min(innerWidth - margin - anchor.left, e.clientX - ox),
      );
      y = Math.max(
        -strap.offsetHeight * 0.6,
        Math.min(innerHeight * 0.35, e.clientY - oy),
      );
      draw();
    }
    card.addEventListener("pointerdown", start);
    card.addEventListener("pointermove", move);
    card.addEventListener("lostpointercapture", release);
    vx = 170;
    last = performance.now();
    frame = requestAnimationFrame(update);
    return () => {
      cancelAnimationFrame(frame);
      card.removeEventListener("pointerdown", start);
      card.removeEventListener("pointermove", move);
      card.removeEventListener("lostpointercapture", release);
      card.style.transform = strap.style.transform = "";
    };
  }, [still, preview]);
  return (
    <div
      className="anchor"
      ref={root}
      style={
        {
          "--green": card.accent,
          "--card-bg": card.background,
          "--strap": card.strap,
          "--ink": card.foreground,
        } as React.CSSProperties
      }
    >
      <span className="keyring" aria-hidden />
      <b aria-hidden>
        <svg viewBox="0 0 120 14" preserveAspectRatio="none">
          {[20, 60, 100].map((x) => (
            <text
              key={x}
              x={x}
              y="11"
              textAnchor="middle"
              textLength="33"
              lengthAdjust="spacingAndGlyphs"
            >
              {name.trim().split(/\s+/)[0].toLowerCase()}
            </text>
          ))}
          <circle cx="40" cy="7" r="1.25" />
          <circle cx="80" cy="7" r="1.25" />
        </svg>
      </b>
      <article className="badge" aria-label="ID card">
        <Portrait name={name} src={card.photo} />
        <h2>{name}</h2>
        <small>{title}</small>
        <p>{locationName}</p>
        <Socials socials={socials.slice(0, 4)} />
      </article>
    </div>
  );
}
