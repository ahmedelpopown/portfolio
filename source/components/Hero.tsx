"use client";

import { useEffect, useRef } from "react";
import type { CSSProperties } from "react";
import { hero, site } from "@/lib/content";
import { MagneticLink } from "./MagneticLink";
import { RobotCanvas } from "./RobotCanvas";

const nameLines = hero.nameLines.map((line, index) => ({
  line,
  offset: hero.nameLines.slice(0, index).join("").length,
}));

export function Hero() {
  const nameRef = useRef<HTMLHeadingElement>(null);
  const readoutRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const name = nameRef.current;
    const readout = readoutRef.current;
    let raf = 0;

    const update = () => {
      raf = 0;
      const vh = window.innerHeight;
      const max = document.documentElement.scrollHeight - vh || 1;
      const y = window.scrollY || 0;
      const progress = Math.min(1, Math.max(0, y / max));
      const heroProgress = Math.min(1, Math.max(0, y / (vh * 0.9)));

      name?.style.setProperty("--hp", heroProgress.toFixed(3));
      if (readout) readout.textContent = `${`0${Math.round(progress * 100)}`.slice(-2)} / 100`;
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

  return (
    <section className="hero">
      <RobotCanvas />
      <div className="hero-glow-wrap" aria-hidden="true" data-par="52">
        <div className="hero-glow" />
      </div>

      <div className="hero-in">
        <div className="hero-top">
          <span className="mono">{site.role}</span>
          <span className="mono">{site.coords}</span>
        </div>

        <h1 className="hero-name" ref={nameRef}>
          {nameLines.map(({ line, offset }, lineIndex) => (
            <span key={line} className={lineIndex === 0 ? "ln" : "ln ln2"}>
              {line.split("").map((char, charIndex) => (
                <span
                  key={`${line}-${charIndex}`}
                  className="ch"
                  style={{ "--i": offset + charIndex } as CSSProperties}
                >
                  {char}
                </span>
              ))}
            </span>
          ))}
        </h1>

        <div className="hero-foot">
          <p className="hero-pitch">{hero.pitch}</p>
          <div className="hero-cta">
            <MagneticLink href={hero.primaryCta.href} solid>
              {hero.primaryCta.label}
            </MagneticLink>
            <MagneticLink href={hero.secondaryCta.href}>{hero.secondaryCta.label}</MagneticLink>
          </div>
        </div>

        <div
          className="hero-top"
          style={{ margin: "22px 0 0", borderTop: "1px solid var(--line)", paddingTop: 14 }}
        >
          <div className="scroll-cue">
            <i aria-hidden="true" />
            <span className="mono">{hero.scrollCue}</span>
          </div>
          <span className="mono" ref={readoutRef}>
            {hero.readout}
          </span>
        </div>
      </div>
    </section>
  );
}
