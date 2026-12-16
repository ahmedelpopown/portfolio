"use client";

import { useEffect, useRef, useState } from "react";
import { about } from "@/lib/content";
import { asset } from "@/lib/asset";

/**
 * The About figure: his cut-out standing on the page, with depth.
 *
 * Layers, back to front, each moving at its own rate so the parallax reads as
 * space rather than a flat skew:
 *   .fp-glow   accent halo, moves least and opposite to the pointer
 *   .fp-tilt   rotateX / rotateY toward the pointer, up to 8 degrees
 *   .fp-float  idle float, 5px on a 6.5s cycle (CSS)
 *   .fp-breathe  a 1.008 scale on a 9s cycle, so the two never sync (CSS)
 *   .fp-frame  fixed 3:4 box, image fitted whole inside it
 *
 * Pointer tracking is desktop only. Touch and narrow screens get a scroll-linked
 * parallax instead: the figure drifts 20px, the glow 8px. `prefers-reduced-motion`
 * turns all of it off and leaves a static figure.
 *
 * Only transform and opacity are animated, and the loop stops when the figure is
 * off screen.
 */
export function PortraitFigure() {
  const slides = about.slides;
  const [index, setIndex] = useState(0);
  const slide = slides[index];
  const stage = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const stageEl = stage.current;
    const tiltEl = tilt.current;
    const glowEl = glow.current;
    if (!stageEl || !tiltEl || !glowEl) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    // wide screens tilt to the pointer; narrow ones get scroll parallax
    const wide = window.matchMedia("(min-width: 900px)");
    if (reduce.matches) return;

    // the pointer is tracked across the About grid, not just the figure
    const area = (stageEl.closest(".about-grid") ?? stageEl) as HTMLElement;

    const target = { x: 0, y: 0 };
    const current = { x: 0, y: 0 };
    let scrollY = 0;
    let currentScroll = 0;
    let frame = 0;
    let running = false;

    const apply = () => {
      if (wide.matches) {
        tiltEl.style.transform =
          `rotateX(${(-current.y * 8).toFixed(2)}deg) rotateY(${(current.x * 8).toFixed(2)}deg) ` +
          `translate3d(${(current.x * 4).toFixed(2)}px, ${(-current.y * 4).toFixed(2)}px, 0)`;
        glowEl.style.transform =
          `translateX(-50%) translate3d(${(-current.x * 9).toFixed(2)}px, ${(current.y * 6).toFixed(2)}px, 0)`;
      } else {
        tiltEl.style.transform = `translate3d(0, ${currentScroll.toFixed(2)}px, 0)`;
        glowEl.style.transform = `translateX(-50%) translate3d(0, ${(currentScroll * 0.4).toFixed(2)}px, 0)`;
      }
    };

    const tick = () => {
      if (!running) return;
      current.x += (target.x - current.x) * 0.085;
      current.y += (target.y - current.y) * 0.085;
      if (!wide.matches) {
        // one layout read per frame, on a single element
        const rect = stageEl.getBoundingClientRect();
        const mid = rect.top + rect.height / 2;
        const p = Math.max(-1, Math.min(1, (window.innerHeight / 2 - mid) / window.innerHeight));
        scrollY = p * 20;
      }
      currentScroll += (scrollY - currentScroll) * 0.12;
      apply();
      frame = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (running) return;
      running = true;
      frame = window.requestAnimationFrame(tick);
    };
    const stop = () => {
      running = false;
      window.cancelAnimationFrame(frame);
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!wide.matches) return;
      const rect = area.getBoundingClientRect();
      target.x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1));
      target.y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1));
    };
    const onPointerLeave = () => {
      target.x = 0;
      target.y = 0;
    };

    area.addEventListener("pointermove", onPointerMove, { passive: true });
    area.addEventListener("pointerleave", onPointerLeave, { passive: true });

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) start();
            else stop();
          }
        },
        { rootMargin: "10% 0px" },
      );
      observer.observe(stageEl);
    } else {
      start();
    }

    const onMotionChange = () => {
      if (reduce.matches) {
        stop();
        tiltEl.style.transform = "";
        glowEl.style.transform = "";
      } else {
        start();
      }
    };
    reduce.addEventListener("change", onMotionChange);

    return () => {
      stop();
      observer?.disconnect();
      area.removeEventListener("pointermove", onPointerMove);
      area.removeEventListener("pointerleave", onPointerLeave);
      reduce.removeEventListener("change", onMotionChange);
    };
  }, []);

  return (
    <figure className="figure-photo" data-reveal="">
      <div className="fp-stage" ref={stage}>
        <span className="fp-glow" ref={glow} aria-hidden="true" />
        <div className="fp-enter">
          <div className="fp-tilt" ref={tilt}>
            <div className="fp-float">
              <div className="fp-breathe">
                <div className="fp-frame">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    key={slide.src}
                    className={"fp-img fp-slide " + (slide.cut ? "fp-img-cut" : "fp-img-photo")}
                    src={asset(slide.src)}
                    width={slide.width}
                    height={slide.height}
                    alt={slide.alt}
                    loading={index === 0 ? "eager" : "lazy"}
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <figcaption className="fp-cap mono">
        <span aria-live="polite">{slide.caption}</span>
        <div className="fp-nav">
          <div className="fp-dots" role="tablist" aria-label="Portraits">
            {slides.map((s, i) => (
              <button
                key={s.src}
                type="button"
                role="tab"
                aria-current={i === index}
                aria-label={"Portrait " + (i + 1)}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
          <button
            type="button"
            aria-label="Previous portrait"
            onClick={() => setIndex((index - 1 + slides.length) % slides.length)}
          >
            <span aria-hidden="true">&larr;</span>
          </button>
          <button
            type="button"
            aria-label="Next portrait"
            onClick={() => setIndex((index + 1) % slides.length)}
          >
            <span aria-hidden="true">&rarr;</span>
          </button>
        </div>
      </figcaption>
      <p className="fp-text">{slide.text}</p>
    </figure>
  );
}
