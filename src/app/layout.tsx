import type { Metadata, Viewport } from "next";
import { Inter, Merriweather } from "next/font/google";
import { cookies, headers } from "next/headers";
import "./globals.css";

import PWARegister from "@/components/PWARegister";
import { Toaster } from "sonner";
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
    startupImage: ["/icons/apple-touch-icon.png"],
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: { url: "/icons/apple-touch-icon.png", sizes: "180x180" },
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
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-assisi-blue focus:text-white focus:rounded"
        >
          Skip to content
        </a>
        <PWARegister />
        <Toaster position="top-right" richColors closeButton />
        {children}
      </body>
    </html>
  );
}
