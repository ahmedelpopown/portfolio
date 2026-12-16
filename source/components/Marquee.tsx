import { marquee } from "@/lib/content";

function Row() {
  return (
    <span>
      {marquee.map((item) => (
        <span key={item}>
          {item} <b>·</b>{" "}
        </span>
      ))}
    </span>
  );
}

export function Marquee() {
  return (
    <div className="mq" aria-hidden="true">
      <div className="mq-t">
        <Row />
        <Row />
      </div>
    </div>
  );
}
