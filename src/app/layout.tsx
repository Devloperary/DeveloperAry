import type { Metadata } from "next";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import { HERO, SITE } from "@/config/site";
import "./globals.css";
import { SmoothScroll } from "@/components/providers/SmoothScroll";
import { Rail } from "@/components/nav/Rail";
import { MobileBar } from "@/components/nav/MobileBar";
import Preloader from "@/components/Preloader";
import { ThemeLamp } from "@/components/ThemeLamp";

export const metadata: Metadata = {
  metadataBase: new URL("https://developer-ary.vercel.app"),
  title: `${SITE.name} - Full-stack developer`,
  description: HERO.intro,
  openGraph: { title: `${SITE.name} - Full-stack developer`, description: HERO.intro, type: "website" },
  twitter: { card: "summary_large_image", title: `${SITE.name} - Full-stack developer`, description: HERO.intro },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className="h-full antialiased" suppressHydrationWarning>
      <body className="min-h-full flex flex-col">
        <script dangerouslySetInnerHTML={{ __html: `try{document.documentElement.dataset.theme=localStorage.getItem("theme")||"dusk"}catch(e){}` }} />
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Preloader />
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