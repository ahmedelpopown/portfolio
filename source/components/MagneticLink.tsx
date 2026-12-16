"use client";

import { useEffect, useRef } from "react";

type Props = {
  href: string;
  children: React.ReactNode;
  solid?: boolean;
  cursor?: string;
};

/** A button that leans toward the pointer. Desktop pointers only. */
export function MagneticLink({ href, children, solid, cursor }: Props) {
  const ref = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reducedMotion) return;

    const onMove = (e: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      const dx = (e.clientX - (rect.left + rect.width / 2)) / rect.width;
      const dy = (e.clientY - (rect.top + rect.height / 2)) / rect.height;
      el.style.transform = `translate(${(dx * 14).toFixed(1)}px,${(dy * 10).toFixed(1)}px)`;
    };
    const onLeave = () => {
      el.style.transform = "translate(0,0)";
    };

    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <a ref={ref} href={href} className={`btn magnetic${solid ? " solid" : ""}`} data-cursor={cursor}>
      <span>{children}</span>
    </a>
  );
}
