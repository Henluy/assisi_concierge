"use client";

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { createClient } from '@/lib/supabase';
import { translations, FLAGS, type Language, detectBrowserLanguage, SUPPORTED_LANGUAGES } from '@/lib/i18n';
import Image from 'next/image';
import { Loader2, CheckCircle2, AlertCircle, ArrowRight } from 'lucide-react';

function CallbackContent() {
    const [lang, setLang] = useState<Language>('it');
    const [status, setStatus] = useState<'loading' | 'confirming' | 'success' | 'error'>('confirming');
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const router = useRouter();
    const searchParams = useSearchParams();
    const supabase = createClient();

    const t = translations.auth;
    const tc = translations.common;
    const tk = translations.callback;

    useEffect(() => {
        setLang(detectBrowserLanguage());

        // Handle hash-based errors from Supabase (e.g. #error=access_denied)
        if (typeof window !== 'undefined' && window.location.hash) {
            const hashParams = new URLSearchParams(window.location.hash.substring(1));
            const error = hashParams.get('error_description') || hashParams.get('error');
            if (error) {
                setStatus('error');
                setErrorMsg(decodeURIComponent(error.replace(/\+/g, ' ')));
            }
        }
    }, []);

    const handleConfirm = async () => {
        setStatus('loading');
        const code = searchParams.get('code');

        if (!code) {
            setStatus('error');
            setErrorMsg(tk.missingCode[lang]);
            return;
        }

        try {
            const { data: { session }, error } = await supabase.auth.exchangeCodeForSession(code);
            if (error) throw error;

            setStatus('success');

            // Logic for resilient redirection based on role/metadata
            const role = session?.user?.user_metadata?.role;
            const email = session?.user?.email;
            const SUPER_ADMIN_EMAILS = ['admin@assisi-concierge.com', 'sorohenluy@gmail.com'];

            let targetPath = '/dashboard'; // Default
            if (email && (SUPER_ADMIN_EMAILS.includes(email) || email.endsWith('@google.com'))) {
                targetPath = '/admin';
            } else if (role === 'partner') {
                targetPath = '/dashboard';
            } else {
                targetPath = '/my-travels'; // Travelers
            }

            setTimeout(() => {
                router.push(targetPath);
            }, 1500);
        } catch (err: any) {
            setStatus('error');
            setErrorMsg(err.message);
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
                    >
                        {FLAGS[l]}
                    </button>
                ))}
            </div>

            <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl max-w-md w-full border border-gray-100 relative z-10 text-center">
                <div className="mb-8">
                    <div className="inline-block mx-auto w-20 h-20 relative mb-6 rounded-2xl overflow-hidden shadow-lg border-2 border-white">
                        <Image src="/brand_logo.png" alt="Assisi Logo" fill className="object-cover" />
                    </div>
                    <h1 className="text-2xl font-heading font-black text-assisi-blue tracking-tighter mb-2">
                        Assisi AI Concierge
                    </h1>
                </div>

                {status === 'confirming' && (
                    <div className="space-y-6">
                        <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100">
                            <p className="text-assisi-blue font-bold text-sm">
                                {tk.aboutToSignIn[lang]}
                            </p>
                            <p className="text-gray-500 text-xs mt-2">
                                {tk.clickToFinalize[lang]}
                            </p>
                        </div>
                        <button
                            onClick={handleConfirm}
                            className="w-full bg-basilica-gold hover:bg-amber-600 text-white font-black uppercase tracking-widest text-[11px] py-4 px-4 rounded-2xl transition-all shadow-xl shadow-amber-600/20 flex items-center justify-center gap-2 group"
                        >
                            {tk.finalizeBtn[lang]}
                            <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                        </button>
                    </div>
                )}

                {status === 'loading' && (
                    <div className="py-10 flex flex-col items-center">
                        <Loader2 className="animate-spin text-basilica-gold mb-4" size={48} />
                        <p className="font-bold text-gray-500">{t.processing[lang]}</p>
                    </div>
                )}

                {status === 'success' && (
                    <div className="py-10 text-center animate-in zoom-in-95 duration-300">
                        <div className="w-20 h-20 bg-green-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <CheckCircle2 className="text-green-500" size={48} />
                        </div>
                        <h2 className="text-xl font-black text-assisi-blue mb-2">{tk.welcomeBack[lang]}</h2>
                        <p className="text-sm text-gray-500">{tk.redirecting[lang]}</p>
                    </div>
                )}

                {status === 'error' && (
                    <div className="py-6 text-center animate-in zoom-in-95 duration-300">
                        <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
                            <AlertCircle className="text-red-500" size={32} />
                        </div>
                        <h2 className="text-lg font-black text-red-600 mb-2">{lang === 'it' ? 'Errore di Accesso' : 'Access Error'}</h2>
                        <div className="bg-red-50 p-4 rounded-xl border border-red-100 mb-6">
                            <p className="text-xs text-red-600 font-medium leading-relaxed">
                                {errorMsg || tc.error[lang]}
                            </p>
                        </div>
                        <button
                            onClick={() => router.push('/dashboard/login')}
                            className="text-assisi-blue font-bold text-sm hover:underline"
                        >
                            {tk.backToLogin[lang]}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default function CallbackPage() {
    return (
        <Suspense fallback={null}>
            <CallbackContent />
        </Suspense>
    );
}
