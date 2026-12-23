import { GeistMono } from "geist/font/mono";
import type { Metadata } from "next";
import localFont from "next/font/local";
import { site } from "@/config";
import "./globals.css";

const calSans = localFont({
  src: "./fonts/CalSansVF.woff2",
  variable: "--font-cal-sans",
  weight: "400 700",
  display: "swap",
});

export const metadata: Metadata = {
  title: site.name,
  description: site.description,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html className={`${calSans.variable} ${GeistMono.variable}`} lang="en">
      <body className="min-h-dvh text-[oklch(0.96_0_0)]">{children}</body>
    </html>
  );
}
