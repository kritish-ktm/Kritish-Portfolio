"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { useStill } from "./ui";

export default function Network() {
  const path = usePathname();
  const still = useStill();
  const ref = useRef<HTMLCanvasElement>(null);
  const enabled = !still && !path.startsWith("/admin");
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let frame = 0,
      last = 0,
      width = 0,
      height = 0;
    let nodes: { x: number; y: number; phase: number }[] = [];
    const pointer = { x: 0, y: 0, active: false };
    let px = 0,
      py = 0,
      intensity = 0;
    function follow(event: PointerEvent) {
      // The badge captures its pointer, so this also covers moves outside its bounds.
      if (event.target instanceof Element && event.target.closest(".anchor")) {
        leave();
        intensity = 0;
        return;
      }
      if (!event.isPrimary) return;
      pointer.x = event.clientX;
      pointer.y = event.clientY;
      if (!pointer.active && intensity < 0.01) {
        px = pointer.x;
        py = pointer.y;
      }
      pointer.active = true;
    }
    function leave() {
      pointer.active = false;
    }
    function release(event: PointerEvent) {
      if (event.pointerType !== "mouse") leave();
    }
    function resize() {
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      const scale = Math.min(devicePixelRatio, 1.5);
      canvas!.width = width * scale;
      canvas!.height = height * scale;
      ctx!.setTransform(scale, 0, 0, scale, 0, 0);
      const count = Math.min(
        150,
        Math.ceil((width * height) / (width < 720 ? 7600 : 11200)),
      );
      nodes = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        phase: Math.random() * Math.PI * 2,
      }));
    }
    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (now - last < 1000 / 30 - 1) return;
      last = now;
      const t = now / 1000;
      const reach =
        width < 720
          ? 152
          : Math.max(202, Math.sqrt((width * height) / 150) * 1.85);
      const radius = reach * 1.25;
      px += (pointer.x - px) * 0.42;
      py += (pointer.y - py) * 0.42;
      intensity += ((pointer.active ? 1 : 0) - intensity) * 0.15;
      ctx.clearRect(0, 0, width, height);
      const points = nodes.map(({ x, y, phase: p }) => {
        x += 24 * Math.sin(t * 0.36 + p);
        y += 29 * Math.cos(t * 0.29 + 2 * p);
        const dx = px - x,
          dy = py - y;
        const pull = intensity * Math.max(0, 1 - Math.hypot(dx, dy) / radius);
        return { x: x + dx * pull * 0.85, y: y + dy * pull * 0.85, pull };
      });
      if (intensity > 0.01) {
        ctx.globalAlpha = intensity;
        const glow = ctx.createRadialGradient(px, py, 0, px, py, radius * 0.72);
        glow.addColorStop(0, "#25ff9d35");
        glow.addColorStop(1, "#25ff9d00");
        ctx.fillStyle = glow;
        ctx.fillRect(px - radius, py - radius, radius * 2, radius * 2);
        ctx.strokeStyle = "#88ffcd";
        ctx.beginPath();
        ctx.arc(px, py, 8, 0, Math.PI * 2);
        ctx.stroke();
        for (const a of points) {
          if (!a.pull) continue;
          ctx.globalAlpha = Math.min(0.95, a.pull * 1.65);
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(a.x, a.y);
          ctx.stroke();
        }
      }
      ctx.strokeStyle = "#25db88";
      ctx.lineWidth = 1.1;
      for (const [i, a] of points.entries()) {
        for (let j = 0; j < i; j++) {
          const dx = points[j].x - a.x,
            dy = points[j].y - a.y;
          const weight = 1 - Math.sqrt(dx * dx + dy * dy) / reach;
          if (weight <= 0) continue;
          ctx.globalAlpha = Math.min(0.95, weight * (0.78 + a.pull * 0.45));
          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(points[j].x, points[j].y);
          ctx.stroke();
          const progress = (t * 0.42 + nodes[i].phase + j * 0.73) % 4;
          if (progress < 1) {
            ctx.globalAlpha =
              Math.min(1, weight * 2) * Math.sin(progress * Math.PI);
            ctx.fillStyle = "#91ffd2";
            ctx.beginPath();
            ctx.arc(
              a.x + dx * progress,
              a.y + dy * progress,
              1.7,
              0,
              Math.PI * 2,
            );
            ctx.fill();
          }
        }
        ctx.fillStyle = a.pull > 0.15 ? "#bdffdf" : "#34f69a";
        ctx.globalAlpha = Math.min(
          1,
          0.8 + 0.18 * Math.sin(t * 1.6 + nodes[i].phase) + a.pull,
        );
        ctx.beginPath();
        ctx.arc(a.x, a.y, 2.3 + a.pull * 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha *= 0.14;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 6 + a.pull * 5, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    function visibility() {
      cancelAnimationFrame(frame);
      if (!document.hidden) frame = requestAnimationFrame(draw);
    }
    resize();
    visibility();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", follow, { passive: true });
    window.addEventListener("pointerdown", follow, { passive: true });
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", leave);
    document.documentElement.addEventListener("pointerleave", leave);
    window.addEventListener("blur", leave);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", follow);
      window.removeEventListener("pointerdown", follow);
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", leave);
      document.documentElement.removeEventListener("pointerleave", leave);
      window.removeEventListener("blur", leave);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, [enabled]);
  return enabled ? (
    <canvas
      ref={ref}
      aria-hidden
      className={path === "/" ? "network home" : "network"}
    />
  ) : null;
}
