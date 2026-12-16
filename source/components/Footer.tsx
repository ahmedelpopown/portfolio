import { footer } from "@/lib/content";

export function Footer() {
  return (
    <footer className="foot">
      <div className="foot-mq-wrap" aria-hidden="true" data-par="30">
        <div className="foot-mq">
          <span>{footer.marqueeWord}</span>
          <span>{footer.marqueeWord}</span>
        </div>
      </div>
      <div className="foot-row mono">
        <span>{footer.copyright}</span>
        <span>{footer.tagline}</span>
        <a href="#top">{footer.backToTop}</a>
      </div>
    </footer>
  );
}
