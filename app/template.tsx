"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
export default function Template({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  useEffect(() => {
    if (
      path.startsWith("/admin") ||
      !window.IntersectionObserver ||
      matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) {
            entry.target.classList.add("revealed");
            observer.unobserve(entry.target);
          }
      },
      { threshold: 0.04 },
    );
    const nodes = document.querySelectorAll(
      "main .columns article,main .showcase article,main .postRow,main .skillGrid li,main .bio,main .visitor",
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [path]);
  return children;
}
