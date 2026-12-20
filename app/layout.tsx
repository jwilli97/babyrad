import type { Metadata, Viewport } from "next";
import { Michroma, Press_Start_2P, Share_Tech_Mono } from "next/font/google";
import "./globals.css";

const michroma = Michroma({
  variable: "--font-michroma",
  weight: "400",
  subsets: ["latin"],
});

const pressStart = Press_Start_2P({
  variable: "--font-press-start",
  weight: "400",
  subsets: ["latin"],
});

const shareTechMono = Share_Tech_Mono({
  variable: "--font-share-tech",
  weight: "400",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "babyrad",
  description: "babyrad — Unreleased I.",
};

export const viewport: Viewport = {
  themeColor: "#030618",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${michroma.variable} ${pressStart.variable} ${shareTechMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-deep font-mono text-ice">{children}</body>
    </html>
  );
}
