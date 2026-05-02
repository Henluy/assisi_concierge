"use client";

import { useEffect, useState } from "react";
import { t, isLanguage, DEFAULT_LANGUAGE, type Language } from "@/lib/i18n";
import { toast } from "@/lib/toast";

interface KnowledgeItem {
  id: string;
  content: string;
  metadata?: {
    type?: string;
    isMerchantKnowledge?: boolean;
    merchantId?: string;
    [key: string]: unknown;
  };
}

function readLangCookie(): Language {
  if (typeof document === "undefined") return DEFAULT_LANGUAGE;
  const match = document.cookie.match(/(?:^|;\s*)lang=([^;]+)/);
  const value = match?.[1];
  return isLanguage(value) ? value : DEFAULT_LANGUAGE;
}

export default function KnowledgeAdmin() {
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [lang, setLang] = useState<Language>(DEFAULT_LANGUAGE);

  useEffect(() => {
    setLang(readLangCookie());
  }, []);

  const fetchKnowledge = async () => {
    const res = await fetch(`/api/admin/knowledge?q=${search}`);
    const data = await res.json();
    if (Array.isArray(data)) setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchKnowledge();
    }, 300);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const deleteItem = async (id: string) => {
    const ok = await toast.confirm(t("admin.confirmDeleteKnowledge", lang), {
      confirmLabel: t("common.delete", lang),
      cancelLabel: t("common.cancel", lang),
      tone: "destructive",
    });
    if (!ok) return;
    const res = await fetch(`/api/admin/knowledge?id=${id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      toast.success(t("admin.knowledgeDeleted", lang));
      fetchKnowledge();
    } else {
      toast.error(t("common.error", lang));
    }
  };

  if (loading && items.length === 0)
    return (
      <div className="p-20 text-center motion-safe:animate-pulse text-basilica-gold font-black uppercase tracking-widest text-xs">
        {t("common.loading", lang)}
      </div>
    );

  return (
    <div className="space-y-12 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-1000">
      <header className="flex justify-between items-end gap-4">
        <div>
          <h1 className="text-5xl font-heading font-black tracking-tighter text-white mb-2">
            {t("admin.knowledgeTitle", lang)}
          </h1>
          <p className="text-gray-400 font-medium">
            {t("admin.knowledgeDescription", lang)}
          </p>
        </div>
        <div className="w-1/3">
          <label htmlFor="kb-search" className="sr-only">
            {t("admin.knowledgeSearch", lang)}
          </label>
          <input
            id="kb-search"
            type="text"
            placeholder={t("admin.knowledgeSearch", lang)}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-[#111113] border border-white/5 rounded-2xl px-6 py-4 text-sm text-white focus:border-basilica-gold/50 focus:ring-1 focus:ring-basilica-gold/30 transition-all outline-none"
          />
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6">
        {items.map((item) => (
          <div
            key={item.id}
            className="bg-[#111113] border border-white/5 p-8 rounded-[2rem] hover:bg-[#161618] transition-all group relative overflow-hidden"
          >
            <div className="flex justify-between items-start mb-4 relative z-10">
              <div className="flex gap-3">
                <span className="text-[10px] font-black bg-basilica-gold/10 text-basilica-gold px-3 py-1.5 rounded-lg border border-basilica-gold/20 uppercase tracking-widest">
                  {item.metadata?.type || "CORE"}
                </span>
                {item.metadata?.isMerchantKnowledge && (
                  <span className="text-[10px] font-black bg-blue-500/10 text-blue-400 px-3 py-1.5 rounded-lg border border-blue-500/20 uppercase tracking-widest">
                    {t("admin.merchantUpload", lang)}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => deleteItem(item.id)}
                aria-label={t("admin.deleteVector", lang)}
                className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-[10px] font-black text-red-500/60 hover:text-red-500 uppercase tracking-widest transition-all"
              >
                [ {t("admin.deleteVector", lang)} ]
              </button>
            </div>

            <div className="relative z-10">
              <p className="text-gray-300 text-sm leading-relaxed font-medium mb-4 italic">
                &quot;{item.content}&quot;
              </p>

              <div className="flex gap-4 items-center">
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">
                  UUID:{" "}
                  <span className="text-gray-400 select-all font-mono">
                    {item.id}
                  </span>
                </div>
                <div className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">
                  Source:{" "}
                  <span className="text-gray-400">
                    {item.metadata?.merchantId || "System Core"}
                  </span>
                </div>
              </div>
            </div>

            <div
              className="absolute right-8 bottom-4 text-9xl font-black text-white/[0.01] pointer-events-none select-none italic tracking-tighter"
              aria-hidden="true"
            >
              {item.metadata?.type || "KNOWLEDGE"}
            </div>
          </div>
        ))}

        {items.length === 0 && (
          <div className="py-20 text-center border-2 border-dashed border-white/5 rounded-[3rem]">
            <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">
              {t("common.error", lang) === "Errore"
                ? "Nessun risultato."
                : "No results."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
