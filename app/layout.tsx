import type { Metadata, Viewport } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { OpeningTransition } from "@/components/OpeningTransition";
import { CONFIG } from "@/lib/config";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${CONFIG.BRAND.NAME} — ${CONFIG.BRAND.TAGLINE}`,
    template: `%s · ${CONFIG.BRAND.NAME}`,
  },
  description:
    "Wopaa is a small-batch homeware studio: hand-thrown ceramics, stonewashed linen, and warm objects made to be used every day.",
  applicationName: CONFIG.BRAND.NAME,
  keywords: [
    "Wopaa",
    "homeware",
    "ceramics",
    "linen",
    "small batch",
    "handmade",
  ],
  authors: [{ name: CONFIG.BRAND.NAME }],
  openGraph: {
    title: `${CONFIG.BRAND.NAME} — ${CONFIG.BRAND.TAGLINE}`,
    description:
      "Hand-thrown ceramics, stonewashed linen, and warm objects made to be used every day.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#071A30",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${poppins.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <OpeningTransition />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
