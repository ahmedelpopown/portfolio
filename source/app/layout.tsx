import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Cursor } from "@/components/Cursor";
import { ParallaxField } from "@/components/ParallaxField";
import { Preloader } from "@/components/Preloader";
import { ScrollProgress } from "@/components/ScrollProgress";
import { ScrollReveal } from "@/components/ScrollReveal";
import { ThemeProvider } from "@/components/ThemeProvider";
import { site } from "@/lib/content";
import { basePath, siteUrl } from "@/lib/asset";

export const metadata: Metadata = {
  // Set NEXT_PUBLIC_SITE_URL at build time and every absolute URL below is real.
  metadataBase: new URL(siteUrl || "http://localhost:3000"),
  title: site.title,
  description: site.description,
  openGraph: {
    title: site.title,
    description: site.description,
    type: "website",
    images: [{ url: "og.jpg", width: 1200, height: 630, alt: site.title }],
  },
  twitter: {
    card: "summary_large_image",
    title: site.title,
    description: site.description,
    images: ["og.jpg"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0b0908",
};

/** The two self-hosted fonts, subset to the characters this page uses. The URL
 *  carries the base path the export was built with, so GitHub Pages works. */
const FONT_CSS = `
@font-face{font-family:'Space Grotesk';font-style:normal;font-weight:100 900;font-display:swap;src:url('${basePath}/fonts/space-grotesk.woff2') format('woff2')}
@font-face{font-family:'Inter';font-style:normal;font-weight:100 900;font-display:swap;src:url('${basePath}/fonts/inter.woff2') format('woff2')}
`;

/**
 * With JavaScript off there is no observer to reveal anything and no preloader
 * to dismiss, so everything is shown and the intro overlay is hidden.
 */
const NO_SCRIPT_CSS = `
[data-reveal]{opacity:1!important;transform:none!important;clip-path:none!important}
.about-lede .ln>span,.big-cta .ln>span{transform:none!important}
.hero-name .ch{transform:none!important;opacity:1!important}
.fp-stage{opacity:1!important;transform:none!important}
#pre{display:none!important}
.pin{height:auto}.pin-in{position:static;height:auto}
.pin-slide{position:relative;opacity:1;transform:none}
.pin-ghost,.pin-foot{display:none!important}
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <style dangerouslySetInnerHTML={{ __html: FONT_CSS }} />
      </head>
      <body>
        <noscript>
          <style>{NO_SCRIPT_CSS}</style>
        </noscript>
        <ThemeProvider>
          <Preloader />
          <div className="grain" aria-hidden="true" />
          <div className="vig" aria-hidden="true" />
          <Cursor />
          <ScrollProgress />
          <ScrollReveal />
          <ParallaxField />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
