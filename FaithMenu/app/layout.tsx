import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Faith Points Twitch Extension",
  description: "Prayer Wall + Faith Meter + Mod Queue for Twitch Extensions"
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body className="grid-sheen min-h-screen">{children}</body>
    </html>
  );
}
