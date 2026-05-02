import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { createAdminClient } from "@/lib/supabase";
import {
  isLanguage,
  formatDate,
  DEFAULT_LANGUAGE,
  type Language,
} from "@/lib/i18n";

interface PostcardData {
  title: Record<Language, string> | null;
  locations_visited: number;
  created_at: string;
}

const SITE_URL =
  process.env.NEXT_PUBLIC_BASE_URL || "https://assisi-concierge.vercel.app";

const labels: Record<
  Language,
  {
    visitedPlaces: string;
    shareText: string;
    startBtn: string;
    poweredBy: string;
    notFound: string;
    goHome: string;
    defaultTitle: string;
  }
> = {
  en: {
    visitedPlaces: "places visited in Assisi",
    shareText: "Share your journey too!",
    startBtn: "Start Your Journey",
    poweredBy: "Powered by Assisi Concierge AI",
    notFound: "Postcard not found",
    goHome: "Go Home",
    defaultTitle: "My Assisi Journey",
  },
  it: {
    visitedPlaces: "luoghi visitati ad Assisi",
    shareText: "Condividi anche tu il tuo viaggio!",
    startBtn: "Inizia il Tuo Viaggio",
    poweredBy: "Powered by Assisi Concierge AI",
    notFound: "Cartolina non trovata",
    goHome: "Torna alla Home",
    defaultTitle: "Il Mio Viaggio ad Assisi",
  },
  fr: {
    visitedPlaces: "lieux visités à Assise",
    shareText: "Partagez aussi votre voyage !",
    startBtn: "Commencez Votre Voyage",
    poweredBy: "Powered by Assisi Concierge AI",
    notFound: "Carte postale introuvable",
    goHome: "Retour à l'accueil",
    defaultTitle: "Mon Voyage à Assise",
  },
  de: {
    visitedPlaces: "Orte in Assisi besucht",
    shareText: "Teile auch deine Reise!",
    startBtn: "Starte Deine Reise",
    poweredBy: "Powered by Assisi Concierge AI",
    notFound: "Postkarte nicht gefunden",
    goHome: "Zur Startseite",
    defaultTitle: "Meine Reise nach Assisi",
  },
  es: {
    visitedPlaces: "lugares visitados en Asís",
    shareText: "¡Comparte tu viaje también!",
    startBtn: "Comienza Tu Viaje",
    poweredBy: "Powered by Assisi Concierge AI",
    notFound: "Postal no encontrada",
    goHome: "Volver al inicio",
    defaultTitle: "Mi Viaje a Asís",
  },
};

async function loadPostcard(token: string): Promise<PostcardData | null> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("user_postcards")
    .select("title, locations_visited, created_at")
    .eq("share_token", token)
    .maybeSingle();
  return (data as PostcardData) || null;
}

async function resolveLang(): Promise<Language> {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get("lang")?.value;
  return isLanguage(cookieLang) ? cookieLang : DEFAULT_LANGUAGE;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ token: string }>;
}): Promise<Metadata> {
  const { token } = await params;
  const postcard = await loadPostcard(token);
  const lang = await resolveLang();
  const t = labels[lang];

  if (!postcard) {
    return { title: t.notFound, robots: { index: false } };
  }

  const title = postcard.title?.[lang] ?? postcard.title?.en ?? t.defaultTitle;
  const description = `${postcard.locations_visited} ${t.visitedPlaces}.`;
  const url = `${SITE_URL}/postcard/${token}`;

  return {
    title,
    description,
    robots: { index: true, follow: true },
    openGraph: {
      type: "article",
      url,
      title,
      description,
      siteName: "Assisi AI Concierge",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
    },
    alternates: { canonical: url },
  };
}

export default async function PostcardPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  const lang = await resolveLang();
  const t = labels[lang];
  const postcard = await loadPostcard(token);

  if (!postcard) {
    return (
      <div className="min-h-screen bg-umbrian-stone flex items-center justify-center p-6">
        <div className="bg-white p-8 rounded-3xl shadow-xl text-center max-w-md">
          <p className="text-4xl mb-4" aria-hidden="true">
            📭
          </p>
          <p className="text-gray-700 font-medium">{t.notFound}</p>
          <Link
            href="/"
            className="mt-6 inline-block bg-basilica-gold text-white px-6 py-3 rounded-xl font-bold"
          >
            {t.goHome}
          </Link>
        </div>
      </div>
    );
  }

  const postcardTitle =
    postcard.title?.[lang] ?? postcard.title?.en ?? t.defaultTitle;

  return (
    <main className="min-h-screen bg-gradient-to-br from-amber-50 via-orange-50 to-rose-50 flex items-center justify-center p-6">
      <article className="bg-white rounded-3xl shadow-2xl overflow-hidden max-w-lg w-full border-8 border-white relative">
        <div
          className="absolute top-4 right-4 w-16 h-16 bg-red-100 rounded-lg border-2 border-dashed border-red-300 flex items-center justify-center transform rotate-6"
          aria-hidden="true"
        >
          <span className="text-2xl">🛂</span>
        </div>

        <div className="h-48 bg-gradient-to-r from-assisi-blue to-blue-800 relative overflow-hidden">
          <div
            className="absolute inset-0 flex items-center justify-center"
            aria-hidden="true"
          >
            <span className="text-8xl opacity-20">⛪</span>
          </div>
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-6">
            <h1 className="text-3xl font-heading font-black text-white drop-shadow-lg">
              {postcardTitle}
            </h1>
          </div>
        </div>

        <div className="p-8">
          <div className="flex items-center gap-4 mb-8">
            <div className="w-20 h-20 bg-basilica-gold/10 rounded-2xl flex items-center justify-center">
              <span className="text-4xl font-black text-basilica-gold">
                {postcard.locations_visited}
              </span>
            </div>
            <div>
              <p className="text-lg font-bold text-gray-800">
                {t.visitedPlaces}
              </p>
              <p className="text-xs text-gray-500">
                {formatDate(postcard.created_at, lang)}
              </p>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-6 text-center">
            <p className="text-sm text-gray-600 mb-4">{t.shareText}</p>
            <Link
              href="/"
              className="inline-block bg-basilica-gold text-white px-8 py-4 rounded-2xl font-black uppercase tracking-widest text-xs hover:bg-amber-600 transition-all shadow-lg"
            >
              {t.startBtn}
            </Link>
          </div>

          <p className="text-center text-xs text-gray-500 mt-8 font-mono">
            {t.poweredBy}
          </p>
        </div>
      </article>
    </main>
  );
}

// Mark this page as not statically prerenderable (needs DB lookup per token).
export const dynamic = "force-dynamic";

// Suppress unused-import lint for notFound (kept for future use)
void notFound;
