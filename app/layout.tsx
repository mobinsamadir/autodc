import type { Metadata } from "next";
import "./globals.css";
import CookieBanner from "@/components/CookieBanner";
import { LanguageProvider } from "@/components/LanguageProvider";

export const metadata: Metadata = {
  title: "AutoDC — Automate your social replies with AI",
  description: "AutoDC replies to DMs and comments on Instagram, YouTube, Telegram and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-background text-foreground">
        <LanguageProvider>{children}</LanguageProvider>
        <CookieBanner />
      </body>
    </html>
  );
}