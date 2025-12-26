"use client";

import Image from 'next/image';
import Link from 'next/link';
import { useEffect, useState } from 'react';

const AnimatedValue = ({ value, label }: { value: string; label: string }) => (
    <div className="flex flex-col items-center">
        <span className="text-4xl md:text-5xl font-bold text-basilica-gold">{value}</span>
        <span className="text-sm text-blue-200 uppercase tracking-widest mt-2">{label}</span>
    </div>
);

export default function PartnersPage() {
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setIsVisible(true);
    }, []);

    return (
        <div className="min-h-screen bg-[#fafaf9] text-slate-900 selection:bg-basilica-gold selection:text-white">
            {/* Navigation (Light) */}
            <nav className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 px-8 py-4 flex justify-between items-center transition-all">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 relative rounded-full overflow-hidden border border-basilica-gold">
                        <Image src="/brand_logo.png" alt="Assisi AI Logo" fill className="object-cover" />
                    </div>
                    <span className="font-heading font-bold text-assisi-blue text-lg hidden sm:block">Assisi AI Concierge</span>
                </div>
                <div className="flex gap-6 items-center">
                    <Link href="mailto:partners@assisi-concierge.it" className="text-sm font-semibold text-slate-600 hover:text-assisi-blue transition-colors">Supporto</Link>
                    <Link
                        href="mailto:partners@assisi-concierge.it"
                        className="bg-assisi-blue text-white px-5 py-2 rounded-full text-sm font-bold hover:bg-blue-800 transition-all shadow-lg shadow-blue-900/10"
                    >
                        Contattaci
                    </Link>
                </div>
            </nav>

            {/* Hero Section: Premium B2B Focus */}
            <section className="relative pt-32 pb-20 md:pt-48 md:pb-32 px-8 overflow-hidden bg-white">
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-blue-50/50 to-transparent -z-10"></div>
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
                    <div className={`flex-1 transition-all duration-1000 ${isVisible ? 'translate-y-0 opacity-100' : 'translate-y-10 opacity-0'}`}>
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-blue-50 border border-blue-100 rounded-full text-assisi-blue text-xs font-bold uppercase tracking-wider mb-6">
                            <span className="relative flex h-2 w-2">
                                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                                <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                            </span>
                            Programma Partner 2025
                        </div>
                        <h1 className="text-5xl md:text-7xl font-heading font-bold text-assisi-blue leading-[1.1] mb-8">
                            Porta l&apos;Intelligenza di Assisi <span className="text-basilica-gold italic font-serif">nella tua attività.</span>
                        </h1>
                        <p className="text-xl text-slate-600 mb-10 leading-relaxed max-w-2xl">
                            Più di un semplice chatbot. Una soluzione white-label che trasforma l&apos;esperienza dei tuoi ospiti, riduce il carico della reception e aumenta i tuoi ricavi.
                        </p>
                        <div className="flex flex-wrap gap-4">
                            <Link
                                href="mailto:partners@assisi-concierge.it"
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
                    <div className={`flex-1 relative transition-all duration-1000 delay-300 ${isVisible ? 'scale-100 opacity-100' : 'scale-95 opacity-0'}`}>
                        <div className="relative z-10 rounded-[30px] overflow-hidden shadow-[0_50px_100px_-20px_rgba(30,64,175,0.3)] bg-gradient-to-br from-assisi-blue to-blue-900 aspect-[4/5] flex items-center justify-center p-1">
                            <div className="w-full h-full rounded-[28px] bg-white overflow-hidden relative border border-white/20">
                                {/* Mockup Mock Chat */}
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
                                            <span className="text-[10px] font-bold text-basilica-gold uppercase tracking-tighter">Prenota Ora con Sconto Partner</span>
                                        </div>
                                    </div>
                                    <div className="w-2/3 ml-auto h-10 bg-slate-100 rounded-full"></div>
                                </div>
                            </div>
                        </div>
                        {/* Abstract Decor */}
                        <div className="absolute -top-10 -right-10 w-40 h-40 bg-basilica-gold rounded-full filter blur-3xl opacity-20 -z-10 animate-pulse"></div>
                        <div className="absolute -bottom-10 -left-10 w-60 h-60 bg-blue-400 rounded-full filter blur-3xl opacity-10 -z-10 animate-pulse"></div>
                    </div>
                </div>
            </section>

            {/* Social Proof: Key Stats */}
            <section className="bg-assisi-blue py-16 px-8 relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('/brand_logo.png')] bg-repeat opacity-[0.03] scale-50"></div>
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-around items-center gap-12 relative z-10">
                    <AnimatedValue value="24/7" label="Supporto Clienti" />
                    <div className="h-12 w-px bg-blue-700 hidden md:block"></div>
                    <AnimatedValue value="100%" label="Hyper-Locale" />
                    <div className="h-12 w-px bg-blue-700 hidden md:block"></div>
                    <AnimatedValue value="+35%" label="Efficienza Reception" />
                    <div className="h-12 w-px bg-blue-700 hidden md:block"></div>
                    <AnimatedValue value="0€" label="Costo di Installazione" />
                </div>
            </section>

            {/* Targeted Segments */}
            <section id="segments" className="py-32 px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="text-center mb-24 max-w-3xl mx-auto">
                        <h2 className="text-4xl md:text-5xl font-heading font-bold text-assisi-blue mb-6">Soluzioni dedicate per il territorio</h2>
                        <p className="text-lg text-slate-600 leading-relaxed">
                            Abbiamo progettato Assisi AI Concierge per integrarsi perfettamente nel tessuto economico locale, offrendo vantaggi specifici per ogni categoria.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* Segment 1: Hotels */}
                        <div className="group bg-white p-12 rounded-[40px] border border-gray-100 shadow-sm hover:shadow-2xl hover:border-blue-100 transition-all duration-500">
                            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-3xl mb-8 group-hover:scale-110 transition-transform">🏨</div>
                            <h3 className="text-3xl font-heading font-bold text-assisi-blue mb-6">Hotel e Ricettività</h3>
                            <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                                Trasforma l&apos;esperienza dei tuoi ospiti fornendo un assistente digitale che conosce ogni angolo di Assisi, disponibile anche quando la tua reception è chiusa.
                            </p>
                            <ul className="space-y-4 mb-10">
                                <li className="flex items-center gap-3 text-slate-700 font-medium">
                                    <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold">✓</div>
                                    Dashboard dedicata per insight sugli interessi degli ospiti
                                </li>
                                <li className="flex items-center gap-3 text-slate-700 font-medium">
                                    <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold">✓</div>
                                    Integrazione con i vostri servizi (colazione, spa, etc.)
                                </li>
                                <li className="flex items-center gap-3 text-slate-700 font-medium">
                                    <div className="w-5 h-5 rounded-full bg-green-100 text-green-600 flex items-center justify-center text-xs font-bold">✓</div>
                                    QRCode personalizzato per ogni stanza o hall
                                </li>
                            </ul>
                            <div className="pt-8 border-t border-slate-50 italic text-slate-400 text-sm">
                                Ideal for: Hotel, B&B, Agriturismi, Case Vacanze.
                            </div>
                        </div>

                        {/* Segment 2: Merchants */}
                        <div className="group bg-white p-12 rounded-[40px] border border-gray-100 shadow-sm hover:shadow-2xl hover:border-amber-100 transition-all duration-500">
                            <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center text-3xl mb-8 group-hover:scale-110 transition-transform">🍽️</div>
                            <h3 className="text-3xl font-heading font-bold text-assisi-blue mb-6">Commercio e Ristorazione</h3>
                            <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                                Diventa un <span className="text-basilica-gold font-bold">Partner Consigliato</span>. Appari nelle risposte dell&apos;AI quando i turisti cercano dove mangiare o cosa comprare.
                            </p>
                            <ul className="space-y-4 mb-10">
                                <li className="flex items-center gap-3 text-slate-700 font-medium">
                                    <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-xs font-bold">✓</div>
                                    Posizionamento prioritario nelle suggerimenti gastronomici
                                </li>
                                <li className="flex items-center gap-3 text-slate-700 font-medium">
                                    <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-xs font-bold">✓</div>
                                    Prenotazioni dirette tramite l&apos;assistente IA
                                </li>
                                <li className="flex items-center gap-3 text-slate-700 font-medium">
                                    <div className="w-5 h-5 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center text-xs font-bold">✓</div>
                                    Analisi del traffico pedonale generato dal bot
                                </li>
                            </ul>
                            <div className="pt-8 border-t border-slate-50 italic text-slate-400 text-sm">
                                Ideal for: Ristoranti, Botteghe, Guide Turistiche, Gift Shop.
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Dashboard Showcase: Glassmorphism Effect */}
            <section className="py-32 px-8 bg-umbrian-stone relative overflow-hidden">
                <div className="max-w-7xl mx-auto flex flex-col xl:flex-row items-center gap-20">
                    <div className="flex-1 max-w-2xl">
                        <h2 className="text-4xl md:text-5xl font-heading font-bold text-assisi-blue mb-8">Dati che guidano <br /> la tua crescita.</h2>
                        <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                            Non ti diamo solo tecnologia, ti diamo visione. Scopri in tempo reale cosa cercano i turisti ad Assise, cosa amano e come si muovono.
                        </p>
                        <div className="space-y-6">
                            <div className="flex gap-4 p-4 bg-white/50 backdrop-blur-sm rounded-2xl border border-white">
                                <div className="text-2xl mt-1">📈</div>
                                <div>
                                    <h4 className="font-bold text-slate-800">Analisi delle Intenzioni</h4>
                                    <p className="text-slate-500 text-sm italic">&quot;Il 40% dei tuoi ospiti ha chiesto consigli su escursioni nei dintorni&quot;</p>
                                </div>
                            </div>
                            <div className="flex gap-4 p-4 bg-white/50 backdrop-blur-sm rounded-2xl border border-white">
                                <div className="text-2xl mt-1">🛰️</div>
                                <div>
                                    <h4 className="font-bold text-slate-800">Monitoraggio Conversioni</h4>
                                    <p className="text-slate-500 text-sm">Traccia ogni tavolo prenotato o voucher riscattato tramite l&apos;AI.</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="flex-1 w-full max-w-4xl">
                        <div className="bg-slate-900 rounded-[40px] p-2 md:p-6 shadow-[0_80px_100px_-30px_rgba(0,0,0,0.4)] border border-slate-700/50">
                            {/* Dashboard Mockup UI */}
                            <div className="bg-slate-50 rounded-[32px] overflow-hidden p-8 flex flex-col gap-8 h-full min-h-[500px]">
                                <header className="flex justify-between items-center">
                                    <div className="flex items-center gap-4">
                                        <div className="w-12 h-12 bg-blue-100 rounded-xl"></div>
                                        <div className="space-y-1">
                                            <div className="w-24 h-3 bg-slate-300 rounded"></div>
                                            <div className="w-16 h-2 bg-slate-200 rounded"></div>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <div className="w-8 h-8 rounded-full bg-white border border-slate-200 shadow-sm"></div>
                                        <div className="w-8 h-8 rounded-full bg-white border border-slate-200 shadow-sm"></div>
                                    </div>
                                </header>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                                    {[1, 2, 3, 4].map(i => (
                                        <div key={i} className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                                            <div className="w-1/2 h-2 bg-slate-200 rounded mb-3"></div>
                                            <div className="w-full h-4 bg-slate-300 rounded"></div>
                                        </div>
                                    ))}
                                </div>
                                <div className="flex-1 bg-white rounded-3xl border border-slate-100 p-6 flex items-end gap-2 group">
                                    {[60, 40, 80, 55, 90, 70, 100, 45, 85, 30].map((h, i) => (
                                        <div key={i} className="flex-1 bg-blue-200 rounded-t-lg transition-all duration-1000 group-hover:bg-assisi-blue" style={{ height: `${h}%` }}></div>
                                    ))}
                                </div>
                                <footer className="bg-slate-900 text-white p-4 rounded-2xl flex justify-between items-center">
                                    <span className="text-xs font-bold uppercase tracking-widest text-slate-400">Insight della settimana</span>
                                    <span className="text-xs bg-basilica-gold px-2 py-1 rounded">Novità: Evento Pasqua 2025</span>
                                </footer>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* AI Vision: For Hotels */}
            <section className="py-32 px-8 bg-white overflow-hidden">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row-reverse items-center gap-16">
                    <div className="flex-1">
                        <h2 className="text-4xl md:text-5xl font-heading font-bold text-assisi-blue mb-8">Esperienze Multimodali <br /> per un Valore Unico</h2>
                        <p className="text-lg text-slate-600 mb-8 leading-relaxed">
                            Con la nostra funzione <span className="text-blue-600 font-bold">Monument Vision</span>, i tuoi ospiti possono fotografare i dettagli della tua struttura (pochete, soffitti affrescati, giardini) o monumenti vicini e ricevere spiegazioni esperte istantanee.
                        </p>
                        <ul className="space-y-4">
                            <li className="flex gap-4">
                                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center shrink-0">🎨</div>
                                <p className="text-slate-700"><span className="font-bold text-assisi-blue">Raccontare la Storia:</span> Valorizza il patrimonio storico del tuo albergo o ristorante.</p>
                            </li>
                            <li className="flex gap-4">
                                <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center shrink-0">📱</div>
                                <p className="text-slate-700"><span className="font-bold text-assisi-blue">Frictionless:</span> Nessuna app da scaricare. Funziona tutto tramite Telegram.</p>
                            </li>
                        </ul>
                    </div>
                    <div className="flex-1 relative">
                        {/* Circle Background */}
                        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[120%] aspect-square bg-slate-50 rounded-full -z-10"></div>
                        <div className="relative max-w-sm mx-auto p-4 bg-white rounded-[60px] shadow-2xl skew-y-3 transform transition-hover hover:skew-y-0 duration-700 border border-gray-100">
                            <div className="aspect-[9/16] bg-slate-900 rounded-[50px] overflow-hidden relative">
                                <Image src="/brand_logo.png" alt="Monument Vision Preview" fill className="object-cover opacity-80" />
                                <div className="absolute inset-0 bg-gradient-to-t from-slate-900 to-transparent"></div>
                                <div className="absolute bottom-8 left-8 right-8">
                                    <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-full border border-white/50 flex items-center justify-center mb-4">
                                        <span className="text-white text-xl animate-pulse">👁️</span>
                                    </div>
                                    <p className="text-white font-bold mb-2">Monument Vision IA</p>
                                    <p className="text-white/70 text-xs">Identificazione Basilica di San Francesco...</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQ / Trust */}
            <section className="py-32 px-8 bg-slate-50">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-3xl font-heading font-bold text-assisi-blue mb-16 underline decoration-basilica-gold/30 decoration-4 underline-offset-8">Domande frequenti (FAQ)</h2>
                    <div className="space-y-6 text-left">
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                            <h4 className="font-bold text-assisi-blue mb-2">Quanto tempo richiede l&apos;installazione?</h4>
                            <p className="text-slate-600">Meno di 5 minuti. Una volta attivato il tuo account partner, riceverai il tuo kit di QRCode pronto per l&apos;esposizione.</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                            <h4 className="font-bold text-assisi-blue mb-2">Funziona in più lingue?</h4>
                            <p className="text-slate-600">Certamente. Il concierge comunica fluentemente in Italiano, Inglese, Francese, Tedesco e Spagnolo, rilevando automaticamente la lingua dello smartphone.</p>
                        </div>
                        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
                            <h4 className="font-bold text-assisi-blue mb-2">Posso aggiornare i miei dati (menu, orari)?</h4>
                            <p className="text-slate-600">Sì, tramite la dashboard partner puoi caricare nuovi documenti, orari stagionali o menu che l&apos;AI apprenderà istantaneamente.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* Final CTA: Success Gradient */}
            <section className="py-32 px-8 relative overflow-hidden bg-white">
                <div className="max-w-5xl mx-auto rounded-[60px] bg-gradient-to-br from-assisi-blue via-blue-900 to-slate-900 p-12 md:p-24 text-center text-white relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-full opacity-10 bg-[url('https://www.transparenttextures.com/patterns/natural-paper.png')]"></div>
                    <div className="relative z-10">
                        <h2 className="text-4xl md:text-6xl font-heading font-bold mb-8 leading-tight">Migliora l&apos;Ospitalità <br /> ad Assisi con noi.</h2>
                        <p className="text-xl text-blue-100 mb-12 max-w-2xl mx-auto leading-relaxed">
                            Unisciti alla rete di hotel e partner locali che stanno digitalizzando con cura l&apos;accoglienza turistica più bella del mondo.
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
                        <p className="mt-12 text-blue-400 text-sm font-medium tracking-wide">
                            Nessun contratto vicolante • Supporto tecnico incluso • Disponibile in 5 lingue
                        </p>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-white py-12 px-8 border-t border-slate-100">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8">
                    <div className="flex items-center gap-4">
                        <div className="w-8 h-8 relative rounded-full overflow-hidden grayscale">
                            <Image src="/brand_logo.png" alt="Assisi AI Logo" fill className="object-cover" />
                        </div>
                        <p className="text-slate-400 text-sm">© 2025 Assisi AI Concierge - Tutti i diritti riservati.</p>
                    </div>
                    <div className="flex gap-8 text-slate-400 text-sm font-medium">
                        <Link href="#" className="hover:text-assisi-blue transition-colors">Privacy Policy</Link>
                        <Link href="#" className="hover:text-assisi-blue transition-colors">Termini del Servizio</Link>
                        <Link href="#" className="hover:text-assisi-blue transition-colors">Cookie Policy</Link>
                    </div>
                </div>
            </footer>
        </div>
    );
}
