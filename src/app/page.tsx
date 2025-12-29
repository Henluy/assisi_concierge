"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";

type Language = "fr" | "en" | "it" | "de" | "es";

const TRANSLATIONS = {
  fr: {
    subtitle: "Votre guide touristique intelligent à Assise.",
    description:
      "Découvrez les meilleurs restaurants, lieux secrets et histoires locales grâce à notre IA.",
    botCardTitle: "🤖 Chatbot Telegram",
    botCardDesc: "Posez vos questions et recevez des réponses instantanées.",
    botBtn: "Lancer le Bot",
    dashCardTitle: "📊 Espace Commerçant",
    dashCardDesc: "Suivez vos statistiques et commissions.",
    dashBtn: "Accéder au Dashboard",
    chatBtn: "Parler au Concierge",
  },
  en: {
    subtitle: "Your intelligent tourist guide in Assisi.",
    description:
      "Discover the best restaurants, secret spots, and local stories with our AI.",
    botCardTitle: "🤖 Telegram Chatbot",
    botCardDesc: "Ask your questions and get instant answers.",
    botBtn: "Launch Bot",
    dashCardTitle: "📊 Merchant Area",
    dashCardDesc: "Track your statistics and commissions.",
    dashBtn: "Access Dashboard",
    chatBtn: "Talk to Concierge",
  },
  it: {
    subtitle: "La tua guida turistica intelligente ad Assisi.",
    description:
      "Scopri i migliori ristoranti, luoghi segreti e storie locali grazie alla nostra IA.",
    botCardTitle: "🤖 Chatbot Telegram",
    botCardDesc: "Fai le tue domande e ricevi risposte immediate.",
    botBtn: "Avvia Bot",
    dashCardTitle: "📊 Area Commercianti",
    dashCardDesc: "Monitora le tue statistiche e commissioni.",
    dashBtn: "Accedi alla Dashboard",
    chatBtn: "Parla col Concierge",
  },
  de: {
    subtitle: "Ihr intelligenter Reiseführer in Assisi.",
    description:
      "Entdecken Sie die besten Restaurants, geheimen Orte und lokalen Geschichten mit unserer KI.",
    botCardTitle: "🤖 Telegram Chatbot",
    botCardDesc: "Stellen Sie Ihre Fragen und erhalten Sie sofort Antworten.",
    botBtn: "Bot starten",
    dashCardTitle: "📊 Händlerbereich",
    dashCardDesc: "Verfolgen Sie Ihre Statistiken und Provisionen.",
    dashBtn: "Dashboard aufrufen",
    chatBtn: "Sprechen Sie mit dem Concierge",
  },
  es: {
    subtitle: "Tu guía turístico inteligente en Asís.",
    description:
      "Descubre los mejores restaurantes, lugares secretos e historias locales con nuestra IA.",
    botCardTitle: "🤖 Chatbot Telegram",
    botCardDesc: "Haz tus preguntas y recibe respuestas instantáneas.",
    botBtn: "Iniciar Bot",
    dashCardTitle: "📊 Área de Comerciantes",
    dashCardDesc: "Sigue tus estadísticas y comisiones.",
    dashBtn: "Acceder al Dashboard",
    chatBtn: "Hablar con el Conserje",
  },
};

const FLAGS: Record<Language, string> = {
  fr: "🇫🇷",
  en: "🇬🇧",
  it: "🇮🇹",
  de: "🇩🇪",
  es: "🇪🇸",
};

