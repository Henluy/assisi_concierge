"use client";

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { translations, FLAGS, type Language, detectBrowserLanguage, SUPPORTED_LANGUAGES } from '@/lib/i18n';

export default function LoginPage() {
    const [lang, setLang] = useState<Language>('it');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [authMode, setAuthMode] = useState<'magic_link' | 'password'>('magic_link');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<{ type: 'error' | 'success', text: string } | null>(null);
    const [mounted, setMounted] = useState(false);

    const router = useRouter();
    const supabase = createClient();

    const t = translations.login;
    const ta = translations.auth;
    const tc = translations.common;

    useEffect(() => {
        setLang(detectBrowserLanguage());
        setMounted(true);

        // Check for pending status from Middleware redirect
        const params = new URLSearchParams(window.location.search);
        if (params.get('status') === 'pending') {
            setMessage({ type: 'error', text: ta.pendingApproval[detectBrowserLanguage()] });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        console.log('[Login] Attempting login...', { email, authMode });
        setLoading(true);
        setMessage(null);

        if (authMode === 'magic_link') {
            const { error } = await supabase.auth.signInWithOtp({
                email,
                options: {
                    emailRedirectTo: `${window.location.origin}/auth/callback`,
                },
            });

            if (error) {
                console.error('[Login] Magic Link Error:', error);
                setMessage({ type: 'error', text: `${tc.error[lang]}: ${error.message}` });
                setLoading(false);
            } else {
                setMessage({ type: 'success', text: ta.magicLinkSent[lang] });
                setLoading(false);
            }
        } else {
            console.log('[Login] Using password authentication...');
            const { data, error } = await supabase.auth.signInWithPassword({
                email,
                password,
            });

            if (error) {
                console.error('[Login] Password Error:', error);
                setMessage({ type: 'error', text: `Error: ${error.message}` });
                setLoading(false);
            } else {
                console.log('[Login] Success! Session:', data.session?.user?.email);
                const { data: { session } } = await supabase.auth.getSession();

                if (session?.user?.user_metadata?.status === 'pending') {
                    setMessage({ type: 'error', text: ta.pendingApproval[lang] });
                    await supabase.auth.signOut();
                    setLoading(false);
                } else {
                    setMessage({ type: 'success', text: 'Login successful! Redirecting...' });
                    console.log('[Login] Redirecting to /dashboard...');

                    // Important: Refresh router to ensure middleware sees the new cookie
                    router.refresh();

                    // Small delay to ensure cookie is set
                    setTimeout(() => {
                        router.push('/dashboard');
                    }, 500);
                }
            }
        }
    };

    // Prevent hydration mismatch by showing a safe placeholder or empty state before mount
    // Or render with default 'it' but suppress warning if needed, but better to wait for mount
    if (!mounted) {
        return <div className="min-h-screen bg-umbrian-stone" />;
    }

    const handleGoogleLogin = async () => {
        setLoading(true);
        console.log('[Login] Attempting Google Auth...');

        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/auth/callback`,
                queryParams: {
                    access_type: 'offline',
                    prompt: 'consent',
                },
            },
        });

        if (error) {
            console.error('[Login] Google Auth Error:', error);
            setMessage({ type: 'error', text: `${tc.error[lang]}: ${error.message}` });
            setLoading(false);
        }
        // Redirect will happen automatically if no error
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-umbrian-stone p-4 font-sans relative">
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

            <div className="bg-white p-10 rounded-[2.5rem] shadow-2xl max-w-md w-full border border-gray-100 animate-in fade-in slide-in-from-bottom-4 duration-700">
                <div className="text-center mb-10">
                    <div className="mx-auto w-20 h-20 relative mb-6 rounded-2xl overflow-hidden shadow-lg border-2 border-basilica-gold/10">
                        <Image
                            src="/brand_logo.png"
                            alt="Assisi Logo"
                            fill
                            className="object-cover"
                        />
                    </div>
                    <h1 className="text-3xl font-heading font-black text-assisi-blue tracking-tighter">{t.title[lang]}</h1>
                    <p className="text-gray-400 mt-2 text-sm font-medium">{t.chooseMethod[lang]}</p>
                </div>

                {/* Mode Toggle */}
                <div className="flex bg-gray-50 p-1.5 rounded-2xl mb-8 border border-gray-100">
                    <button
                        onClick={() => setAuthMode('magic_link')}
                        className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${authMode === 'magic_link' ? 'bg-white text-assisi-blue shadow-sm border border-gray-100' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        {ta.magicLink[lang]}
                    </button>
                    <button
                        onClick={() => setAuthMode('password')}
                        className={`flex-1 py-3 text-xs font-black uppercase tracking-widest rounded-xl transition-all ${authMode === 'password' ? 'bg-white text-assisi-blue shadow-sm border border-gray-100' : 'text-gray-400 hover:text-gray-600'}`}
                    >
                        {ta.password[lang]}
                    </button>
                </div>

                <form onSubmit={handleLogin} className="space-y-5">
                    <div>
                        <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 ml-1">
                            {ta.email[lang]}
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="esempio@assisi.it"
                            required
                            className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-basilica-gold focus:bg-white focus:border-transparent outline-none transition-all placeholder-gray-300 text-sm font-medium shadow-inner"
                        />
                    </div>

                    {authMode === 'password' && (
                        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
                            <label className="block text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-2 ml-1">
                                {ta.password[lang]}
                            </label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="••••••••"
                                required
                                className="w-full px-5 py-4 bg-gray-50 border border-gray-100 rounded-2xl focus:ring-2 focus:ring-basilica-gold focus:bg-white focus:border-transparent outline-none transition-all placeholder-gray-300 text-sm font-medium shadow-inner"
                            />
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading || !email || (authMode === 'password' && !password)}
                        className="w-full bg-assisi-blue hover:bg-blue-900 text-white font-black uppercase tracking-widest text-[11px] py-4 px-4 rounded-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-xl shadow-blue-900/10 hover:shadow-blue-900/20 active:scale-95"
                    >
                        {loading ? ta.processing[lang] : authMode === 'magic_link' ? ta.sendMagicLink[lang] : ta.login[lang]}
                    </button>

                    {/* Divider */}
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-100"></div>
                        </div>
                        <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-widest">
                            <span className="bg-white px-2 text-gray-300">Or</span>
                        </div>
                    </div>

                    {/* Google Login Button */}
                    <button
                        type="button"
                        onClick={handleGoogleLogin}
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-3 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 font-bold text-xs py-3.5 px-4 rounded-2xl transition-all shadow-sm active:scale-95"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path
                                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                                fill="#4285F4"
                            />
                            <path
                                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                                fill="#34A853"
                            />
                            <path
                                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                                fill="#FBBC05"
                            />
                            <path
                                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                                fill="#EA4335"
                            />
                        </svg>
                        {ta.continueWithGoogle[lang]}
                    </button>
                </form>

                {message && (
                    <div className={`mt-6 p-4 rounded-2xl text-center text-xs font-bold animate-in zoom-in-95 duration-300 ${message.type === 'error' ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-700 border border-green-100'}`}>
                        {message.text}
                    </div>
                )}

                <div className="mt-10 text-center">
                    <p className="text-xs text-gray-400 font-medium">{t.noAccount[lang]}</p>
                    <a href="/dashboard/register" className="text-basilica-gold font-black uppercase tracking-widest text-[10px] mt-2 block hover:underline">
                        {t.createPartner[lang]}
                    </a>
                </div>
            </div>
        </div>
    );
}
