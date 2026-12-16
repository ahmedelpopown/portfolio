"use client";

import { useEffect, useRef, useState } from "react";
import { site } from "@/lib/content";

/** A short intro wipe: 0 → 100, then fade out and unmount. */
export function Preloader() {
  const [leaving, setLeaving] = useState(false);
  const [gone, setGone] = useState(false);
  const barRef = useRef<HTMLElement>(null);
  const numRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      setGone(true);
      return;
    }

    let raf = 0;
    let timer = 0;
    const start = performance.now();

    const step = () => {
      const p = Math.min(1, (performance.now() - start) / 820);
      const eased = 1 - Math.pow(1 - p, 3);
      if (barRef.current) barRef.current.style.transform = `scaleX(${eased.toFixed(3)})`;
      if (numRef.current) numRef.current.textContent = `${eased * 100 < 10 ? "0" : ""}${Math.round(eased * 100)}`;
      if (p < 1) {
        raf = requestAnimationFrame(step);
      } else {
        timer = window.setTimeout(() => {
          setLeaving(true);
          timer = window.setTimeout(() => setGone(true), 900);
        }, 180);
      }
    };

    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(timer);
    };
  }, []);

  if (gone) return null;

  return (
    <div id="pre" aria-hidden="true" className={leaving ? "done" : undefined}>
      <div className="pwrap">
        <div className="plabel mono">
          <span>{site.name.toUpperCase()}</span>
          <span className="pnum" ref={numRef}>
            00
          </span>
        </div>
        <div className="pbar">
          <i ref={barRef} />
        </div>
      </div>
    </div>
  );
}
