import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Agentic Piyasa Analiz Paneli",
  description:
    "Günlük kripto verilerini tarayan ve stratejinize göre işlem fikri önerileri sunan otonom asistan.",
  metadataBase: new URL("https://agentic-a63a7c29.vercel.app"),
  openGraph: {
    title: "Agentic Piyasa Analiz Paneli",
    description:
      "Günlük kripto verilerini tarayan ve stratejinize göre işlem fikri önerileri sunan otonom asistan.",
    url: "https://agentic-a63a7c29.vercel.app",
    type: "website",
    locale: "tr_TR",
  },
  alternates: {
    canonical: "https://agentic-a63a7c29.vercel.app",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
