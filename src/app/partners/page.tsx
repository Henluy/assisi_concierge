"use client";

import Image from 'next/image';
import Link from 'next/link';

export default function PartnersPage() {
    return (
        <div className="min-h-screen bg-white">
            {/* Hero Section */}
            <section className="relative h-[80vh] flex items-center justify-center bg-assisi-blue text-white overflow-hidden">
                <div className="absolute inset-0 opacity-20">
                    <Image
                        src="/brand_logo.png"
                        alt="Background"
                        fill
                        className="object-cover scale-150 blur-3xl"
                    />
                </div>
                <div className="relative z-10 max-w-4xl px-8 text-center">
                    <h1 className="text-5xl md:text-7xl font-heading font-bold mb-6 animate-fade-in">
                        Devenez un Partenaire <span className="text-basilica-gold">Premium</span>
                    </h1>
                    <p className="text-xl md:text-2xl text-blue-100 mb-10 leading-relaxed">
                        Offrez à vos clients l&apos;Oracle d&apos;Assise. Une IA hyper-locale pour transformer leur séjour en expérience inoubliable.
                    </p>
                    <div className="flex flex-col sm:flex-row justify-center gap-4">
                        <Link
                            href="mailto:partners@assisi-concierge.it"
                            className="bg-basilica-gold hover:bg-yellow-600 text-assisi-blue px-10 py-4 rounded-full font-bold text-lg transition-all transform hover:scale-105 shadow-xl"
                        >
                            Devenir Partenaire
                        </Link>
                        <Link
                            href="#features"
                            className="bg-white/10 hover:bg-white/20 backdrop-blur-md text-white border border-white/30 px-10 py-4 rounded-full font-bold text-lg transition-all"
                        >
                            En savoir plus
                        </Link>
                    </div>
                </div>
            </section>

            {/* Value Props */}
            <section id="features" className="py-24 px-8 bg-umbrian-stone">
                <div className="max-w-6xl mx-auto">
                    <h2 className="text-3xl font-heading font-bold text-assisi-blue text-center mb-16">Pourquoi Assisi AI Concierge ?</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                            <div className="text-4xl mb-4">🏨</div>
                            <h3 className="text-xl font-bold mb-2">Pour les Hôtels</h3>
                            <p className="text-gray-600">Un service de concierge 24/7 pour vos clients. Réduisez la charge de travail de votre réception tout en augmentant la satisfaction.</p>
                        </div>
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                            <div className="text-4xl mb-4">🍽️</div>
                            <h3 className="text-xl font-bold mb-2">Pour les Commerçants</h3>
                            <p className="text-gray-600">Devenez une recommandation prioritaires. Attirez des clients qualifiés au moment exact où ils cherchent où manger ou quoi acheter.</p>
                        </div>
                        <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-shadow">
                            <div className="text-4xl mb-4">📊</div>
                            <h3 className="text-xl font-bold mb-2">Insights Exclusifs</h3>
                            <p className="text-gray-600">Comprenez ce que vos clients recherchent vraiment grâce à nos analyses anonymisées des intentions de voyage.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* B2B Visual Section */}
            <section className="py-24 px-8 bg-white">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center gap-16">
                    <div className="flex-1">
                        <h2 className="text-4xl font-heading font-bold text-assisi-blue mb-6">Un Tableau de Bord Puissant</h2>
                        <p className="text-lg text-gray-700 mb-8">
                            Suivez l&apos;impact de l&apos;IA sur votre établissement. Visualisez les intentions des touristes en temps réel et optimisez vos services.
                        </p>
                        <ul className="space-y-4">
                            <li className="flex items-start gap-3">
                                <span className="text-green-500 font-bold">✓</span>
                                <span>Statistiques de fréquentation prédictives</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-green-500 font-bold">✓</span>
                                <span>Placement sponsorisé dans les réponses IA</span>
                            </li>
                            <li className="flex items-start gap-3">
                                <span className="text-green-500 font-bold">✓</span>
                                <span>Accès API pour vos propres applications</span>
                            </li>
                        </ul>
                    </div>
                    <div className="flex-1 bg-assisi-blue rounded-3xl p-4 shadow-2xl relative overflow-hidden aspect-video">
                        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-black/40"></div>
                        <div className="relative z-10 h-full flex items-center justify-center">
                            <div className="text-white text-center">
                                <p className="text-sm uppercase tracking-widest mb-2 text-blue-200">Aperçu Dashboard</p>
                                <p className="text-lg font-bold">Statistiques Partenaires</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer / CTA */}
            <section className="py-24 px-8 bg-assisi-blue text-white text-center">
                <h2 className="text-4xl font-heading font-bold mb-8">Prêt à moderniser l&apos;accueil à Assise ?</h2>
                <Link
                    href="mailto:partners@assisi-concierge.it"
                    className="inline-block bg-basilica-gold hover:bg-yellow-600 text-assisi-blue px-12 py-5 rounded-full font-bold text-xl transition-all shadow-xl"
                >
                    Contactez-nous aujourd&apos;hui
                </Link>
                <p className="mt-8 text-blue-300 text-sm">
                    © 2024 Assisi AI Concierge - Solutions B2B
                </p>
            </section>
        </div>
    );
}
