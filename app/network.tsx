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
    function resize() {
      width = canvas!.clientWidth;
      height = canvas!.clientHeight;
      const scale = Math.min(devicePixelRatio, 1.5);
      canvas!.width = width * scale;
      canvas!.height = height * scale;
      ctx!.setTransform(scale, 0, 0, scale, 0, 0);
      const count = Math.min(
        110,
        Math.ceil((width * height) / (width < 720 ? 8500 : 12500)),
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
      const reach = width < 720 ? 145 : 205;
      ctx.clearRect(0, 0, width, height);
      const points = nodes.map(({ x, y, phase: p }) => ({
        x: x + 24 * Math.sin(t * 0.36 + p),
        y: y + 29 * Math.cos(t * 0.29 + 2 * p),
      }));
      ctx.strokeStyle = "#25db88";
      ctx.lineWidth = 0.85;
      for (const [i, a] of points.entries()) {
        for (let j = 0; j < i; j++) {
          const dx = points[j].x - a.x,
            dy = points[j].y - a.y;
          const weight = 1 - Math.sqrt(dx * dx + dy * dy) / reach;
          if (weight <= 0) continue;
          ctx.globalAlpha = weight * 0.55;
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
        ctx.fillStyle = "#34f69a";
        ctx.globalAlpha = 0.6 + 0.25 * Math.sin(t * 1.6 + nodes[i].phase);
        ctx.beginPath();
        ctx.arc(a.x, a.y, 1.8, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha *= 0.14;
        ctx.beginPath();
        ctx.arc(a.x, a.y, 5, 0, Math.PI * 2);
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
    document.addEventListener("visibilitychange", visibility);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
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
