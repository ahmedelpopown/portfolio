import { cv, navLinks, site } from "@/lib/content";
import { MobileMenu } from "./MobileMenu";
import { ThemeSwitcher } from "./ThemeSwitcher";

export function Nav() {
  return (
    <nav className="nav">
      <a className="brand" href="#top">
        <span className="dot" aria-hidden="true" />
        {site.brand}
      </a>
      <div className="nav-mid">
        {navLinks.map((link) => (
          <a key={link.href} href={link.href}>
            {link.label}
          </a>
        ))}
      </div>
      <div className="nav-right">
        <MobileMenu />
        {cv.enabled ? (
          <a className="nav-cv mono" href={cv.href} download={cv.filename}>
            {cv.label}
          </a>
        ) : null}
        <span className="mono avail">{site.availability}</span>
        <span className="mono geo">{"Cairo\u00a0/\u00a0EG"}</span>
        <ThemeSwitcher />
      </div>
    </nav>
  );
}
