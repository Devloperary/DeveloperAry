import type { Metadata } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import { HERO, MUSIC, SITE } from "@/config/site";
import "./globals.css";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Rail } from "@/components/nav/Rail";
import { MobileBar } from "@/components/nav/MobileBar";
import Preloader from "@/components/Preloader";
import { ThemeLamp } from "@/components/ThemeLamp";

const archivo = Archivo({
  subsets: ["latin"],
  axes: ["wdth"],
  variable: "--font-archivo",
  display: "swap",
});
const mono = JetBrains_Mono({
  weight: ["400", "500"],
  variable: "--font-geist-mono",
  subsets: ["latin"],
});
export { mono };

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url.replace("TODO_https://", "https://")),
  title: `${SITE.name} - Full-stack developer`,
  description: HERO.intro,
  openGraph: { title: `${SITE.name} - Full-stack developer`, description: HERO.intro, type: "website" },
  twitter: { card: "summary_large_image", title: `${SITE.name} - Full-stack developer`, description: HERO.intro },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={`${archivo.variable} ${mono.variable} h-full antialiased`} suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: `try{document.documentElement.dataset.theme=localStorage.getItem("theme")||"dusk"}catch(e){}` }} />
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Preloader lines={HERO.lines} ringText={MUSIC.baseText} location={SITE.location} />
        <SmoothScroll>
          <Rail />
          <MobileBar />
          {children}
        </SmoothScroll>
        <ThemeLamp />
      </body>
    </html>
  );
}
