"use client";

import { useEffect, useRef } from "react";

/**
 * Custom cursor, desktop only: a dot that trails the pointer, a ring that
 * follows behind it, and a label over links and cards.
 */
export function Cursor() {
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reducedMotion) return;

    const dot = dotRef.current;
    const ring = ringRef.current;
    const label = labelRef.current;
    if (!dot || !ring || !label) return;

    document.body.classList.add("has-cur");

    let mouseX = window.innerWidth / 2;
    let mouseY = window.innerHeight / 2;
    let dotX = mouseX;
    let dotY = mouseY;
    let ringX = mouseX;
    let ringY = mouseY;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      label.style.left = `${mouseX}px`;
      label.style.top = `${mouseY}px`;
    };

    const frame = () => {
      dotX += (mouseX - dotX) * 0.5;
      dotY += (mouseY - dotY) * 0.5;
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      dot.style.transform = `translate3d(${dotX.toFixed(1)}px,${dotY.toFixed(1)}px,0)`;
      ring.style.transform = `translate3d(${ringX.toFixed(1)}px,${ringY.toFixed(1)}px,0)`;
      raf = requestAnimationFrame(frame);
    };

    const INTERACTIVE = "a,button,[data-cursor]";
    const onOver = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target.closest(INTERACTIVE) : null;
      if (!target) return;
      const text =
        target.getAttribute("data-cursor") ||
        (target.classList.contains("btn") ? "Go" : target.classList.contains("crow") ? "Open" : "");
      label.textContent = text;
      document.body.classList.add("cur-hot");
    };
    const onOut = (e: PointerEvent) => {
      const target = e.target instanceof Element ? e.target.closest(INTERACTIVE) : null;
      if (target) document.body.classList.remove("cur-hot");
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerover", onOver);
    document.addEventListener("pointerout", onOut);
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerover", onOver);
      document.removeEventListener("pointerout", onOut);
      document.body.classList.remove("has-cur", "cur-hot");
    };
  }, []);

  return (
    <>
      <div className="cur" aria-hidden="true" ref={dotRef} />
      <div className="cur-r" aria-hidden="true" ref={ringRef} />
      <div className="cur-lbl" aria-hidden="true" ref={labelRef}>
        VIEW
      </div>
    </>
  );
}
