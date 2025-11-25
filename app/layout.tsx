// ABOUTME: Root layout for the ESP Scheduling Application
// ABOUTME: Sets up fonts, metadata, and global styling wrapper

import type { Metadata } from "next";
import { DM_Sans } from "next/font/google";
import "./globals.css";

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "ESP Scheduling",
  description: "Special Education Scheduling Application",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${dmSans.variable} font-sans antialiased bg-slate-900 text-slate-100`}>
        {children}
      </body>
    </html>
  );
}
