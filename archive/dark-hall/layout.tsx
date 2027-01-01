import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const bricolage = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz", "wdth"] });

export const metadata: Metadata = {
  title: "Nakli Developer",
  description:
    "The best engineering videos on YouTube, sorted like a streaming service, with notes beside every video.",
};

export const viewport: Viewport = { themeColor: "#072420" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={bricolage.className}>
      <body>{children}</body>
    </html>
  );
}
