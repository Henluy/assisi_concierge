"use client";

import Link from 'next/link';
import Image from 'next/image';
import { useState } from 'react';

export default function RegisterPage() {
    const [formData, setFormData] = useState({
        businessName: '',
        email: '',
        password: '',
        phone: '',
        businessType: 'hotel',
        address: '',
        website: '',
        message: ''
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const response = await fetch('/api/partners/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                setIsSubmitted(true);
            } else {
                alert('Errore durante l\'invio. Riprova più tardi o contattaci via email.');
            }
        } catch (error) {
            console.error('Error submitting form:', error);
            alert('Errore di connessione. Riprova più tardi.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    if (isSubmitted) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-blue-50 to-amber-50 flex items-center justify-center p-8">
                <div className="bg-white rounded-3xl shadow-2xl p-12 max-w-lg text-center">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                        <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-heading font-bold text-assisi-blue mb-4">
                        Richiesta Inviata! 🎉
                    </h1>
                    <p className="text-gray-600 mb-8">
                        Grazie per il tuo interesse nel Programma Partner di Assisi AI Concierge.
                        Il nostro team ti contatterà entro 24-48 ore lavorative.
                    </p>
                    <Link
                        href="/"
                        className="inline-block bg-assisi-blue text-white px-8 py-3 rounded-xl font-semibold hover:bg-blue-800 transition-colors"
                    >
                        Torna alla Home
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-amber-50">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-gray-100 px-8 py-4">
                <div className="max-w-6xl mx-auto flex justify-between items-center">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="w-10 h-10 relative rounded-full overflow-hidden border border-basilica-gold">
                            <Image src="/brand_logo.png" alt="Assisi AI Logo" fill className="object-cover" />
                        </div>
                        <span className="font-heading font-bold text-assisi-blue text-lg hidden sm:block">Assisi AI Concierge</span>
                    </Link>
                    <Link href="/partners" className="text-sm text-gray-600 hover:text-assisi-blue transition-colors">
                        ← Torna al Programma Partner
                    </Link>
                </div>
            </header>

            {/* Form Section */}
            <main className="max-w-4xl mx-auto px-8 py-16">
                <div className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-heading font-bold text-assisi-blue mb-4">
                        Diventa Partner
                    </h1>
                    <p className="text-xl text-gray-600 max-w-2xl mx-auto">
                        Compila il modulo per richiedere l&apos;accesso al Programma Partner 2025.
                        Il nostro team ti contatterà per una demo personalizzata.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-xl p-8 md:p-12">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Business Name */}
                        <div className="md:col-span-2">
                            <label htmlFor="businessName" className="block text-sm font-semibold text-gray-700 mb-2">
                                Nome Attività *
                            </label>
                            <input
                                type="text"
                                id="businessName"
                                name="businessName"
                                required
                                value={formData.businessName}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-assisi-blue focus:border-transparent transition-all"
                                placeholder="Es. Hotel San Francesco"
                            />
                        </div>

                        {/* Email */}
                        <div>
                            <label htmlFor="email" className="block text-sm font-semibold text-gray-700 mb-2">
                                Email *
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                required
                                value={formData.email}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-assisi-blue focus:border-transparent transition-all"
                                placeholder="info@tuohotel.it"
                            />
                        </div>

                        {/* Password */}
                        <div>
                            <label htmlFor="password" className="block text-sm font-semibold text-gray-700 mb-2">
                                Password *
                            </label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                required
                                value={formData.password}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-assisi-blue focus:border-transparent transition-all"
                                placeholder="Scegli una password sicura"
                            />
                        </div>

                        {/* Phone */}
                        <div>
                            <label htmlFor="phone" className="block text-sm font-semibold text-gray-700 mb-2">
                                Telefono
                            </label>
                            <input
                                type="tel"
                                id="phone"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-assisi-blue focus:border-transparent transition-all"
                                placeholder="+39 075 123 4567"
                            />
                        </div>

                        {/* Business Type */}
                        <div>
                            <label htmlFor="businessType" className="block text-sm font-semibold text-gray-700 mb-2">
                                Tipo di Attività *
                            </label>
                            <select
                                id="businessType"
                                name="businessType"
                                required
                                value={formData.businessType}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-assisi-blue focus:border-transparent transition-all bg-white"
                            >
                                <option value="hotel">🏨 Hotel / B&B / Agriturismo</option>
                                <option value="restaurant">🍝 Ristorante / Trattoria</option>
                                <option value="shop">🛍️ Negozio / Bottega Artigiana</option>
                                <option value="tour">🎭 Tour Operator / Guida</option>
                                <option value="other">📦 Altro</option>
                            </select>
                        </div>

                        {/* Address */}
                        <div>
                            <label htmlFor="address" className="block text-sm font-semibold text-gray-700 mb-2">
                                Indirizzo
                            </label>
                            <input
                                type="text"
                                id="address"
                                name="address"
                                value={formData.address}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-assisi-blue focus:border-transparent transition-all"
                                placeholder="Via San Francesco 10, Assisi"
                            />
                        </div>

                        {/* Website */}
                        <div className="md:col-span-2">
                            <label htmlFor="website" className="block text-sm font-semibold text-gray-700 mb-2">
                                Sito Web
                            </label>
                            <input
                                type="url"
                                id="website"
                                name="website"
                                value={formData.website}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-assisi-blue focus:border-transparent transition-all"
                                placeholder="https://www.tuosito.it"
                            />
                        </div>

                        {/* Message */}
                        <div className="md:col-span-2">
                            <label htmlFor="message" className="block text-sm font-semibold text-gray-700 mb-2">
                                Messaggio (opzionale)
                            </label>
                            <textarea
                                id="message"
                                name="message"
                                rows={4}
                                value={formData.message}
                                onChange={handleChange}
                                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-assisi-blue focus:border-transparent transition-all resize-none"
                                placeholder="Raccontaci della tua attività e come vorresti utilizzare l'AI Concierge..."
                            />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <div className="mt-8">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full bg-basilica-gold text-white py-4 px-8 rounded-xl font-bold text-lg hover:bg-amber-600 transition-all shadow-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                        >
                            {isSubmitting ? (
                                <>
                                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Invio in corso...
                                </>
                            ) : (
                                'Invia Richiesta di Partnership'
                            )}
                        </button>
                    </div>

                    {/* Privacy Note */}
                    <p className="text-xs text-gray-400 text-center mt-6">
                        Inviando questo modulo, accetti che i tuoi dati vengano utilizzati per contattarti
                        riguardo al Programma Partner. Non condivideremo i tuoi dati con terze parti.
                    </p>
                </form>

                {/* Benefits Reminder */}
                <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white/50 rounded-2xl p-6 text-center">
                        <div className="text-3xl mb-3">📈</div>
                        <h3 className="font-semibold text-gray-800 mb-2">+35% Visibilità</h3>
                        <p className="text-sm text-gray-600">I partner vedono un aumento medio delle prenotazioni dirette.</p>
                    </div>
                    <div className="bg-white/50 rounded-2xl p-6 text-center">
                        <div className="text-3xl mb-3">🤖</div>
                        <h3 className="font-semibold text-gray-800 mb-2">AI 24/7</h3>
                        <p className="text-sm text-gray-600">Il concierge risponde ai tuoi ospiti anche di notte.</p>
                    </div>
                    <div className="bg-white/50 rounded-2xl p-6 text-center">
                        <div className="text-3xl mb-3">📊</div>
                        <h3 className="font-semibold text-gray-800 mb-2">Dashboard Dedicata</h3>
                        <p className="text-sm text-gray-600">Monitora le interazioni e le commissioni in tempo reale.</p>
                    </div>
                </div>
            </main>
        </div>
    );
}
