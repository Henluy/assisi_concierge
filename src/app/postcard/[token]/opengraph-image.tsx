import { ImageResponse } from "next/og";
import { createAdminClient } from "@/lib/supabase";
import { isLanguage, DEFAULT_LANGUAGE, type Language } from "@/lib/i18n";

export const runtime = "nodejs";
export const alt = "Assisi AI Concierge — Travel Postcard";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const labels: Record<
  Language,
  { visited: string; defaultTitle: string; subtitle: string }
> = {
  en: {
    visited: "places visited in Assisi",
    defaultTitle: "My Assisi Journey",
    subtitle: "Powered by Assisi Concierge AI",
  },
  it: {
    visited: "luoghi visitati ad Assisi",
    defaultTitle: "Il Mio Viaggio ad Assisi",
    subtitle: "Powered by Assisi Concierge AI",
  },
  fr: {
    visited: "lieux visités à Assise",
    defaultTitle: "Mon Voyage à Assise",
    subtitle: "Powered by Assisi Concierge AI",
  },
  de: {
    visited: "Orte in Assisi besucht",
    defaultTitle: "Meine Reise nach Assisi",
    subtitle: "Powered by Assisi Concierge AI",
  },
  es: {
    visited: "lugares visitados en Asís",
    defaultTitle: "Mi Viaje a Asís",
    subtitle: "Powered by Assisi Concierge AI",
  },
};

interface PostcardRow {
  title: Partial<Record<Language, string>> | null;
  locations_visited: number | null;
}

async function loadPostcard(token: string): Promise<PostcardRow | null> {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("user_postcards")
    .select("title, locations_visited")
    .eq("share_token", token)
    .maybeSingle();
  return (data as PostcardRow) || null;
}

export default async function PostcardOgImage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;

  // Resolve language from the URL fragment if present (?lang=fr) — falls back
  // to the default. ImageResponse runs in a clean isolate without cookies().
  const lang: Language = DEFAULT_LANGUAGE;
  void isLanguage; // kept for future expansion if we add ?lang=

  const postcard = await loadPostcard(token);
  const t = labels[lang];

  const title =
    postcard?.title?.[lang] ?? postcard?.title?.en ?? t.defaultTitle;
  const count = postcard?.locations_visited ?? 0;

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "80px",
        background:
          "linear-gradient(135deg, #fef3c7 0%, #fed7aa 50%, #fecaca 100%)",
        fontFamily: "sans-serif",
        color: "#1e3a5f",
      }}
    >
      <div
        style={{
          position: "absolute",
          top: "60px",
          right: "60px",
          width: "120px",
          height: "120px",
          borderRadius: "16px",
          border: "4px dashed #b91c1c",
          backgroundColor: "#fee2e2",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          transform: "rotate(6deg)",
          fontSize: "72px",
        }}
      >
        🛂
      </div>

      <div
        style={{
          fontSize: "180px",
          marginBottom: "24px",
        }}
      >
        ⛪
      </div>

      <div
        style={{
          fontSize: "72px",
          fontWeight: 900,
          textAlign: "center",
          marginBottom: "32px",
          maxWidth: "1000px",
          letterSpacing: "-0.025em",
        }}
      >
        {title}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: "20px",
          fontSize: "48px",
          marginBottom: "48px",
        }}
      >
        <span style={{ fontSize: "120px", fontWeight: 900, color: "#d97706" }}>
          {count}
        </span>
        <span style={{ color: "#374151" }}>{t.visited}</span>
      </div>

      <div
        style={{
          fontSize: "28px",
          color: "#6b7280",
          fontStyle: "italic",
          letterSpacing: "0.05em",
        }}
      >
        {t.subtitle}
      </div>
    </div>,
    size,
  );
}
