import type { Metadata } from "next";
import Link from "next/link";
import { PhotoWall } from "./PhotoWall";
import { Takeover } from "./Takeover";
import s from "./page.module.css";

const LIVE = "https://phoenix-racing-website.vercel.app";
const CODE = "https://github.com/Devloperary/phoenix-racing-website";
const BACK = "/#work";

const title = "Phoenix Racing case study - Ary Patel";
const description =
  "Inside the website of SVNIT's Formula Student electric team: a 3D car, a battery that opens, and the hard parts behind them.";
const images = ["/projects/phoenix.webp"];

export const metadata: Metadata = {
  title,
  description,
  openGraph: { title, description, type: "article", images },
  twitter: { card: "summary_large_image", title, description, images },
};

const HARD = [
  {
    problem: "The 3D car took time to load, and visitors saw an empty screen.",
    name: "Honest loader",
    result:
      "The phoenix fills with real progress. After 5 seconds, you can go in without waiting.",
  },
  {
    problem: "The same 3D scene lagged on phones.",
    name: "Smart quality",
    result:
      "Phones start with 1 million pixels instead of 3 million. Then the site checks the frame rate and adjusts.",
  },
  {
    problem: "Some devices can't run 3D at all.",
    name: "No-3D backup",
    result: "A still picture takes over, and the whole story stays readable.",
  },
];

const CREDITS = [
  [
    "Ary",
    "Design direction, research and most of the build, including the Precharge opening and the battery scene.",
  ],
  ["Manan", "Early ideas, the menu design and the hero background."],
  ["Claude", "My AI coding assistant during the build."],
];

export default function PhoenixCaseStudy() {
  return (
    <main id="main-content" className="page-shell">
      <div className={s.page}>
        <Link className={`label ${s.back}`} href={BACK}>
          ← All projects
        </Link>

        <Takeover>
          <p>
            The website for SVNIT&apos;s Formula Student electric team. I led
            the design and built most of it.
          </p>
          <div className={s.links}>
            <a className={s.solid} href={LIVE} target="_blank" rel="noreferrer">
              Open site
            </a>
            <a href={CODE} target="_blank" rel="noreferrer">
              Code
            </a>
          </div>
        </Takeover>

        <PhotoWall />

        <section className={s.why}>
          <h2 className="display">The hard parts</h2>
          <ol>
            {HARD.map(({ problem, name, result }) => (
              <li key={name}>
                <p>{problem}</p>
                <h3 className="display">{name}</h3>
                <p>{result}</p>
              </li>
            ))}
          </ol>
          <p className={s.also}>
            <b>Also built:</b> a 3D tour that plays itself and waits while you
            read, links from each system to its 3D view, and simple content
            files so the team can update the site.
          </p>
          <dl className={s.credits}>
            {CREDITS.map(([name, text]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{text}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={s.end}>
          <div className={s.endName}>
            <span aria-hidden="true">Ph</span>
            <Link
              className={s.endSun}
              href={LIVE}
              target="_blank"
              rel="noreferrer"
            >
              <span className="display">
                Visit
                <br />
                site
              </span>
            </Link>
            <span aria-hidden="true">enix</span>
          </div>
        </section>
      </div>
    </main>
  );
}
