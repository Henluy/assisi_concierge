import type { Metadata, Viewport } from "next";
import { Inter, Merriweather } from "next/font/google";
import { cookies, headers } from "next/headers";
import "./globals.css";

import PWARegister from "@/components/PWARegister";
import {
  detectLanguageFromHeader,
  isLanguage,
  type Language,
} from "@/lib/i18n";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const merriweather = Merriweather({
  variable: "--font-merriweather",
  weight: ["400", "700"],
  subsets: ["latin"],
  display: "swap",
});

const SITE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://assisi-concierge.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Assisi AI Concierge",
    template: "%s · Assisi AI Concierge",
  },
  description:
    "Votre guide intelligent à Assise — Basilique, restaurants, histoire, événements 2026.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Assisi AI",
  },
  openGraph: {
    type: "website",
    siteName: "Assisi AI Concierge",
    title: "Assisi AI Concierge",
    description:
      "Votre guide intelligent à Assise — Basilique, restaurants, histoire, événements 2026.",
    url: SITE_URL,
  },
  twitter: {
    card: "summary_large_image",
    title: "Assisi AI Concierge",
    description: "Votre guide intelligent à Assise.",
  },
};

export const viewport: Viewport = {
  themeColor: "#2C3E50",
  width: "device-width",
  initialScale: 1,
};

async function resolveLanguage(): Promise<Language> {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get("lang")?.value;
  if (isLanguage(cookieLang)) return cookieLang;
  const headerStore = await headers();
  return detectLanguageFromHeader(headerStore.get("accept-language"));
}

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const lang = await resolveLanguage();
  return (
    <html lang={lang} suppressHydrationWarning>
      <body
        className={`${inter.variable} ${merriweather.variable} antialiased font-body bg-umbrian-stone text-gray-900`}
      >
        <PWARegister />
        {children}
      </body>
    </html>
  );
}
