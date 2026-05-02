"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import {
  translations,
  FLAGS,
  type Language,
  detectBrowserLanguage,
  SUPPORTED_LANGUAGES,
} from "@/lib/i18n";

export default function Home() {
  const [lang, setLang] = useState<Language>("it");

  useEffect(() => {
    // Browser-only language detection on mount.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLang(detectBrowserLanguage());
  }, []);

  const t = translations.home;
  const tc = translations.common;

  return (
    <div className="min-h-screen bg-umbrian-stone flex flex-col items-center justify-center p-8 relative">
      {/* Language Selector */}
      <div className="absolute top-6 right-6 flex gap-2">
        {SUPPORTED_LANGUAGES.map((l) => (
          <button
            key={l}
            onClick={() => setLang(l)}
            className={`text-2xl hover:scale-110 transition-transform ${lang === l ? "scale-125 drop-shadow-md opacity-100" : "opacity-60 grayscale hover:grayscale-0"}`}
            title={l.toUpperCase()}
          >
            {FLAGS[l]}
          </button>
        ))}
      </div>

      <main className="max-w-4xl w-full text-center space-y-10 mt-12">
        {/* LOGO */}
        <div className="mx-auto w-48 h-48 bg-white rounded-full flex items-center justify-center mb-6 overflow-hidden border-4 border-basilica-gold shadow-2xl relative">
          <Image
            src="/brand_logo.png"
            alt="Assisi AI Concierge Logo"
            fill
            className="object-cover"
            priority
          />
        </div>

        <h1 className="text-5xl md:text-6xl font-heading font-black text-assisi-blue tracking-tight drop-shadow-sm">
          Assisi AI Concierge
        </h1>
        <p className="text-xl md:text-2xl text-gray-600 max-w-2xl mx-auto font-light leading-relaxed">
          {t.subtitle[lang]}
        </p>
        <p className="text-md text-gray-500 max-w-lg mx-auto italic">
          &quot;{t.description[lang]}&quot;
        </p>

        {/* ASK ASSISI NOW - Frictionless Onboarding */}
        <div className="max-w-xl mx-auto mt-8 relative z-10">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const form = e.target as HTMLFormElement;
              const input = form.elements.namedItem("q") as HTMLInputElement;
              if (input.value.trim()) {
                window.location.href = `/chat?q=${encodeURIComponent(input.value)}&demo=true`;
              }
            }}
            className="relative group"
          >
            <input
              name="q"
              type="text"
              placeholder={
                t.askPlaceholder?.[lang] ||
                "Chiedimi qualsiasi cosa su Assisi..."
              }
              className="w-full py-4 pl-6 pr-14 rounded-full border-2 border-assisi-blue/20 shadow-lg focus:border-basilica-gold focus:ring-4 focus:ring-basilica-gold/10 outline-none text-lg transition-all"
            />
            <button
              type="submit"
              className="absolute right-2 top-2 p-2 bg-basilica-gold text-white rounded-full hover:bg-amber-600 transition-colors shadow-md"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="9 18 15 12 9 6"></polyline>
              </svg>
            </button>
          </form>
          <div className="flex justify-center flex-wrap gap-3 mt-3 text-xs text-gray-400 font-medium">
            <span className="bg-white/50 px-2 py-1 rounded-md border border-gray-200">
              {t.quickEat?.[lang] || "🍝 Dove mangiare?"}
            </span>
            <span className="bg-white/50 px-2 py-1 rounded-md border border-gray-200">
              {t.quickBus?.[lang] || "🚌 Orari bus"}
            </span>
            <span className="bg-white/50 px-2 py-1 rounded-md border border-gray-200">
              {t.quickMass?.[lang] || "⛪ Messe oggi"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto mt-12">
          {/* Bot Card */}
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-assisi-blue/10 hover:shadow-2xl hover:-translate-y-1 transition-all group">
            <h2 className="text-2xl font-heading font-bold text-assisi-blue mb-3 group-hover:text-basilica-gold transition-colors">
              {t.botTitle[lang]}
            </h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              {t.botDesc[lang]}
            </p>
            <a
              href="https://t.me/AssisiGuideBot"
              target="_blank"
              className="inline-block w-full py-4 px-6 bg-assisi-blue text-white font-semibold rounded-xl hover:bg-blue-800 transition-colors shadow-md hover:shadow-lg"
            >
              {t.botBtn[lang]}
            </a>
          </div>

          {/* Map Card */}
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-assisi-blue/10 hover:shadow-2xl hover:-translate-y-1 transition-all group">
            <h2 className="text-2xl font-heading font-bold text-green-700 mb-3 group-hover:text-basilica-gold transition-colors">
              {t.mapTitle[lang]}
            </h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              {t.mapDesc[lang]}
            </p>
            <Link
              href="/map"
              className="inline-block w-full py-4 px-6 bg-green-600 text-white font-semibold rounded-xl hover:bg-green-700 transition-colors shadow-md hover:shadow-lg"
            >
              {t.mapBtn[lang]}
            </Link>
          </div>

          {/* Traveler Hub Card */}
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-assisi-blue/10 hover:shadow-2xl hover:-translate-y-1 transition-all group">
            <h2 className="text-2xl font-heading font-bold text-basilica-gold mb-3 group-hover:text-assisi-blue transition-colors">
              {t.travelerTitle[lang]}
            </h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              {t.travelerDesc[lang]}
            </p>
            <Link
              href="/auth"
              className="inline-block w-full py-4 px-6 bg-basilica-gold text-white font-semibold rounded-xl hover:bg-amber-600 transition-colors shadow-md hover:shadow-lg"
            >
              {t.travelerBtn[lang]}
            </Link>
          </div>

          {/* Dashboard Card */}
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-assisi-blue/10 hover:shadow-2xl hover:-translate-y-1 transition-all group">
            <h2 className="text-2xl font-heading font-bold text-franciscan-brown mb-3 group-hover:text-basilica-gold transition-colors">
              {t.merchantTitle[lang]}
            </h2>
            <p className="text-gray-600 mb-6 leading-relaxed">
              {t.merchantDesc[lang]}
            </p>
            <Link
              href="/dashboard"
              className="inline-block w-full py-4 px-6 bg-white text-franciscan-brown border-2 border-franciscan-brown/20 font-semibold rounded-xl hover:bg-franciscan-brown hover:text-white transition-all shadow-sm"
            >
              {t.merchantBtn[lang]}
            </Link>
          </div>
        </div>

        {/* Discovery Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mt-12">
          {/* Novità 2026 Section */}
          <div className="bg-white/40 backdrop-blur-sm p-6 rounded-2xl border border-basilica-gold/10 text-left">
            <h3 className="text-lg font-heading font-bold text-assisi-blue mb-4 flex items-center gap-2">
              {t.newsTitle[lang]}
            </h3>
            <ul className="space-y-3 text-sm text-gray-700">
              <li className="flex gap-2">
                <span className="text-basilica-gold">✨</span>
                <span>{t.newsItem1[lang]}</span>
              </li>
              <li className="flex gap-2">
                <span className="text-basilica-gold">✨</span>
                <span>{t.newsItem2[lang]}</span>
              </li>
              <li className="flex gap-2">
                <span className="text-basilica-gold">✨</span>
                <span>{t.newsItem3[lang]}</span>
              </li>
            </ul>
          </div>

          {/* Guida Pratica Section */}
          <div className="bg-white/40 backdrop-blur-sm p-6 rounded-2xl border border-assisi-blue/10 text-left">
            <h3 className="text-lg font-heading font-bold text-assisi-blue mb-4 flex items-center gap-2">
              {t.guideTitle[lang]}
            </h3>
            <div className="space-y-3">
              <p className="text-sm text-gray-700">{t.guideIntro[lang]}</p>
              <div className="flex flex-wrap gap-2">
                <span className="bg-blue-50 text-assisi-blue px-3 py-1 rounded-full text-xs font-bold ring-1 ring-blue-100">
                  {t.guideParking[lang]}
                </span>
                <span className="bg-blue-50 text-assisi-blue px-3 py-1 rounded-full text-xs font-bold ring-1 ring-blue-100">
                  {t.guideZtl[lang]}
                </span>
                <span className="bg-blue-50 text-assisi-blue px-3 py-1 rounded-full text-xs font-bold ring-1 ring-blue-100">
                  {t.guideLifts[lang]}
                </span>
              </div>
              <p className="text-xs text-gray-500 italic mt-2">
                * {t.guideAsk[lang]}
              </p>
            </div>
          </div>
        </div>

        {/* Partners CTA Section */}
        <div className="max-w-3xl mx-auto mt-16 bg-gradient-to-r from-assisi-blue/5 to-basilica-gold/10 rounded-2xl p-8 border border-assisi-blue/10">
          <h3 className="text-xl font-heading font-bold text-assisi-blue mb-2">
            {t.b2bTitle[lang]}
          </h3>
          <p className="text-gray-600 mb-4">{t.b2bDesc[lang]}</p>
          <Link
            href="/partners"
            className="inline-block py-3 px-6 bg-basilica-gold text-white font-semibold rounded-xl hover:bg-amber-600 transition-colors shadow-md"
          >
            {t.b2bBtn[lang]}
          </Link>
        </div>

        <footer className="mt-20 text-sm text-gray-400 font-mono flex flex-col items-center gap-2">
          <span>Powered by AssignAI • Next.js 16 • OpenAI</span>
          <Link href="/partners" className="text-assisi-blue hover:underline">
            {t.b2bProgram[lang]}
          </Link>
        </footer>
      </main>

      {/* Floating Chat Button */}
      <a
        href="/chat"
        className="fixed bottom-8 right-8 w-18 h-18 py-4 px-4 bg-basilica-gold hover:bg-amber-600 text-white rounded-full flex items-center justify-center shadow-2xl transition-transform hover:scale-110 z-50 animate-bounce group border-4 border-white"
      >
        <span className="absolute -top-12 right-0 bg-white text-gray-800 text-xs px-3 py-1.5 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap font-bold">
          {translations.common.askConcierge[lang]}
        </span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="32"
          height="32"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      </a>
    </div>
  );
}
