import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { LangProvider } from "@/components/LangProvider";
import { site } from "@/data/site";
import "./globals.css";
import "./sections.css";

const sans = localFont({ src: "../fonts/archivo.woff2", variable: "--font-sans", weight: "100 900", display: "swap" });
const mono = localFont({
  src: [
    { path: "../fonts/plex-mono-400.woff2", weight: "400" },
    { path: "../fonts/plex-mono-500.woff2", weight: "500" },
  ],
  variable: "--font-mono",
  display: "swap",
});
const serif = localFont({ src: "../fonts/instrument-serif-italic.woff2", variable: "--font-serif", weight: "400", style: "italic", display: "swap" });

const url =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");
const title = `${site.name} · Kontraktor design & build`;
const description =
  "Proyek konsep website kontraktor: adegan scroll dari gambar kerja sampai bangunan jadi, kalkulator estimasi biaya, pantauan progres proyek, dan asisten tanya jawab. Nama dan data di dalamnya hanya contoh.";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title: { default: title, template: `%s · ${site.name}` },
  description,
  applicationName: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    siteName: site.name,
    title,
    description,
    url: "/",
    locale: "id_ID",
    alternateLocale: ["en_US"],
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: title }],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
  // Selama masih demo, mesin pencari diminta tidak mengindeks.
  robots: site.official ? { index: true, follow: true } : { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0a0b0d", width: "device-width", initialScale: 1, colorScheme: "dark" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="id" className={`${sans.variable} ${mono.variable} ${serif.variable}`}>
      <body>
        <LangProvider>
          <a className="skip" href="#isi">
            Lewati ke isi
          </a>
          {children}
        </LangProvider>
      </body>
    </html>
  );
}
