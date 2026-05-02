import Link from "next/link";
import { cookies, headers } from "next/headers";
import {
  detectLanguageFromHeader,
  getSection,
  isLanguage,
  type Language,
} from "@/lib/i18n";

export const experimental_ppr = true;

async function resolveLanguage(): Promise<Language> {
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get("lang")?.value;
  if (isLanguage(cookieLang)) return cookieLang;
  const headerStore = await headers();
  return detectLanguageFromHeader(headerStore.get("accept-language"));
}

export default async function CheckoutSuccessPage() {
  const lang = await resolveLanguage();
  const t = getSection("chat", lang);

  return (
    <main
      id="main"
      className="min-h-screen flex items-center justify-center bg-gradient-to-br from-green-50 to-emerald-100"
    >
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md w-full text-center">
        <div className="text-6xl mb-6" aria-hidden="true">
          🎉
        </div>
        <h1 className="text-3xl font-bold text-gray-800 mb-4">
          {t.payment_success}
        </h1>
        <p className="text-gray-700 mb-8">{t.payment_desc}</p>

        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8">
          <p className="text-green-800 text-sm">{t.booking_confirmed}</p>
        </div>

        <div className="space-y-3">
          <Link
            href="/chat"
            className="block w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            {t.back_chat}
          </Link>
          <Link
            href="/"
            className="block w-full bg-gray-100 hover:bg-gray-200 text-gray-800 font-semibold py-3 px-4 rounded-lg transition-colors"
          >
            {t.home}
          </Link>
        </div>
      </div>
    </main>
  );
}
