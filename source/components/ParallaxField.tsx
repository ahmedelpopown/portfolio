"use client";

import { useEffect } from "react";

/**
 * One scroll loop for the whole page.
 *
 * Any element marked with `data-par="<px>"` drifts by that many pixels as it
 * crosses the viewport: negative moves against the scroll, positive with it.
 * The offset is written to `--par` on the element, and CSS turns it into a
 * transform, so nothing here touches layout or React state.
 *
 * Only elements near the viewport are measured, one `getBoundingClientRect`
 * each per frame, and the loop is a single rAF for the whole document.
 *
 * `prefers-reduced-motion` removes every offset and unbinds the listeners, and
 * switching the preference back restores them.
 */
export function ParallaxField() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    let items: HTMLElement[] = [];
    let frame = 0;

    const scan = () => {
      items = Array.from(document.querySelectorAll<HTMLElement>("[data-par]"));
    };

    const apply = () => {
      frame = 0;
      if (reduce.matches) return;
      const vh = window.innerHeight || 1;
      for (const el of items) {
        const speed = Number.parseFloat(el.dataset.par || "0");
        if (!speed) continue;
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -vh * 0.4 || rect.top > vh * 1.4) continue;
        const centre = rect.top + rect.height / 2;
        const progress = Math.max(-1.2, Math.min(1.2, (centre - vh / 2) / vh));
        el.style.setProperty("--par", `${(progress * speed).toFixed(2)}px`);
      }
    };

    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(apply);
    };

    const clear = () => {
      for (const el of items) el.style.removeProperty("--par");
    };

    const bind = () => {
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
    };
    const unbind = () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };

    scan();
    apply();
    if (reduce.matches) {
      clear();
    } else {
      bind();
    }

    // Images settling in change every position below them.
    const settle = [
      window.setTimeout(() => {
        scan();
        apply();
      }, 700),
      window.setTimeout(() => {
        scan();
        apply();
      }, 2200),
    ];

    const onMotionChange = () => {
      if (reduce.matches) {
        unbind();
        clear();
      } else {
        scan();
        bind();
        apply();
      }
    };
    reduce.addEventListener("change", onMotionChange);

    return () => {
      unbind();
      reduce.removeEventListener("change", onMotionChange);
      settle.forEach((id) => window.clearTimeout(id));
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return null;
}
