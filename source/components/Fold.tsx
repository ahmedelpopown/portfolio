"use client";

import { useEffect, useRef } from "react";

/**
 * A block of copy, folded behind one button.
 *
 * A native <details> does the work: the summary is a real button for the
 * keyboard, the open state is exposed to assistive tech, the text is in the
 * HTML for crawlers, and it opens without JavaScript. The only thing this
 * component adds is the height animation, so the page below slides down
 * instead of jumping.
 */
export function Fold({
  openLabel,
  closeLabel,
  className = "fold",
  children,
}: {
  openLabel: string;
  closeLabel: string;
  className?: string;
  children: React.ReactNode;
}) {
  const details = useRef<HTMLDetailsElement>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const d = details.current;
    const el = panel.current;
    if (!d || !el) return;

    let anim: Animation | null = null;

    const onToggle = () => {
      if (!d.open) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      anim?.cancel();
      const height = el.scrollHeight;
      anim = el.animate(
        [
          { height: "0px", opacity: 0 },
          { height: `${height}px`, opacity: 1 },
        ],
        { duration: 520, easing: "cubic-bezier(.22,.61,.36,1)" },
      );
      anim.onfinish = () => {
        anim = null;
      };
    };

    d.addEventListener("toggle", onToggle);
    return () => d.removeEventListener("toggle", onToggle);
  }, []);

  return (
    <details className={className} ref={details}>
      <summary className="fold-toggle">
        <span className="fold-toggle-text mono">
          <span className="fold-open">{openLabel}</span>
          <span className="fold-shut">{closeLabel}</span>
        </span>
        <i className="fold-mark" aria-hidden="true" />
      </summary>
      <div className="fold-panel" ref={panel}>
        {children}
      </div>
    </details>
  );
}
