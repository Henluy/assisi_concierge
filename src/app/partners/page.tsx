import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";

export const experimental_ppr = true;

export const metadata: Metadata = {
  title: "Programma Partner",
  description:
    "Porta l'intelligenza di Assisi nella tua attività. Soluzione white-label per hotel, ristoranti e commercio locale.",
  alternates: { canonical: "/partners" },
  openGraph: {
    title: "Assisi AI Concierge — Programma Partner",
    description:
      "Più di un chatbot : una soluzione white-label qui transforme l'expérience des invités.",
    type: "website",
    url: "/partners",
  },
};

const AnimatedValue = ({ value, label }: { value: string; label: string }) => (
  <div className="flex flex-col items-center">
    <span className="text-4xl md:text-5xl font-bold text-basilica-gold">
      {value}
    </span>
    <span className="text-sm text-blue-100 uppercase tracking-widest mt-2">
      {label}
    </span>
  </div>
);

export default function PartnersPage() {
  return (
    <div className="min-h-screen bg-[#fafaf9] text-slate-900 selection:bg-basilica-gold selection:text-white">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:px-4 focus:py-2 focus:bg-assisi-blue focus:text-white focus:rounded"
      >
        Vai al contenuto principale
      </a>

      {/* Navigation */}
      <nav
        className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-8 py-4 flex justify-between items-center transition-all"
        aria-label="Primary"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 relative rounded-full overflow-hidden border border-basilica-gold">
            <Image
              src="/brand_logo.png"
              alt="Assisi AI Concierge"
              fill
              className="object-cover"
            />
          </div>
          <span className="font-heading font-bold text-assisi-blue text-lg hidden sm:block">
            Assisi AI Concierge
          </span>
        </div>
        <div className="flex gap-6 items-center">
          <Link
            href="mailto:partners@assisi-concierge.it"
            className="text-sm font-semibold text-slate-600 hover:text-assisi-blue transition-colors"
          >
            Supporto
          </Link>
          <Link
            href="mailto:partners@assisi-concierge.it"
            className="bg-assisi-blue text-white px-5 py-2 rounded-full text-sm font-bold hover:bg-blue-800 transition-all shadow-lg shadow-blue-900/10"
          >
            Contattaci
          </Link>
        </div>
      </nav>

      <main id="main">
        {/* Hero */}
        <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-8 overflow-hidden bg-white">
          <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-50/50 to-transparent -z-10"></div>
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
            <div className="flex-1 motion-safe:animate-in motion-safe:fade-in motion-safe:slide-in-from-bottom-4 motion-safe:duration-700">
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-100 rounded-full text-assisi-blue text-xs font-bold uppercase tracking-wider mb-6">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="motion-safe:animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                </span>
                Programma Partner 2026
              </div>
              <h1 className="text-5xl md:text-7xl font-heading font-bold text-assisi-blue leading-[1.1] mb-8">
                Porta l&apos;Intelligenza di Assisi{" "}
                <span className="text-basilica-gold italic font-serif">
                  nella tua attività.
                </span>
              </h1>
              <p className="text-xl text-slate-600 mb-10 leading-relaxed max-w-2xl">
                Più di un semplice chatbot. Una soluzione white-label che
                trasforma l&apos;esperienza dei tuoi ospiti, riduce il carico
                della reception e aumenta i tuoi ricavi.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  href="/dashboard/register"
                  className="bg-basilica-gold hover:bg-amber-600 text-white px-10 py-5 rounded-full font-bold text-lg transition-all transform hover:-translate-y-1 shadow-2xl shadow-amber-600/20"
                >
                  Diventa Partner
                </Link>
                <Link
                  href="#segments"
                  className="bg-slate-900 hover:bg-slate-800 text-white px-10 py-5 rounded-full font-bold text-lg transition-all transform hover:-translate-y-1 shadow-2xl shadow-slate-900/20"
                >
                  Scopri di più
                </Link>
              </div>
            </div>
            <div className="flex-1 relative motion-safe:animate-in motion-safe:fade-in motion-safe:zoom-in-95 motion-safe:duration-1000 motion-safe:delay-200">
              <div className="relative z-10 rounded-[30px] overflow-hidden shadow-[0_50px_100px_-20px_rgba(30,64,175,0.3)] bg-gradient-to-br from-assisi-blue to-blue-900 aspect-[4/5] flex items-center justify-center p-1">
                <div className="w-full h-full rounded-[28px] bg-white overflow-hidden relative border border-white/20">
                  <div className="p-6 bg-slate-50 border-b border-slate-100 flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-assisi-blue"></div>
                    <div className="w-24 h-3 bg-slate-200 rounded"></div>
                  </div>
                  <div className="p-8 space-y-6">
                    <div className="w-3/4 h-12 bg-blue-50 rounded-2xl p-3 flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-blue-200"></div>
                      <div className="w-full h-3 bg-blue-200/50 rounded"></div>
                    </div>
                    <div className="w-full h-40 bg-slate-50 border border-slate-100 rounded-2xl p-4">
                      <div className="flex gap-4 mb-4">
                        <div className="w-1/3 aspect-square bg-slate-200 rounded-lg"></div>
                        <div className="flex-1 pt-2 space-y-2">
                          <div className="w-full h-3 bg-slate-200 rounded"></div>
                          <div className="w-4/5 h-3 bg-slate-200 rounded"></div>
                        </div>
                      </div>
                      <div className="w-full h-10 bg-basilica-gold/10 border border-basilica-gold/20 rounded-xl flex items-center justify-center">
                        <span className="text-[10px] font-bold text-basilica-gold uppercase tracking-tighter">
                          Prenota Ora con Sconto Partner
                        </span>
                      </div>
                    </div>
                    <div className="w-2/3 ml-auto h-10 bg-slate-100 rounded-full"></div>
                  </div>
                </div>
              </div>
              <div
                className="absolute -top-10 -right-10 w-40 h-40 bg-basilica-gold rounded-full filter blur-3xl opacity-20 -z-10 motion-safe:animate-pulse"
                aria-hidden="true"
              />
              <div
                className="absolute -bottom-10 -left-10 w-60 h-60 bg-blue-400 rounded-full filter blur-3xl opacity-10 -z-10 motion-safe:animate-pulse"
                aria-hidden="true"
              />
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="bg-assisi-blue py-16 px-8 relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('/brand_logo.png')] bg-repeat opacity-[0.03] scale-50"></div>
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-around items-center gap-12 relative z-10">
            <AnimatedValue value="24/7" label="Supporto Clienti" />
            <div className="h-12 w-px bg-blue-700 hidden md:block" />
            <AnimatedValue value="100%" label="Hyper-Locale" />
            <div className="h-12 w-px bg-blue-700 hidden md:block" />
            <AnimatedValue value="+35%" label="Efficienza Reception" />
            <div className="h-12 w-px bg-blue-700 hidden md:block" />
            <AnimatedValue value="0€" label="Costo di Installazione" />
          </div>
        </section>

        {/* Segments */}
        <section id="segments" className="py-32 px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-24 max-w-3xl mx-auto">
              <h2 className="text-4xl md:text-5xl font-heading font-bold text-assisi-blue mb-6">
                Soluzioni dedicate per il territorio
              </h2>
              <p className="text-lg text-slate-600 leading-relaxed">
                Abbiamo progettato Assisi AI Concierge per integrarsi
                perfettamente nel tessuto economico locale, offrendo vantaggi
                specifici per ogni categoria.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <SegmentCard
                emoji="🏨"
                tone="blue"
                title="Hotel e Ricettività"
                description="Trasforma l'esperienza dei tuoi ospiti fornendo un assistente digitale che conosce ogni angolo di Assisi, disponibile anche quando la tua reception è chiusa."
                bullets={[
                  "Dashboard dedicata per insight sugli interessi degli ospiti",
                  "Integrazione con i vostri servizi (colazione, spa, etc.)",
                  "QRCode personalizzato per ogni stanza o hall",
                ]}
                ideal="Ideal for: Hotel, B&B, Agriturismi, Case Vacanze."
              />
              <SegmentCard
                emoji="🍽️"
                tone="amber"
                title="Commercio e Ristorazione"
                description={
                  <>
                    Diventa un{" "}
                    <span className="text-basilica-gold font-bold">
                      Partner Consigliato
                    </span>
                    . Appari nelle risposte dell&apos;AI quando i turisti
                    cercano dove mangiare o cosa comprare.
                  </>
                }
                bullets={[
                  "Posizionamento prioritario nelle suggerimenti gastronomici",
                  "Prenotazioni dirette tramite l'assistente IA",
                  "Analisi del traffico pedonale generato dal bot",
                ]}
                ideal="Ideal for: Ristoranti, Botteghe, Guide Turistiche, Gift Shop."
              />
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-32 px-8 bg-slate-50">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl font-heading font-bold text-assisi-blue mb-16 underline decoration-basilica-gold/30 decoration-4 underline-offset-8">
              Domande frequenti (FAQ)
            </h2>
            <div className="space-y-6 text-left">
              <FAQItem
                q="Quanto tempo richiede l'installazione?"
                a="Meno di 5 minuti. Una volta attivato il tuo account partner, riceverai il tuo kit di QRCode pronto per l'esposizione."
              />
              <FAQItem
                q="Funziona in più lingue?"
                a="Certamente. Il concierge comunica fluentemente in Italiano, Inglese, Francese, Tedesco e Spagnolo, rilevando automaticamente la lingua dello smartphone."
              />
              <FAQItem
                q="Posso aggiornare i miei dati (menu, orari)?"
                a="Sì, tramite la dashboard partner puoi caricare nuovi documenti, orari stagionali o menu che l'AI apprenderà istantaneamente."
              />
            </div>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-32 px-8 relative overflow-hidden bg-white">
          <div className="max-w-5xl mx-auto rounded-[60px] bg-gradient-to-br from-assisi-blue via-blue-900 to-slate-900 p-12 md:p-24 text-center text-white relative overflow-hidden">
            <div className="relative z-10">
              <h2 className="text-4xl md:text-6xl font-heading font-bold mb-8 leading-tight">
                Migliora l&apos;Ospitalità <br /> ad Assisi con noi.
              </h2>
              <p className="text-xl text-blue-100 mb-12 max-w-2xl mx-auto leading-relaxed">
                Unisciti alla rete di hotel e partner locali che stanno
                digitalizzando con cura l&apos;accoglienza turistica più bella
                del mondo.
              </p>
              <div className="flex flex-col sm:flex-row justify-center gap-6">
                <Link
                  href="mailto:partners@assisi-concierge.it"
                  className="bg-basilica-gold hover:bg-amber-600 text-white px-12 py-5 rounded-full font-bold text-xl transition-all shadow-2xl shadow-amber-600/30 transform hover:-translate-y-1"
                >
                  Contattaci Ora
                </Link>
                <Link
                  href="https://t.me/AssisiGuideBot"
                  target="_blank"
                  className="bg-white hover:bg-slate-100 text-assisi-blue px-12 py-5 rounded-full font-bold text-xl transition-all shadow-2xl transform hover:-translate-y-1"
                >
                  Prova il Bot
                </Link>
              </div>
              <p className="mt-12 text-blue-300 text-sm font-medium tracking-wide">
                Nessun contratto vincolante · Supporto tecnico incluso ·
                Disponibile in 5 lingue
              </p>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-white py-12 px-8 border-t border-slate-100">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
          <div className="flex items-center gap-4">
            <div className="w-8 h-8 relative rounded-full overflow-hidden grayscale">
              <Image
                src="/brand_logo.png"
                alt="Assisi AI Concierge"
                fill
                className="object-cover"
              />
            </div>
            <p className="text-slate-500 text-sm">
              © 2026 Assisi AI Concierge — Tutti i diritti riservati.
            </p>
          </div>
          <div className="flex gap-8 text-slate-500 text-sm font-medium">
            <Link
              href="/privacy"
              className="hover:text-assisi-blue transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              href="/terms"
              className="hover:text-assisi-blue transition-colors"
            >
              Termini del Servizio
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

function SegmentCard({
  emoji,
  tone,
  title,
  description,
  bullets,
  ideal,
}: {
  emoji: string;
  tone: "blue" | "amber";
  title: string;
  description: React.ReactNode;
  bullets: string[];
  ideal: string;
}) {
  const bg = tone === "blue" ? "bg-blue-50" : "bg-amber-50";
  const dot =
    tone === "blue"
      ? "bg-blue-100 text-blue-600"
      : "bg-amber-100 text-amber-600";
  const hoverBorder =
    tone === "blue" ? "hover:border-blue-100" : "hover:border-amber-100";
  return (
    <div
      className={`group bg-white p-12 rounded-[40px] border border-gray-100 shadow-sm hover:shadow-2xl ${hoverBorder} transition-all duration-500`}
    >
      <div
        className={`w-16 h-16 ${bg} rounded-2xl flex items-center justify-center text-3xl mb-8 group-hover:scale-110 transition-transform`}
        aria-hidden="true"
      >
        {emoji}
      </div>
      <h3 className="text-3xl font-heading font-bold text-assisi-blue mb-6">
        {title}
      </h3>
      <p className="text-lg text-slate-600 mb-8 leading-relaxed">
        {description}
      </p>
      <ul className="space-y-4 mb-10">
        {bullets.map((b) => (
          <li
            key={b}
            className="flex items-center gap-3 text-slate-700 font-medium"
          >
            <div
              className={`w-5 h-5 rounded-full ${dot} flex items-center justify-center text-xs font-bold`}
              aria-hidden="true"
            >
              ✓
            </div>
            {b}
          </li>
        ))}
      </ul>
      <div className="pt-8 border-t border-slate-100 italic text-slate-500 text-sm">
        {ideal}
      </div>
    </div>
  );
}

function FAQItem({ q, a }: { q: string; a: string }) {
  return (
    <details className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
      <summary className="font-bold text-assisi-blue mb-2 cursor-pointer">
        {q}
      </summary>
      <p className="text-slate-700 mt-3">{a}</p>
    </details>
  );
}
