"use client";

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { translations, FLAGS, type Language, detectBrowserLanguage, SUPPORTED_LANGUAGES } from '@/lib/i18n';

export default function AuthPage() {
    const [lang, setLang] = useState<Language>('it');
    const [view, setView] = useState<'login' | 'register'>('login');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [authMode, setAuthMode] = useState<'magic_link' | 'password'>('magic_link');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);
    const router = useRouter();
    const supabase = createClient();

    const t = translations.auth;
    const tc = translations.common;

    useEffect(() => {
        setLang(detectBrowserLanguage());
    }, []);

    const handleAuth = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setMessage(null);

        try {
            if (view === 'register') {
                const { error } = await supabase.auth.signUp({
                    email,
                    password,
                    options: {
                        emailRedirectTo: `${window.location.origin}/auth/callback`,
                        data: {
                            role: 'traveler'
                        }
                    }
                });
                if (error) throw error;
                setMessage({ type: 'success', text: t.confirmEmail[lang] });
            }
            else {
                if (authMode === 'magic_link') {
                    const { error } = await supabase.auth.signInWithOtp({
                        email,
                        options: {
                            emailRedirectTo: `${window.location.origin}/auth/callback`,
                        },
                    });
                    if (error) throw error;
                    setMessage({ type: 'success', text: t.magicLinkSent[lang] });
                } else {
                    const { error } = await supabase.auth.signInWithPassword({
                        email,
                        password,
                    });
                    if (error) throw error;
                    router.push('/my-travels');
                }
            }
        } catch (error: any) {
            setMessage({ type: 'error', text: `${tc.error[lang]}: ${error.message}` });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-[#FDFBF7] p-4 font-sans relative overflow-hidden">
            {/* Language Selector */}
            <div className="absolute top-4 right-4 flex gap-2 z-50">
                {SUPPORTED_LANGUAGES.map((l) => (
                    <button
                        key={l}
                        onClick={() => setLang(l)}
                        className={`text-xl hover:scale-110 transition-transform ${lang === l ? 'scale-125 drop-shadow-md' : 'opacity-60 grayscale hover:grayscale-0'}`}
                        title={l.toUpperCase()}
                    >
                        {FLAGS[l]}
                    </button>
                ))}
            </div>

            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-64 bg-gradient-to-b from-basilica-gold/10 to-transparent pointer-events-none"></div>

            <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl max-w-md w-full border border-gray-100 animate-in fade-in slide-in-from-bottom-4 duration-700 relative z-10">

                {/* Header */}
                <div className="text-center mb-10">
                    <Link href="/" className="inline-block mx-auto w-20 h-20 relative mb-6 rounded-2xl overflow-hidden shadow-lg border-2 border-white hover:scale-105 transition-transform">
                        <Image
                            src="/brand_logo.png"
                            alt="Assisi Logo"
                            fill
                            className="object-cover"
                        />
                    </Link>
                    <h1 className="text-3xl font-heading font-black text-assisi-blue tracking-tighter">
                        {view === 'login' ? t.welcomeBack[lang] : t.welcome[lang]}
                    </h1>
                    <p className="text-gray-400 mt-2 text-sm font-medium">
                        {view === 'login' ? t.loginSubtitle[lang] : t.registerSubtitle[lang]}
                    </p>
                </div>

                {/* View Toggle (Login/Register) */}
                <div className="flex bg-gray-50 p-1.5 rounded-2xl mb-8 border border-gray-100">
                    <button
                        onClick={() => { setView('login'); setMessage(null); }}
                        className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${view === 'login' ? 'bg-white text-assisi-blue shadow-sm border border-gray-100' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        {t.login[lang]}
                    </button>
                    <button
                        onClick={() => { setView('register'); setAuthMode('password'); setMessage(null); }}
                        className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${view === 'register' ? 'bg-white text-assisi-blue shadow-sm border border-gray-100' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        {t.register[lang]}
                    </button>
                </div>

                {/* Auth Mode Toggle (Only for Login) */}
                {view === 'login' && (
                    <div className="flex justify-center gap-6 mb-8">
                        <label className={`cursor-pointer text-xs font-bold transition-colors ${authMode === 'magic_link' ? 'text-basilica-gold underline decoration-2 underline-offset-4' : 'text-gray-400 hover:text-gray-600'}`}>
                            <input type="radio" className="hidden" checked={authMode === 'magic_link'} onChange={() => setAuthMode('magic_link')} />
                            {t.magicLink[lang]}
                        </label>
                        <label className={`cursor-pointer text-xs font-bold transition-colors ${authMode === 'password' ? 'text-basilica-gold underline decoration-2 underline-offset-4' : 'text-gray-400 hover:text-gray-600'}`}>
                            <input type="radio" className="hidden" checked={authMode === 'password'} onChange={() => setAuthMode('password')} />
                            {t.password[lang]}
                        </label>
                    </div>
                )}

                <form onSubmit={handleAuth} className="space-y-5">
                    <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 ml-1">
                            {t.email[lang]}
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="mario@rossi.it"
                            required
                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-basilica-gold focus:bg-white focus:border-transparent outline-none transition-all placeholder-gray-300 text-sm font-medium shadow-inner"
                        />
                    </div>

                    {(authMode === 'password' || view === 'register') && (
                        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 ml-1">
                                {t.password[lang]}
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                minLength={6}
                                className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-basilica-gold focus:bg-white focus:border-transparent outline-none transition-all placeholder-gray-300 text-sm font-medium shadow-inner"
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading || !email || ((authMode === 'password' || view === 'register') && !password)}
                        className="w-full bg-assisi-blue hover:bg-blue-900 text-white font-black uppercase tracking-widest text-[11px] py-4 px-4 rounded-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-blue-900/10 hover:shadow-blue-900/20 active:scale-95"
                    >
                        {loading ? t.processing[lang] : view === 'register' ? t.createAccount[lang] : authMode === 'magic_link' ? t.sendMagicLink[lang] : t.login[lang]}
                    </button>
                </form>

                {message && (
                    <div className={`mt-6 p-4 rounded-2xl text-center text-xs font-bold animate-in zoom-in-95 duration-300 ${message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'}`}>
                        {message.text}
                    </div>
                )}

                <div className="mt-8 text-center">
                    <Link href="/" className="text-gray-400 text-xs font-bold hover:text-assisi-blue transition-colors">
                        {tc.backHome[lang]}
                    </Link>
                </div>
            </div>
        </div>
    );
}
