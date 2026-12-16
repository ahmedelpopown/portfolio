"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { work } from "@/lib/content";
import { asset } from "@/lib/asset";
import { Fold } from "./Fold";
import styles from "./Work.module.css";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const wheelQuietMs = 175;
const swipeThreshold = 32;
const edge = 2;
const glideFallbackMs = 1550;

export function Work() {
  const gallery = useRef<HTMLDivElement>(null);
  const count = work.projects.length;

  useEffect(() => {
    const root = gallery.current;
    if (!root) return;
    const viewport = root.firstElementChild as HTMLElement;
    const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-work-panel]"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce)");
    const stations = Array.from(root.querySelectorAll<HTMLButtonElement>("[data-work-station]"));
    let frame = 0;
    let settleTimer: number | undefined;
    let moving = false;
    const queued: (() => void)[] = [];
    let shown = -1;
    let wheelAt = -Infinity;
    let wheelMode: "gallery" | "native" = "native";
    let touch: { x: number; y: number; dx: number; dy: number; target: EventTarget | null;
      mode: "pending" | "gallery" | "native" | "exit" } | null = null;

    const geometry = () => {
      const y = window.scrollY;
      const top = y + root.getBoundingClientRect().top;
      const span = Math.max(1, root.offsetHeight - viewport.offsetHeight);
      return { y, top, span, index: Math.round(clamp((y - top) / span) * (count - 1)) };
    };

    const show = (index: number, animate: boolean) => {
      if (index !== shown) {
        if (shown >= 0) panels[shown]?.removeAttribute("data-arriving");
        if (animate && shown >= 0) panels[index]?.setAttribute("data-arriving", "");
        panels[index]?.scrollTo({ top: 0, behavior: "instant" });
        stations.forEach((station, i) => {
          if (i === index) station.setAttribute("aria-current", "step");
          else station.removeAttribute("aria-current");
          station.toggleAttribute("data-passed", i < index);
        });
        root.dataset.project = String(index + 1);
        shown = index;
      }
      root.style.setProperty("--work-slide", `${-index * viewport.clientWidth}px`);
    };

    const paint = () => {
      frame = 0;
      root.toggleAttribute("data-horizontal", !reduced.matches);
      if (!reduced.matches) show(geometry().index, false);
      else {
        window.clearTimeout(settleTimer);
        moving = false;
        queued.length = 0;
        root.removeAttribute("data-glide");
        panels[shown]?.removeAttribute("data-arriving");
      }
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };

    const settled = () => {
      window.clearTimeout(settleTimer);
      moving = false;
      panels[shown]?.removeAttribute("data-arriving");
      queued.shift()?.();
    };
    const onRevealEnd = (event: AnimationEvent) => {
      if (moving && event.target instanceof HTMLElement && event.target.hasAttribute("data-work-reveal-end") &&
        panels[shown]?.contains(event.target)) settled();
    };
    const park = (index: number, animate = true) => {
      const { top, span } = geometry();
      root.toggleAttribute("data-glide", animate);
      window.scrollTo({ top: top + index * span / Math.max(1, count - 1), behavior: "instant" });
      show(index, animate);
      if (!animate) {
        window.clearTimeout(settleTimer);
        moving = false;
        queued.length = 0;
        panels[index]?.removeAttribute("data-arriving");
        return;
      }
      moving = true;
      window.clearTimeout(settleTimer);
      settleTimer = window.setTimeout(settled, glideFallbackMs);
    };
    const afterGlide = (action: () => void) => {
      if (moving) {
        if (queued.length < count) queued.push(action);
      } else action();
    };

    const scroller = (target: EventTarget | null, index: number, dir: number) => {
      const panel = panels[index];
      if (!panel) return null;
      // The pointer may be over the panel, a detail list, or its background.
      for (let node = target instanceof HTMLElement && panel.contains(target) ? target : panel;
        node && panel.contains(node); node = node.parentElement as HTMLElement) {
        if (node.scrollHeight <= node.clientHeight + edge || !/auto|scroll/.test(getComputedStyle(node).overflowY)) continue;
        if (dir > 0 ? node.scrollTop + node.clientHeight < node.scrollHeight - edge : node.scrollTop > edge) return node;
      }
      return null;
    };

    const destination = (dir: number, range: number) => {
      const { y, top, span, index } = geometry();
      const end = top + span;
      if (y < top - edge) return dir > 0 && y + range >= top - edge ? 0 : null;
      if (y > end + edge) return dir < 0 && y - range <= end + edge ? count - 1 : null;
      const next = index + dir;
      return next < 0 || next >= count ? null : next;
    };

    const onWheel = (event: WheelEvent) => {
      if (reduced.matches || event.ctrlKey || !event.cancelable) return;
      const raw = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
      if (!raw) return;
      const now = performance.now();
      const fresh = now - wheelAt >= wheelQuietMs;
      wheelAt = now;
      if (!fresh && wheelMode === "gallery") { event.preventDefault(); return; }
      if (fresh) wheelMode = "native";
      const { y, top, span, index } = geometry();
      const dir = Math.sign(raw);
      if (y >= top - edge && y <= top + span + edge && scroller(event.target, index, dir)) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY) && (y < top - edge || y > top + span + edge)) return;
      const distance = Math.abs(raw) * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewport.offsetHeight : 1);
      const next = destination(dir, distance);
      const inside = y >= top - edge && y <= top + span + edge;
      if (next === null && !(inside && moving)) return;
      event.preventDefault();
      wheelMode = "gallery";
      afterGlide(() => {
        const step = destination(dir, distance);
        if (step !== null) park(step);
        else window.scrollBy({ top: dir * distance, behavior: "smooth" });
      });
    };

    const onTouchStart = (event: TouchEvent) => {
      if (reduced.matches || event.touches.length !== 1) { touch = null; return; }
      const finger = event.touches[0];
      touch = { x: finger.clientX, y: finger.clientY, dx: 0, dy: 0, target: event.target, mode: "pending" };
    };
    const onTouchMove = (event: TouchEvent) => {
      const state = touch;
      if (!state || event.touches.length !== 1 || reduced.matches) { touch = null; return; }
      const finger = event.touches[0];
      state.dx = state.x - finger.clientX;
      state.dy = state.y - finger.clientY;
      const { y, top, span, index } = geometry();
      if (state.mode === "pending") {
        if (!event.cancelable) { state.mode = "native"; return; }
        if (Math.max(Math.abs(state.dx), Math.abs(state.dy)) < 5) return;
        const axis = Math.abs(state.dy) >= Math.abs(state.dx) ? state.dy : state.dx;
        const dir = Math.sign(axis);
        const inside = y >= top - edge && y <= top + span + edge;
        const vertical = axis === state.dy;
        if (inside && vertical && scroller(state.target, index, dir)) state.mode = "native";
        else if ((inside || vertical) && destination(dir, Math.abs(axis)) !== null) state.mode = "gallery";
        else if (inside && vertical && state.target instanceof Element && viewport.contains(state.target)) state.mode = "exit";
        else state.mode = "native";
      }
      if ((state.mode === "gallery" || state.mode === "exit") && event.cancelable) event.preventDefault();
    };
    const onTouchEnd = () => {
      const state = touch;
      touch = null;
      if (reduced.matches || !state || (state.mode !== "gallery" && state.mode !== "exit")) return;
      const axis = Math.abs(state.dy) >= Math.abs(state.dx) ? state.dy : state.dx;
      if (Math.abs(axis) < swipeThreshold) return;
      afterGlide(() => {
        const next = destination(Math.sign(axis), Math.abs(axis));
        if (next !== null) park(next);
        else if (state.mode === "exit") window.scrollBy({ top: state.dy, behavior: "smooth" });
      });
    };
    const onTouchCancel = () => { touch = null; };

    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      if (reduced.matches || event.altKey || event.ctrlKey || event.metaKey || event.defaultPrevented ||
        (target instanceof Element && target.closest("input, textarea, select, [contenteditable], button, summary"))) return;
      const dir = ["ArrowDown", "ArrowRight", "PageDown"].includes(event.key) ? 1 :
        ["ArrowUp", "ArrowLeft", "PageUp"].includes(event.key) ? -1 : 0;
      const { y, top, span, index } = geometry();
      if (!dir || y < top - edge || y > top + span + edge || scroller(target, index, dir)) return;
      const next = destination(dir, 0);
      if (next === null) return;
      event.preventDefault();
      if (!event.repeat) afterGlide(() => {
        const step = destination(dir, 0);
        if (step !== null) park(step);
      });
    };
    const revealFocusedPanel = (event: FocusEvent) => {
      if (reduced.matches || !(event.target instanceof HTMLElement) || !event.target.matches(":focus-visible")) return;
      const i = panels.findIndex((panel) => panel.contains(event.target as Node));
      if (i >= 0 && i !== geometry().index) park(i, false);
    };

    const chooseStation = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest("[data-work-station]") : null;
      if (reduced.matches || !target) return;
      const i = stations.indexOf(target as HTMLButtonElement);
      if (i >= 0) afterGlide(() => { if (i !== geometry().index) park(i); });
    };

    paint();
    root.addEventListener("animationend", onRevealEnd);
    root.addEventListener("click", chooseStation);
    root.addEventListener("focusin", revealFocusedPanel);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchmove", onTouchMove, { passive: false });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchCancel, { passive: true });
    window.addEventListener("keydown", onKey);
    reduced.addEventListener("change", schedule);
    return () => {
      root.removeEventListener("animationend", onRevealEnd);
      root.removeEventListener("click", chooseStation);
      root.removeEventListener("focusin", revealFocusedPanel);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchmove", onTouchMove);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchCancel);
      window.removeEventListener("keydown", onKey);
      reduced.removeEventListener("change", schedule);
      window.clearTimeout(settleTimer);
      cancelAnimationFrame(frame);
    };
  }, [count]);

  return (
    <section id="work" className={styles.work} aria-labelledby="work-heading">
      <div ref={gallery} className={styles.gallery} style={{ "--work-count": count } as CSSProperties}>
        <div className={styles.viewport}>
          <div className={styles.heading}>
            <h2 id="work-heading" className="eyebrow mono">
              <span className="n">{work.eyebrow.number}</span>
              <span>{work.eyebrow.label}</span>
              <span className="ln" aria-hidden="true" />
            </h2>
          </div>
          <div className={styles.track}>
            {work.projects.map((project) => (
              <article className={styles.panel} data-work-panel="" key={project.title}>
                <figure className={styles.frame}>
                  <div className={`${styles.frameTop} mono`} aria-hidden="true">
                    <span><i /> Project {project.index}</span>
                    <span>Preview</span>
                  </div>
                  <picture className={styles.media}>
                    <source type="image/webp" srcSet={asset(project.image)} />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={asset(project.image.replace(/\.webp$/, ".jpg"))} alt={project.imageAlt}
                      width={1140} height={641} loading="lazy" decoding="async" />
                  </picture>
                </figure>
                <div className={styles.copy}>
                  <h3>{project.title}</h3>
                  <p>{project.line}</p>
                  {(project.link || project.repo) && (
                    <a className={styles.primary} href={project.link?.href ?? project.repo?.href} target="_blank" rel="noopener" data-cursor="Open">
                      {project.link ? "View Project" : "View Code"}
                      <span aria-hidden="true">↗</span>
                    </a>
                  )}
                  <div className={`${styles.meta} mono`} data-work-reveal-end="">
                    <span>{project.stack.join(" · ")}</span>
                    {project.link && project.repo && <a href={project.repo.href} target="_blank" rel="noopener">{project.repo.label}</a>}
                  </div>
                  {project.detail && (
                    <Fold className={`fold ${styles.fold}`} openLabel="What it does" closeLabel="Close">
                      <ul>{project.detail.map((item) => <li key={item}>{item}</li>)}</ul>
                    </Fold>
                  )}
                </div>
              </article>
            ))}
          </div>
          <nav className={styles.stationRail} aria-label="Project track">
            <span className="mono" aria-hidden="true">Project index</span>
            <i className={styles.stationRule} aria-hidden="true" />
            <div className={styles.stations}>
            {work.projects.map((project, i) => (
              <button key={project.title} type="button" data-work-station="" title={project.title}
                aria-label={`Project ${i + 1} of ${count}: ${project.title}`}>
                <span aria-hidden="true" />
              </button>
            ))}
            </div>
          </nav>
        </div>
      </div>
    </section>
  );
}
