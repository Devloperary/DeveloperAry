import type { CSSProperties } from "react";
import s from "./Marquee.module.css";

type Props = { items: string[]; repeat?: number; seconds?: number; reverse?: boolean };

export function Marquee({ items, repeat = 5, seconds = 40, reverse = false }: Props) {
  const words = Array.from({ length: repeat }, () => items).flat();
  return (
    <div className={`${s.track} ${reverse ? s.reverse : ""}`} style={{ "--speed": `${seconds}s` } as CSSProperties}>
      {[0, 1].map((copy) => (
        <div className={s.group} key={copy}>
          {words.map((word, i) => <span className={`display ${s.item}`} key={i}>{word}</span>)}
        </div>
      ))}
    </div>
  );
}