"use client";

import { useEffect, useRef, useState } from "react";
import { contact, cv, navLinks, site } from "@/lib/content";

/**
 * Phone navigation.
 *
 * The bar itself keeps only the brand, the CV button and the theme dots, so
 * below 820px this button opens a full-screen sheet with the sections in it.
 * It closes on a link, on Escape, and on the close button; the page behind it
 * does not scroll while it is open.
 *
 * Nothing here animates under `prefers-reduced-motion`: the global rule drops
 * the transitions and the sheet simply appears.
 */
const sheetLinks = [...navLinks];

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className="nav-menu mono"
        aria-expanded={open}
        aria-controls="menu-sheet"
        onClick={() => setOpen(true)}
      >
        Menu
      </button>

      {open ? (
        <div className="menu-sheet" id="menu-sheet" role="dialog" aria-modal="true" aria-label="Sections">
          <div className="menu-top">
            <span className="brand mono">
              <span className="dot" aria-hidden="true" />
              {site.brand}
            </span>
            <button ref={closeRef} type="button" className="menu-close mono" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>

          <nav className="menu-list">
            {sheetLinks.map((link, index) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                style={{ "--i": index } as React.CSSProperties}
              >
                <span className="mono menu-n">{String(index + 1).padStart(2, "0")}</span>
                <span className="menu-label">{link.label}</span>
                <span className="menu-arw" aria-hidden="true">
                  ↗
                </span>
              </a>
            ))}
          </nav>

          <div className="menu-foot mono">
            <a href={contact.rows[0].href}>{contact.rows[0].value}</a>
            {cv.enabled ? (
              <a className="menu-cv" href={cv.href} download={cv.filename}>
                {cv.contactValue}
              </a>
            ) : null}
            <span className="menu-status">{site.availability}</span>
          </div>
        </div>
      ) : null}
    </>
  );
}
