import type { CSSProperties } from "react";
import { about } from "@/lib/content";
import { PortraitFigure } from "./PortraitFigure";
import { ExperienceSlides } from "./ExperienceSlides";
import { Training } from "./Training";

/** The stack line scrolls through two copies of the list, so the loop is seamless. */
const stackLoop = [...about.chips, ...about.chips];

export function About() {
  return (
    <section className="wrap" id="about">
      <div className="eyebrow mono" data-reveal="">
        <span className="n">{about.eyebrow.number}</span>
        <span>{about.eyebrow.label}</span>
        <span className="ln" aria-hidden="true" />
      </div>

      <div className="about-grid">
        <div className="about-left">
          <h2 className="about-lede" data-reveal="mask-lines">
            {about.lede.map((line, index) => (
              <span className="ln" key={line.text}>
                <span style={{ "--i": index } as CSSProperties}>
                  {line.em ? <em>{line.text}</em> : line.text}
                </span>
              </span>
            ))}
          </h2>

          <div className="about-proof" data-reveal="">
            <div className="proof-head mono">
              <span>At a glance</span>
              <span className="proof-rule" aria-hidden="true" />
            </div>

            <dl className="proof-grid">
              {about.facts.map((fact, index) => (
                <div
                  className="proof-cell"
                  key={fact.key}
                  style={{ "--i": index } as CSSProperties}
                >
                  <dt>{fact.key}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>

            <div className="stack-row">
              <span className="stack-label">Stack</span>
              <div className="stack-mq" aria-hidden="true">
                <div className="stack-mq-t">
                  {stackLoop.map((chip, index) => (
                    <span key={`${chip}-${index}`}>{chip}</span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="about-side">
          <PortraitFigure />

          <div className="about-body">
            {about.paragraphs.map((paragraph) => (
              <p key={paragraph} data-reveal="">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </div>

      <ExperienceSlides />
      <Training />
    </section>
  );
}
