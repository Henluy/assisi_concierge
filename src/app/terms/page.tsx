import Link from 'next/link';

export default function TermsPage() {
    return (
        <div className="min-h-screen bg-[#FDFBF7] font-sans py-20 px-6">
            <div className="max-w-3xl mx-auto bg-white p-10 md:p-16 rounded-[2.5rem] shadow-xl border border-gray-100">
                <h1 className="text-4xl font-heading font-black text-assisi-blue mb-8">Termini e Condizioni</h1>

                <section className="space-y-6 text-gray-600 leading-relaxed text-sm">
                    <p className="font-bold">Ultimo aggiornamento: 3 Gennaio 2026</p>

                    <h2 className="text-xl font-bold text-assisi-blue pt-4">1. Accettazione dei Termini</h2>
                    <p>
                        Utilizzando Assisi AI Concierge, accetti di essere vincolato dai presenti termini. Se non accetti questi termini, ti preghiamo di non utilizzare il servizio.
                    </p>

                    <h2 className="text-xl font-bold text-assisi-blue pt-4">2. Il Servizio</h2>
                    <p>
                        Forniamo un assistente virtuale basato su intelligenza artificiale. Sebbene ci sforziamo per l'accuratezza, non possiamo garantire che ogni informazione fornita dall'AI sia corretta o aggiornata in tempo reale (ad esempio orari di apertura straordinari).
                    </p>

                    <h2 className="text-xl font-bold text-assisi-blue pt-4">3. Account Partner</h2>
                    <p>
                        I partner sono responsabili della veridicità delle informazioni fornite per addestrare l'AI. Ci riserviamo il diritto di sospendere account che violano le norme di buon senso o forniscono informazioni fraudolente.
                    </p>

                    <h2 className="text-xl font-bold text-assisi-blue pt-4">4. Pagamenti e Commissioni</h2>
                    <p>
                        Le transazioni per esperienze premium sono gestite tramite Stripe. Non memorizziamo i dati della tua carta di credito sui nostri server.
                    </p>

                    <h2 className="text-xl font-bold text-assisi-blue pt-4">5. Limitazione di Responsabilità</h2>
                    <p>
                        Assisi AI Concierge non è responsabile per danni derivanti dall'uso del servizio o da decisioni prese sulla base delle raccomandazioni dell'AI.
                    </p>
                </section>

                <div className="mt-12 pt-8 border-t border-gray-100">
                    <Link href="/" className="text-basilica-gold font-bold hover:underline">
                        ← Torna alla Home
                    </Link>
                </div>
            </div>
        </div>
    );
}
