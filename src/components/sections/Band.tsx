import { BAND, BAND_BACK } from "@/config/site";
import { Marquee } from "@/components/text/Marquee";
import s from "./Band.module.css";

export function Band() {
  return (
    <section className={s.wrap} aria-label="Values">
      <p className={s.sr}>{[...BAND, ...BAND_BACK].join(", ")}</p>
      <div className={`${s.strip} ${s.back}`} aria-hidden="true">
        <Marquee items={BAND_BACK} seconds={60} reverse />
      </div>
      <div className={`${s.strip} ${s.front}`} aria-hidden="true">
        <Marquee items={BAND} />
      </div>
    </section>
  );
}