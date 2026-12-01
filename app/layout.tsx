import type { Metadata } from "next";
import { Geist, Geist_Mono, Doto } from "next/font/google";
import { themeBootstrap } from "@/lib/portfolio-theme";
import "./globals.css";
import "./interaction-feedback.css";
const geist = Geist({ subsets: ["latin"], variable: "--font-geist" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });
const doto = Doto({ subsets: ["latin"], variable: "--font-doto" });
export const metadata: Metadata = {
  icons: { icon: { url: "/assets/github-avatar.jpg", type: "image/jpeg" } },
  title: "Monish Mukhari — Software Engineer",
  description:
    "Software engineer building secure multi-tenant platforms, backend systems and full-stack products.",
};
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootstrap }} />
      </head>
      <body className={`${geist.variable} ${mono.variable} ${doto.variable}`}>
        {children}
      </body>
    </html>
  );
}
