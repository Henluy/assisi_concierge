import Link from "next/link";
import Image from "next/image";
import { cookies, headers } from "next/headers";
import {
  detectLanguageFromHeader,
  getSection,
  isLanguage,
  type Language,
} from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/LanguageSwitcher";
import { HeroSearchForm } from "@/components/HeroSearchForm";

export const experimental_ppr = true;

async function resolveLanguage(): Promise<Language> {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get("lang")?.value;
  if (isLanguage(cookieLang)) return cookieLang;
  const headerStore = await headers();
  return detectLanguageFromHeader(headerStore.get("accept-language"));
}

export default async function Home() {
  const lang = await resolveLanguage();
  const t = getSection("home", lang);
  const tc = getSection("common", lang);

  return (
    <div className="min-h-screen bg-umbrian-stone flex flex-col items-center justify-center p-8 relative">
      <LanguageSwitcher current={lang} className="absolute top-6 right-6" />

      <main id="main" className="max-w-4xl w-full text-center space-y-10 mt-12">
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
        <p className="text-xl md:text-2xl text-gray-700 max-w-2xl mx-auto font-light leading-relaxed">
          {t.subtitle}
        </p>
        <p className="text-md text-gray-600 max-w-lg mx-auto italic">
          &quot;{t.description}&quot;
        </p>

        <HeroSearchForm
          placeholder={t.askPlaceholder}
          submitLabel={tc.askConcierge}
          quickSuggestions={[
            {
              label: t.quickEat,
              query: t.quickEat.replace(/[\p{Emoji}]/gu, "").trim(),
            },
            {
              label: t.quickBus,
              query: t.quickBus.replace(/[\p{Emoji}]/gu, "").trim(),
            },
            {
              label: t.quickMass,
              query: t.quickMass.replace(/[\p{Emoji}]/gu, "").trim(),
            },
          ]}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto mt-12">
          <ServiceCard
            title={t.botTitle}
            desc={t.botDesc}
            cta={t.botBtn}
            href="https://t.me/AssisiGuideBot"
            external
            color="assisi-blue"
            hoverColor="basilica-gold"
            buttonClass="bg-assisi-blue text-white hover:bg-blue-800"
          />
          <ServiceCard
            title={t.mapTitle}
            desc={t.mapDesc}
            cta={t.mapBtn}
            href="/map"
            color="green-700"
            hoverColor="basilica-gold"
            buttonClass="bg-green-600 text-white hover:bg-green-700"
          />
          <ServiceCard
            title={t.travelerTitle}
            desc={t.travelerDesc}
            cta={t.travelerBtn}
            href="/auth"
            color="basilica-gold"
            hoverColor="assisi-blue"
            buttonClass="bg-basilica-gold text-white hover:bg-amber-600"
          />
          <ServiceCard
            title={t.merchantTitle}
            desc={t.merchantDesc}
            cta={t.merchantBtn}
            href="/dashboard"
            color="franciscan-brown"
            hoverColor="basilica-gold"
            buttonClass="bg-white text-franciscan-brown border-2 border-franciscan-brown/20 hover:bg-franciscan-brown hover:text-white"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mt-12">
          <div className="bg-white/40 backdrop-blur-sm p-6 rounded-2xl border border-basilica-gold/10 text-left">
            <h3 className="text-lg font-heading font-bold text-assisi-blue mb-4 flex items-center gap-2">
              {t.newsTitle}
            </h3>
            <ul className="space-y-3 text-sm text-gray-700">
              <li className="flex gap-2">
                <span className="text-basilica-gold" aria-hidden="true">
                  ✨
                </span>
                <span>{t.newsItem1}</span>
              </li>
              <li className="flex gap-2">
                <span className="text-basilica-gold" aria-hidden="true">
                  ✨
                </span>
                <span>{t.newsItem2}</span>
              </li>
              <li className="flex gap-2">
                <span className="text-basilica-gold" aria-hidden="true">
                  ✨
                </span>
                <span>{t.newsItem3}</span>
              </li>
            </ul>
          </div>

          <div className="bg-white/40 backdrop-blur-sm p-6 rounded-2xl border border-assisi-blue/10 text-left">
            <h3 className="text-lg font-heading font-bold text-assisi-blue mb-4 flex items-center gap-2">
              {t.guideTitle}
            </h3>
            <div className="space-y-3">
              <p className="text-sm text-gray-700">{t.guideIntro}</p>
              <div className="flex flex-wrap gap-2">
                <span className="bg-blue-50 text-assisi-blue px-3 py-1 rounded-full text-xs font-bold ring-1 ring-blue-100">
                  {t.guideParking}
                </span>
                <span className="bg-blue-50 text-assisi-blue px-3 py-1 rounded-full text-xs font-bold ring-1 ring-blue-100">
                  {t.guideZtl}
                </span>
                <span className="bg-blue-50 text-assisi-blue px-3 py-1 rounded-full text-xs font-bold ring-1 ring-blue-100">
                  {t.guideLifts}
                </span>
              </div>
              <p className="text-xs text-gray-600 italic mt-2">
                * {t.guideAsk}
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto mt-16 bg-gradient-to-r from-assisi-blue/5 to-basilica-gold/10 rounded-2xl p-8 border border-assisi-blue/10">
          <h3 className="text-xl font-heading font-bold text-assisi-blue mb-2">
            {t.b2bTitle}
          </h3>
          <p className="text-gray-700 mb-4">{t.b2bDesc}</p>
          <Link
            href="/partners"
            className="inline-block py-3 px-6 bg-basilica-gold text-white font-semibold rounded-xl hover:bg-amber-600 transition-colors shadow-md"
          >
            {t.b2bBtn}
          </Link>
        </div>

        <footer className="mt-20 text-sm text-gray-500 font-mono flex flex-col items-center gap-2">
          <span>Powered by Assisi Concierge AI · Next.js 16 · OpenAI</span>
          <Link href="/partners" className="text-assisi-blue hover:underline">
            {t.b2bProgram}
          </Link>
        </footer>
      </main>

      <Link
        href="/chat"
        aria-label={tc.askConcierge}
        className="fixed bottom-8 right-8 w-[72px] h-[72px] bg-basilica-gold hover:bg-amber-600 text-white rounded-full flex items-center justify-center shadow-2xl transition-transform hover:scale-110 z-50 motion-safe:animate-bounce border-4 border-white"
      >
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
          aria-hidden="true"
        >
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
        </svg>
      </Link>
    </div>
  );
}

interface ServiceCardProps {
  title: string;
  desc: string;
  cta: string;
  href: string;
  external?: boolean;
  color: string;
  hoverColor: string;
  buttonClass: string;
}

function ServiceCard({
  title,
  desc,
  cta,
  href,
  external,
  color,
  hoverColor,
  buttonClass,
}: ServiceCardProps) {
  const titleClass = `text-2xl font-heading font-bold text-${color} mb-3 group-hover:text-${hoverColor} transition-colors`;
  const innerButton = (
    <span
      className={`inline-block w-full py-4 px-6 ${buttonClass} font-semibold rounded-xl transition-colors shadow-md hover:shadow-lg`}
    >
      {cta}
    </span>
  );
  return (
    <div className="bg-white p-8 rounded-2xl shadow-xl border border-assisi-blue/10 hover:shadow-2xl hover:-translate-y-1 transition-all group">
      <h2 className={titleClass}>{title}</h2>
      <p className="text-gray-700 mb-6 leading-relaxed">{desc}</p>
      {external ? (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {innerButton}
        </a>
      ) : (
        <Link href={href}>{innerButton}</Link>
      )}
    </div>
  );
}
