import { contact } from "@/lib/content";
import { asset } from "@/lib/asset";

export function Contact() {
  return (
    <section className="wrap contact" id="contact">
      <div className="eyebrow mono" data-reveal="">
        <span className="n">{contact.eyebrow.number}</span>
        <span>{contact.eyebrow.label}</span>
        <span className="ln" aria-hidden="true" />
      </div>

      <h2 className="big-cta" data-reveal="mask-lines" data-par="4">
        {contact.headline.map((line) => (
          <span className="ln" key={line}>
            <span>{line}</span>
          </span>
        ))}
      </h2>

      <div className="contact-rows" data-reveal="">
        {contact.rows.map((row) => (
          <a
            className="crow"
            key={row.key}
            href={asset(row.href)}
            data-cursor={row.cursor}
            {...(row.external ? { target: "_blank", rel: "noopener" } : {})}
            {...(row.download ? { download: row.download } : {})}
          >
            <span className="k">{row.key}</span>
            <span className="v">
              {row.value}

            </span>
            <span className="arw">{row.arrow ?? "↗"}</span>
          </a>
        ))}
      </div>

      {contact.note ? (
        <p className="phnote" data-reveal="">
          {contact.note}
        </p>
      ) : null}
    </section>
  );
}
