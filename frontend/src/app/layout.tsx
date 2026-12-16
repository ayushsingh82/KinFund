import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import { ToastProvider } from "@/components/Toast";
import "./globals.css";

const font = Space_Grotesk({ subsets: ["latin"], variable: "--font" });

export const metadata: Metadata = { title: "Kinfund · family chip-in on Fiber", description: "Relatives chip in with any token; money moves only if the goal is met." };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={font.variable}>
      <body>
        <ToastProvider>
          {children}
        </ToastProvider>
      </body>
    </html>
  );
}
