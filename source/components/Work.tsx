"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import { work } from "@/lib/content";
import { asset } from "@/lib/asset";
import { Fold } from "./Fold";
import styles from "./Work.module.css";

const clamp = (value: number) => Math.min(1, Math.max(0, value));
const first = .1;
const last = .9;

export function Work() {
  const gallery = useRef<HTMLDivElement>(null);
  const count = work.projects.length;

  useEffect(() => {
    const root = gallery.current;
    if (!root) return;
    const viewport = root.firstElementChild as HTMLElement;
    const panels = Array.from(root.querySelectorAll<HTMLElement>("[data-work-panel]"));
    const reduced = matchMedia("(prefers-reduced-motion: reduce), (max-height: 550px)");
    let frame = 0;

    const paint = () => {
      frame = 0;
      root.toggleAttribute("data-horizontal", !reduced.matches);
      if (reduced.matches) return;
      const span = root.offsetHeight - viewport.offsetHeight;
      const progress = span > 0 ? clamp(-root.getBoundingClientRect().top / span) : 0;
      const slide = clamp((progress - first) / (last - first)) * (count - 1);
      root.style.setProperty("--work-slide", String(-slide * viewport.clientWidth) + "px");
      root.style.setProperty("--work-progress", String(1 - progress));
    };

    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const revealFocusedPanel = (event: FocusEvent) => {
      if (reduced.matches || !(event.target instanceof HTMLElement) || !event.target.matches(":focus-visible")) return;
      const index = panels.findIndex((panel) => panel.contains(event.target as Node));
      if (index < 0 || Math.abs(panels[index].getBoundingClientRect().left) < 2) return;
      const progress = first + (last - first) * index / Math.max(1, count - 1);
      const top = window.scrollY + root.getBoundingClientRect().top;
      window.scrollTo({ top: top + progress * (root.offsetHeight - viewport.offsetHeight), behavior: "instant" });
    };

    paint();
    root.addEventListener("focusin", revealFocusedPanel);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    return () => {
      root.removeEventListener("focusin", revealFocusedPanel);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
      cancelAnimationFrame(frame);
    };
  }, [count]);

  return (
    <section id="work" className={styles.work} aria-labelledby="work-heading">
      <div className="wrap" style={{paddingBlock: 0}}>
        <h2 id="work-heading" className="eyebrow mono">
          <span className="n">{work.eyebrow.number}</span>
          <span>{work.eyebrow.label}</span>
          <span className="ln" aria-hidden="true" />
        </h2>
      </div>
      <div ref={gallery} className={styles.gallery} style={{ "--work-count": count } as CSSProperties}>
        <div className={styles.viewport}>
          <div className={styles.track}>
            {work.projects.map((project) => (
              <article className={styles.panel} data-work-panel="" key={project.title}>
                <picture className={styles.media}>
                  <source type="image/webp" srcSet={asset(project.image)} />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={asset(project.image.replace(/\.webp$/, ".jpg"))} alt={project.imageAlt}
                    width={1140} height={641} loading="lazy" decoding="async" />
                </picture>
                <div className={styles.copy}>
                  <h3>{project.title}</h3>
                  <p>{project.line}</p>
                  {(project.link || project.repo) && (
                    <a className={styles.primary} href={project.link?.href ?? project.repo?.href} target="_blank" rel="noopener">
                      {project.link ? "View Project" : "View Code"}
                    </a>
                  )}
                  <div className={`${styles.meta} mono`}>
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
          <svg className={styles.ring} viewBox="0 0 160 160" aria-hidden="true" focusable="false">
            <circle className={styles.ringBase} cx="80" cy="80" r="68" />
            <circle className={styles.ringFill} cx="80" cy="80" r="68" pathLength="1" transform="rotate(-90 80 80)" />
          </svg>
        </div>
      </div>
    </section>
  );
}
