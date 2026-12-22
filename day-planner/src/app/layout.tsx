import type { Metadata, Viewport } from "next";
import { Geist, Instrument_Serif } from "next/font/google";
import Script from "next/script";
import { THEME_SCRIPT } from "@/components/planner/theme";
import { PwaRegister } from "@/components/planner/PwaRegister";
import "./globals.css";
import "./planner.css";

const sans = Geist({ variable: "--font-dl", subsets: ["latin"], display: "swap" });
const serif = Instrument_Serif({ variable: "--font-dl-display", subsets: ["latin"], weight: "400", style: ["normal", "italic"], display: "swap" });

export const metadata: Metadata = {
  title: "Planner",
  description: "A personal day planner: timeline, top three, focus timer, habits and notes.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Planner",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: "/icons/icon-192.png",
  },
};

export const viewport: Viewport = {
  themeColor: "#3451e8",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`dl ${sans.variable} ${serif.variable}`} suppressHydrationWarning>
        <Script id="planner-theme" strategy="beforeInteractive">
          {THEME_SCRIPT}
        </Script>
        <PwaRegister />
        {children}
      </body>
    </html>
  );
}
