import Link from 'next/link';

export default function PrivacyPage() {
    return (
        <div className="min-h-screen bg-[#FDFBF7] font-sans py-20 px-6">
            <div className="max-w-3xl mx-auto bg-white p-10 md:p-16 rounded-[2.5rem] shadow-xl border border-gray-100">
                <h1 className="text-4xl font-heading font-black text-assisi-blue mb-8">Privacy Policy</h1>

                <section className="space-y-6 text-gray-600 leading-relaxed text-sm">
                    <p className="font-bold">Ultimo aggiornamento: 3 Gennaio 2026</p>

                    <h2 className="text-xl font-bold text-assisi-blue pt-4">1. Introduzione</h2>
                    <p>
                        Assisi AI Concierge ("noi", "nostro", o "l'App") si impegna a proteggere la tua privacy. Questa informativa spiega come raccogliamo, utilizziamo e proteggiamo i tuoi dati personali.
                    </p>

                    <h2 className="text-xl font-bold text-assisi-blue pt-4">2. Dati Raccolti</h2>
                    <ul className="list-disc ml-6 space-y-2">
                        <li><strong>Dati di Autenticazione:</strong> Email e password (tramite Supabase Auth).</li>
                        <li><strong>Dati dell'Attività (Partner):</strong> Nome dell'attività, indirizzo, telefono, siti web.</li>
                        <li><strong>Dati di Utilizzo:</strong> Cronologia chat (per personalizzare l'esperienza), preferenze e luoghi salvati.</li>
                    </ul>

                    <h2 className="text-xl font-bold text-assisi-blue pt-4">3. Utilizzo dei Dati</h2>
                    <p>
                        I dati vengono utilizzati esclusivamente per fornire il servizio di assistenza turistica, gestire i profili partner e migliorare le risposte dell'intelligenza artificiale. Non vendiamo i tuoi dati a terzi.
                    </p>

                    <h2 className="text-xl font-bold text-assisi-blue pt-4">4. Sicurezza</h2>
                    <p>
                        Utilizziamo tecnologie standard di settore (Supabase, cifratura SSL) per proteggere i tuoi dati. Le password non sono visibili agli amministratori.
                    </p>

                    <h2 className="text-xl font-bold text-assisi-blue pt-4">5. I Tuoi Diritti</h2>
                    <p>
                        Puoi richiedere la cancellazione dei tuoi dati o l'esportazione degli stessi inviando un'email a <span className="font-bold">sorohenluy@gmail.com</span>.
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
