import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RUKA BARBER",
  description: "Modern Sri Lankan men's barber brand and salon management platform.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
