"use client";

import { useState } from "react";
import type { CSSProperties, KeyboardEvent } from "react";
import { companies, experienceNote } from "@/lib/content";

/**
 * Experience as a list of companies. Clicking a company opens its own slides
 * inside it; picking a slide fills the stage on the right.
 *
 * Every slide picks a visual shape from its `kind` in lib/content.ts:
 * "code" reads as a workbench, "note" as a pull quote, "list" as numbered rows,
 * "project" as a project card. Renders nothing while the data file is empty.
 */
export function ExperienceSlides() {
  const [openCompany, setOpenCompany] = useState(0);
  const [slideIndex, setSlideIndex] = useState(0);

  if (companies.length === 0) return null;

  // openCompany is -1 when the open company is collapsed, so both lookups can
  // legitimately come back empty; the stage below handles that case.
  const company = companies[openCompany];
  const slide = company
    ? company.slides[Math.min(slideIndex, company.slides.length - 1)]
    : undefined;
  const hasPlaceholder = companies.some(
    (entry) => entry.placeholder || entry.slides.some((item) => item.placeholder),
  );

  const openCompanyAt = (index: number) => {
    setOpenCompany(index);
    setSlideIndex(0);
  };

  const onCompanyClick = (index: number) => {
    if (index === openCompany) {
      setOpenCompany(-1);
      return;
    }
    openCompanyAt(index);
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const total = company?.slides.length ?? 0;
    if (total === 0) return;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      setSlideIndex((slideIndex + 1) % total);
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      setSlideIndex((slideIndex - 1 + total) % total);
    }
  };

  return (
    <div className="xp" data-reveal="">
      <div className="xp-head">
        <h3 className="xp-title mono">Experience</h3>
        <div className="xp-count mono">
          <b>{String(companies.length).padStart(2, "0")}</b>
          <span> companies</span>
        </div>
      </div>

      <div className="xp-deck">
        <div className="xp-list">
          {companies.map((entry, index) => {
            const open = index === openCompany;
            const panelId = `xp-slides-${entry.id}`;
            return (
              <div className={`xp-co${open ? " open" : ""}`} key={entry.id}>
                <button
                  type="button"
                  className="xp-co-btn"
                  aria-expanded={open}
                  aria-controls={panelId}
                  onClick={() => onCompanyClick(index)}
                >
                  <span className="xp-co-n mono">{String(index + 1).padStart(2, "0")}</span>
                  <span className="xp-co-name">{entry.name}</span>
                  {entry.placeholder ? <span className="ph">Placeholder</span> : null}
                  <span className="xp-co-period mono">{entry.period}</span>
                  <span className="xp-co-plus" aria-hidden="true" />
                </button>
                <div className="xp-co-role mono">{entry.role}</div>

                <div className="xp-co-slides" id={panelId} hidden={!open}>
                  <div
                    className="xp-slide-tabs"
                    role="tablist"
                    aria-label={`${entry.name} slides`}
                    onKeyDown={onTabKeyDown}
                  >
                    {entry.slides.map((item, itemIndex) => {
                      const active = open && itemIndex === slideIndex;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          className={`xp-slide-tab${active ? " on" : ""}`}
                          onClick={() => {
                            setOpenCompany(index);
                            setSlideIndex(itemIndex);
                          }}
                        >
                          <span className="xp-slide-n mono">
                            {String(itemIndex + 1).padStart(2, "0")}
                          </span>
                          <span>{item.tab}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="xp-stage">
          {company && slide ? (
            <article className={`xp-slide kind-${slide.kind}`} key={slide.id}>
              <header className="xp-slide-head">
                <span className="xp-slide-co mono">
                  {company.name} <i aria-hidden="true">/</i> {company.period}
                </span>
                <h4 className="xp-slide-title">{slide.title}</h4>
                {slide.placeholder ? <span className="ph">Placeholder</span> : null}
              </header>

              {slide.kind === "code" && slide.bullets ? (
                <div className="xp-code mono">
                  {slide.bullets.map((line, i) => (
                    <p className="xp-code-line" style={{ "--i": i } as CSSProperties} key={line}>
                      <span className="xp-code-n" aria-hidden="true">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span>{line}</span>
                    </p>
                  ))}
                </div>
              ) : null}

              {slide.kind === "note" && slide.bullets ? (
                <div className="xp-note-slide">
                  <blockquote className="xp-quote">{slide.bullets[0]}</blockquote>
                  <ul className="xp-quote-rest">
                    {slide.bullets.slice(1).map((line, i) => (
                      <li style={{ "--i": i } as CSSProperties} key={line}>
                        {line}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {slide.kind === "list" && slide.bullets ? (
                <ol className="xp-rows">
                  {slide.bullets.map((line, i) => (
                    <li style={{ "--i": i } as CSSProperties} key={line}>
                      <span className="xp-rows-n mono">{String(i + 1).padStart(2, "0")}</span>
                      <span>{line}</span>
                    </li>
                  ))}
                </ol>
              ) : null}

              {slide.kind === "project" && slide.project ? (
                <div className="xp-project">
                  <div className="xp-project-head">
                    <span className="xp-project-name">{slide.project.name}</span>
                    <a
                      className="card-cta"
                      href={slide.project.repo.href}
                      target="_blank"
                      rel="noopener"
                      data-cursor="GitHub"
                    >
                      <span>{slide.project.repo.label}</span>
                      {slide.placeholder ? <span className="ph">Placeholder</span> : null}
                      <i aria-hidden="true" />
                    </a>
                  </div>
                  <dl className="xp-project-facts">
                    <div>
                      <dt>What it does</dt>
                      <dd>{slide.project.whatItDoes}</dd>
                    </div>
                    <div>
                      <dt>What I did</dt>
                      <dd>{slide.project.whatIDid}</dd>
                    </div>
                  </dl>
                </div>
              ) : null}

              {slide.repo ? (
                <a
                  className="xp-repo"
                  href={slide.repo.href}
                  target="_blank"
                  rel="noopener"
                  data-cursor="GitHub"
                >
                  <span>{slide.repo.label}</span>
                  <span aria-hidden="true">↗</span>
                </a>
              ) : null}
            </article>
          ) : (
            <p className="xp-empty mono">Open a company to see its slides.</p>
          )}
        </div>
      </div>

      {hasPlaceholder && experienceNote ? <p className="phnote xp-note">{experienceNote}</p> : null}
    </div>
  );
}
