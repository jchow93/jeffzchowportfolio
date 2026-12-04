import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import ServiceWorkerRegistration from "@/components/ServiceWorkerRegistration";

// Host Grotesk (Latin), kept here so a build never depends on Google Fonts. One variable file covers both weights.
const host = localFont({
  src: [
    { path: "./fonts/host-grotesk-latin.woff2", weight: "400", style: "normal" },
    { path: "./fonts/host-grotesk-latin.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-host",
  display: "swap",
});

const title = "Jeff Chow · Product Manager";
const description =
  "I find the product hiding inside a messy customer problem. Product manager for enterprise AI, with a design and engineering background.";

export const metadata: Metadata = {
  metadataBase: new URL("https://jeffzchow.com"),
  title,
  description,
  icons: { icon: "/assets/logo.png" },
  openGraph: {
    title,
    description,
    type: "website",
    url: "/",
    images: [{ url: "/assets/web/share.png", width: 1200, height: 630, alt: "I find the product hiding inside a messy customer problem. Jeff Chow, product manager." }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/assets/web/share.png"] },
};

export const viewport: Viewport = { themeColor: "#FAFAF8" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={host.variable}>
      <body>
        {/* Without JavaScript there is no slider, so show everything. */}
        <noscript>
          <style>{`.more{grid-template-rows:1fr!important;opacity:1!important;visibility:visible!important}.more .bar i,.work ins,.untangle i{transform:none!important}.work ins{opacity:1!important}.inst,.text-link{display:none!important}`}</style>
        </noscript>
        <ServiceWorkerRegistration />
        {children}
      </body>
    </html>
  );
}
