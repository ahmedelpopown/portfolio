"use client";

import { useEffect, useRef } from "react";

type Props = {
  children: React.ReactNode;
  cursor?: string;
};

/** A work card that tilts in 3D under the pointer and carries a glow that follows it. */
export function TiltCard({ children, cursor }: Props) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const card = ref.current;
    if (!card) return;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reducedMotion) return;

    let raf = 0;
    let tiltX = 0;
    let tiltY = 0;

    const onMove = (e: PointerEvent) => {
      const rect = card.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      tiltX = (py - 0.5) * -7;
      tiltY = (px - 0.5) * 9;
      card.style.setProperty("--mx", `${(px * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${(py * 100).toFixed(1)}%`);
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          card.style.transform = `perspective(900px) rotateX(${tiltX.toFixed(2)}deg) rotateY(${tiltY.toFixed(
            2,
          )}deg) translateZ(0)`;
        });
      }
    };

    const onLeave = () => {
      card.style.transform = "perspective(900px) rotateX(0) rotateY(0)";
      card.style.setProperty("--mx", "50%");
      card.style.setProperty("--my", "50%");
    };

    card.addEventListener("pointermove", onMove);
    card.addEventListener("pointerleave", onLeave);
    return () => {
      card.removeEventListener("pointermove", onMove);
      card.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <article className="card tilt" data-reveal="" data-cursor={cursor} ref={ref}>
      {children}
    </article>
  );
}
