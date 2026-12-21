import type { Metadata } from "next";
import { Geist, Instrument_Serif } from "next/font/google";
import { THEME_SCRIPT } from "@/components/planner/theme";
import "./globals.css";
import "./planner.css";

const sans = Geist({ variable: "--font-dl", subsets: ["latin"], display: "swap" });
const serif = Instrument_Serif({ variable: "--font-dl-display", subsets: ["latin"], weight: "400", style: ["normal", "italic"], display: "swap" });

export const metadata: Metadata = {
  title: "Day Planner — your day on one calm screen",
  description: "A personal day planner: timeline, top three, focus timer, habits and notes.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`dl ${sans.variable} ${serif.variable}`} suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        {children}
      </body>
    </html>
  );
}
