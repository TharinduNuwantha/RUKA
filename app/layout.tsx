import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Manrope,
  Noto_Sans_Sinhala,
  Noto_Serif_Sinhala,
} from "next/font/google";
import { SALON_SEO_CONFIG } from "@/lib/seo/config";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

const notoSerifSinhala = Noto_Serif_Sinhala({
  subsets: ["sinhala", "latin"],
  weight: ["400", "600", "700"],
  variable: "--font-noto-serif-si",
  display: "swap",
});

const notoSansSinhala = Noto_Sans_Sinhala({
  subsets: ["sinhala", "latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-sans-si",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SALON_SEO_CONFIG.baseUrl),
  title: {
    default: "RUKA BARBER | Colombo 07 | Modern Sri Lankan Barber Flagship",
    template: "%s | RUKA BARBER",
  },
  description: SALON_SEO_CONFIG.description_en,
  keywords: [
    "Barbershop Colombo",
    "Sri Lanka Barber",
    "Men's Haircut Horton Place",
    "Beard Trim Colombo",
    "Herbal Head Massage",
    "RUKA Barber",
  ],
  authors: [{ name: "RUKA BARBER Flagship" }],
  openGraph: {
    type: "website",
    locale: "en_LK",
    alternateLocale: ["si_LK"],
    url: SALON_SEO_CONFIG.baseUrl,
    siteName: "RUKA BARBER",
    title: "RUKA BARBER | Premier Men's Barber Flagship in Colombo",
    description: SALON_SEO_CONFIG.description_en,
    images: [
      {
        url: "/images/brand/og-ruka-heritage.jpg",
        width: 1200,
        height: 630,
        alt: "RUKA BARBER Flagship Salon Horton Place Colombo",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "RUKA BARBER | Premier Men's Barber Flagship in Colombo",
    description: SALON_SEO_CONFIG.description_en,
    images: ["/images/brand/og-ruka-heritage.jpg"],
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${manrope.variable} ${notoSerifSinhala.variable} ${notoSansSinhala.variable}`}
    >
      <body
        suppressHydrationWarning
        className="antialiased min-h-screen bg-[var(--ebony)] text-[var(--ivory)] selection:bg-[var(--gold)]/30 selection:text-[var(--ivory)]"
      >
        {children}
      </body>
    </html>
  );
}
