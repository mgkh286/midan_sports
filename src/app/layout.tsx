import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic, Inter } from "next/font/google";
import "@/styles/globals.css";
import { siteConfigDefaults } from "@/config/site";
import { Providers } from "@/components/providers";

const arabicFont = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
});

const latinFont = Inter({
  subsets: ["latin"],
  variable: "--font-latin",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: `${siteConfigDefaults.platformNameAr} | ${siteConfigDefaults.platformNameEn}`,
    template: `%s | ${siteConfigDefaults.platformNameAr}`,
  },
  description: "احجز دوراتك وأنشطتك الرياضية المفضلة في قطر — كرة القدم، السباحة، البادل، اللياقة، وأكثر.",
  metadataBase: new URL("https://midan.qa"),
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${arabicFont.variable} ${latinFont.variable}`}>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
