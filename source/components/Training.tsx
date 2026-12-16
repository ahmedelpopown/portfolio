import type { CSSProperties } from "react";
import { training } from "@/lib/content";

/**
 * Training sits under the Experience deck, deliberately outside it: iCareer is
 * a program he did, not an employer. It borrows the Experience header and row
 * styles so it reads as part of the same block, and it renders nothing if the
 * data file is empty.
 */
export function Training() {
  if (training.items.length === 0) return null;

  return (
    <div className="trn" data-reveal="">
      <div className="xp-head">
        <h3 className="xp-title mono">{training.title}</h3>
        <div className="xp-count mono">
          <b>{String(training.items.length).padStart(2, "0")}</b>
          <span> program</span>
        </div>
      </div>

      {training.items.map((item) => (
        <article className="trn-card" key={item.id}>
          <header className="trn-head">
            <div className="trn-who">
              <h4 className="trn-name">{item.name}</h4>
              <p className="trn-program mono">{item.program}</p>
            </div>
            <span className="trn-period mono">{item.period}</span>
          </header>

          <ol className="xp-rows">
            {item.points.map((line, index) => (
              <li style={{ "--i": index } as CSSProperties} key={line}>
                <span className="xp-rows-n mono">{String(index + 1).padStart(2, "0")}</span>
                <span>{line}</span>
              </li>
            ))}
          </ol>

          <p className="trn-soft mono">
            <span>{item.soft}</span>
          </p>
        </article>
      ))}
    </div>
  );
}