export default function Home() {
  const [lang, setLang] = useState<Language>("fr");

  useEffect(() => {
    // Auto-detect browser language
    if (typeof window !== "undefined") {
      const browserLang = navigator.language.split("-")[0];
      if (["fr", "en", "it", "de", "es"].includes(browserLang)) {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setLang((prev) =>
          prev !== browserLang ? (browserLang as Language) : prev,
        );
      }
    }
  }, []);

  const t = TRANSLATIONS[lang];

  return (
    <div className="min-h-screen bg-umbrian-stone flex flex-col items-center justify-center p-8 relative">
      {/* Language Selector */}
      <div className="absolute top-6 right-6 flex gap-2">
        {(Object.keys(FLAGS) as Language[]).map((l) => (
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
          {t.subtitle}
        </p>
        <p className="text-md text-gray-500 max-w-lg mx-auto italic">
          &quot;{t.description}&quot;
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-3xl mx-auto mt-12">
          {/* Bot Card */}
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-assisi-blue/10 hover:shadow-2xl hover:-translate-y-1 transition-all group">
            <h2 className="text-2xl font-heading font-bold text-assisi-blue mb-3 group-hover:text-basilica-gold transition-colors">
              {t.botCardTitle}
            </h2>
            <p className="text-gray-600 mb-6 leading-relaxed">{t.botCardDesc}</p>
            <a
              href="https://t.me/AssisiGuideBot"
              target="_blank"
              className="inline-block w-full py-4 px-6 bg-assisi-blue text-white font-semibold rounded-xl hover:bg-blue-800 transition-colors shadow-md hover:shadow-lg"
            >
              {t.botBtn}
            </a>
          </div>

          {/* Dashboard Card */}
          <div className="bg-white p-8 rounded-2xl shadow-xl border border-assisi-blue/10 hover:shadow-2xl hover:-translate-y-1 transition-all group">
            <h2 className="text-2xl font-heading font-bold text-franciscan-brown mb-3 group-hover:text-basilica-gold transition-colors">
              {t.dashCardTitle}
            </h2>
            <p className="text-gray-600 mb-6 leading-relaxed">{t.dashCardDesc}</p>
            <Link
              href="/dashboard?merchantId=demo-merchant-id"
              className="inline-block w-full py-4 px-6 bg-white text-franciscan-brown border-2 border-franciscan-brown/20 font-semibold rounded-xl hover:bg-franciscan-brown hover:text-white transition-all shadow-sm"
            >
              {t.dashBtn}
            </Link>
          </div>
        </div>

        {/* Discovery Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mt-12">
          {/* Novità 2026 Section */}
          <div className="bg-white/40 backdrop-blur-sm p-6 rounded-2xl border border-basilica-gold/10 text-left">
            <h3 className="text-lg font-heading font-bold text-assisi-blue mb-4 flex items-center gap-2">
              📅 Novità del Centenario 2026
            </h3>
            <ul className="space-y-3 text-sm text-gray-700">
              <li className="flex gap-2">
                <span className="text-basilica-gold">✨</span>
                <span><b>Ostensione di San Francesco:</b> Programma completo per il Giubileo.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-basilica-gold">✨</span>
                <span><b>WTE 2026:</b> World Tourism Event torna ad Assisi.</span>
              </li>
              <li className="flex gap-2">
                <span className="text-basilica-gold">✨</span>
                <span><b>Calendimaggio:</b> Edizione speciale degli 800 anni.</span>
              </li>
            </ul>
          </div>

          {/* Guida Pratica Section */}
          <div className="bg-white/40 backdrop-blur-sm p-6 rounded-2xl border border-assisi-blue/10 text-left">
            <h3 className="text-lg font-heading font-bold text-assisi-blue mb-4 flex items-center gap-2">
              🚗 Guida Pratica Assisi
            </h3>
            <div className="space-y-3">
              <p className="text-sm text-gray-700">
                Ottieni info immediate su:
              </p>
              <div className="flex flex-wrap gap-2">
                <span className="bg-blue-50 text-assisi-blue px-3 py-1 rounded-full text-xs font-bold ring-1 ring-blue-100">Parcheggi 2025/26</span>
                <span className="bg-blue-50 text-assisi-blue px-3 py-1 rounded-full text-xs font-bold ring-1 ring-blue-100">Orari ZTL</span>
                <span className="bg-blue-50 text-assisi-blue px-3 py-1 rounded-full text-xs font-bold ring-1 ring-blue-100">Ascensori Porta Nuova</span>
              </div>
              <p className="text-xs text-gray-500 italic mt-2">
                * Chiedi al Concierge: &quot;Dove parcheggio oggi?&quot;
              </p>
            </div>
          </div>
        </div>

        {/* Partners CTA Section */}
        <div className="max-w-3xl mx-auto mt-16 bg-gradient-to-r from-assisi-blue/5 to-basilica-gold/10 rounded-2xl p-8 border border-assisi-blue/10">
          <h3 className="text-xl font-heading font-bold text-assisi-blue mb-2">
            🏨 Sei un Hotel o un Commerciante?
          </h3>
          <p className="text-gray-600 mb-4">
            Scopri come integrare l&apos;AI Concierge nella tua attività e aumentare le tue prenotazioni.
          </p>
          <Link
            href="/partners"
            className="inline-block py-3 px-6 bg-basilica-gold text-white font-semibold rounded-xl hover:bg-amber-600 transition-colors shadow-md"
          >
            Diventa Partner →
          </Link>
        </div>

        <footer className="mt-20 text-sm text-gray-400 font-mono flex flex-col items-center gap-2">
          <span>Powered by AssignAI • Next.js 15 • OpenAI</span>
          <Link href="/partners" className="text-assisi-blue hover:underline">
            Programma Partner B2B
          </Link>
        </footer>
      </main>

      {/* Floating Chat Button */}
      <a
        href="/chat"
        className="fixed bottom-8 right-8 w-18 h-18 py-4 px-4 bg-basilica-gold hover:bg-amber-600 text-white rounded-full flex items-center justify-center shadow-2xl transition-transform hover:scale-110 z-50 animate-bounce group border-4 border-white"
      >
        <span className="absolute -top-12 right-0 bg-white text-gray-800 text-xs px-3 py-1.5 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap font-bold">
          {t.chatBtn}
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
