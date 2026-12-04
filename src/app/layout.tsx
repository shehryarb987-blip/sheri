import type { Metadata, Viewport } from "next";
import { Amiri, Bodoni_Moda, EB_Garamond, Manrope, Mrs_Saint_Delafield } from "next/font/google";
import { content } from "@/config/content";
import "./globals.css";

const bodoni = Bodoni_Moda({
  variable: "--font-bodoni",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const garamond = EB_Garamond({
  variable: "--font-garamond",
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

const signature = Mrs_Saint_Delafield({
  variable: "--font-signature",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

// Amiri's cursive cut: a real calligrapher's Arabic face, with correct joining and the
// long sweeping strokes wanted for Hina's name in the mandala.
const calligraphy = Amiri({
  variable: "--font-calligraphy",
  subsets: ["arabic"],
  weight: "700",
  style: "italic",
  display: "swap",
});

export const metadata: Metadata = {
  title: content.meta.title,
  description: content.meta.description,
  // A private gift — keep it out of search engines.
  robots: { index: false, follow: false },
  openGraph: {
    title: content.meta.title,
    description: content.meta.description,
    type: "website",
  },
  appleWebApp: {
    capable: true,
    title: content.meta.title,
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#07050f",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${bodoni.variable} ${garamond.variable} ${manrope.variable} ${signature.variable} ${calligraphy.variable} locked`}
    >
      <body>{children}</body>
    </html>
  );
}
