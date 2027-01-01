import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], axes: ["opsz"] });

export const metadata: Metadata = {
  title: { default: "Nakli Developer", template: "%s | Nakli Developer" },
  description: "Engineering videos from YouTube, arranged like a streaming service, with notes beside every one.",
};

// Runs before the first paint, so a saved light theme never flashes dark. Same key as useTheme.
const applyTheme = `try{var t=JSON.parse(localStorage.getItem("nakli:theme"));if(t)document.documentElement.dataset.theme=t}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.className} data-theme="dark" data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: applyTheme }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
