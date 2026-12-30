import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AutoDC — Automate your social replies with AI",
  description: "AutoDC replies to DMs and comments on Instagram, YouTube, Telegram and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground">
        {children}
      </body>
    </html>
  );
}