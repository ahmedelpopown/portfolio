"use client";

import { useEffect, useRef, useState } from "react";
import { stack } from "@/lib/content";

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/**
 * A section that pins while the page scrolls past it and swaps three slides.
 * The scroll handler is throttled with requestAnimationFrame; the slide index
 * only re-renders React when it actually changes.
 */
export function PinnedStack() {
  const sectionRef = useRef<HTMLElement>(null);
  const railRef = useRef<HTMLElement>(null);
  const ghostRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const [ghostIndex, setGhostIndex] = useState(0);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const rect = section.getBoundingClientRect();
      const total = section.offsetHeight - window.innerHeight || 1;
      const progress = clamp01(-rect.top / total);

      if (railRef.current) railRef.current.style.transform = `scaleX(${progress.toFixed(3)})`;
      if (ghostRef.current) ghostRef.current.style.setProperty("--gx", `${((0.5 - progress) * 70).toFixed(1)}px`);

      setActive(progress < 0.36 ? 0 : progress < 0.7 ? 1 : 2);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  // The big outlined word fades out, changes, fades back in.
  useEffect(() => {
    const timer = window.setTimeout(() => setGhostIndex(active), 180);
    return () => window.clearTimeout(timer);
  }, [active]);

  return (
    <section className="pin" id="stack" ref={sectionRef}>
      <div className="pin-in">
        <div className="pin-head">
          <div className="eyebrow mono" style={{ margin: 0 }}>
            <span className="n">{stack.eyebrow.number}</span>
            <span>{stack.eyebrow.label}</span>
          </div>
          <div className="pin-big">
            <b>0{active + 1}</b>
            <span>/03</span>
          </div>
        </div>

        <div className="pin-stage">
          <div
            className={`pin-ghost${ghostIndex !== active ? " swap" : ""}${"visual" in stack.slides[ghostIndex] ? " hidden" : ""}`}
            aria-hidden="true"
            ref={ghostRef}
          >
            {stack.slides[ghostIndex].ghost}
          </div>

          {stack.slides.map((slide, index) => (
            <article
              key={slide.title}
              className={`pin-slide${index === active ? " on" : ""}${"visual" in slide ? " has-visual" : ""}`}
            >
              <div className="pin-copy">
                <span className="mono" style={{ color: "var(--accent)" }}>
                  {slide.label}
                </span>
                <h3>{slide.title}</h3>
                <p>{slide.body}</p>
                <div className="tags">
                  {slide.tags.map((tag) => (
                    <span className="chip" key={tag}>
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {"visual" in slide && slide.visual === "code-page" ? (
                <div className="pin-visual" aria-hidden="true">
                  <div className="pv-page">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/projects/foodify.webp" alt="" loading="lazy" decoding="async" />
                    <span className="pv-bar">
                      <i />
                      <i />
                      <i />
                      <em>foodify / menu</em>
                    </span>
                  </div>
                  <pre className="pv-code mono">
{`Route::get('/menu/{slug}', [MenuController::class, 'show'])
    ->middleware('cache.headers:public;max_age=60')
    ->name('menu.show');

return view('menu.index', [
    'items' => Menu::with('category')
        ->where('active', true)
        ->orderBy('position')
        ->get(),
]);`}
                  </pre>
                </div>
              ) : null}
            </article>
          ))}
        </div>

        <div className="pin-foot">
          <span className="mono">{stack.footHint}</span>
          <div className="rail">
            <i ref={railRef} />
          </div>
          <div className="pin-dots">
            {stack.slides.map((slide, index) => (
              <b key={slide.ghost} className={index === active ? "on" : undefined} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
