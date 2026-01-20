"use client";

import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';

const SUPER_ADMIN_EMAILS = [
    process.env.NEXT_PUBLIC_SUPER_ADMIN_EMAIL,
    'admin@assisi-concierge.com',
    'sorohenluy@gmail.com'
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
    const [loading, setLoading] = useState(true);
    const [authorized, setAuthorized] = useState(false);
    const router = useRouter();
    const supabase = createClient();

    useEffect(() => {
        const checkAuth = async () => {
            const { data: { session } } = await supabase.auth.getSession();

            if (!session) {
                router.push('/dashboard/login');
                return;
            }

            // Professional Role Check
            const userEmail = session.user.email;
            if (userEmail && (SUPER_ADMIN_EMAILS.includes(userEmail) || userEmail.endsWith('@google.com'))) {
                setAuthorized(true);
            } else {
                router.push('/dashboard'); // Standard merchant dashboard for others
            }
            setLoading(false);
        };

        checkAuth();
    }, [router, supabase]);

    if (loading) return (
        <div className="min-h-screen bg-[#0a0a0b] flex items-center justify-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-basilica-gold"></div>
        </div>
    );

    if (!authorized) return null;

    return (
        <div className="min-h-screen bg-[#0a0a0b] text-gray-100 flex font-sans selection:bg-basilica-gold/30">
            {/* Professional Sidebar */}
            <aside className="w-72 bg-[#111113] border-r border-white/5 flex flex-col fixed inset-y-0 z-50">
                <div className="p-8">
                    <div className="flex items-center gap-3 mb-10 group">
                        <div className="w-10 h-10 relative bg-white border border-basilica-gold/20 rounded-xl overflow-hidden shadow-lg shadow-basilica-gold/5 group-hover:scale-105 transition-transform">
                            <Image src="/brand_logo.png" alt="Logo" fill className="object-cover" />
                        </div>
                        <div>
                            <span className="block text-sm font-heading font-black tracking-tighter text-white uppercase leading-none">Command</span>
                            <span className="block text-[10px] font-bold text-basilica-gold tracking-[0.2em] uppercase">Executive</span>
                        </div>
                    </div>

                    <nav className="space-y-1">
                        <SidebarLink href="/admin" icon="📊" label="Overview" />
                        <SidebarLink href="/admin/partners" icon="🤝" label="Partners" />
                        <SidebarLink href="/admin/knowledge" icon="🧠" label="Knowledge" />
                        <SidebarLink href="/admin/analytics" icon="📈" label="Analytics" />
                    </nav>
                </div>

                <div className="mt-auto p-8 border-t border-white/5 bg-gradient-to-t from-black/20">
                    <Link href="/" className="text-xs text-gray-500 hover:text-white transition-colors flex items-center gap-2 mb-4">
                        <span>← Back to Live App</span>
                    </Link>
                    <button
                        onClick={() => supabase.auth.signOut().then(() => router.push('/'))}
                        className="w-full py-3 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold transition-all text-gray-400 hover:text-white border border-white/5"
                    >
                        Terminer Session
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-grow pl-72">
                <div className="max-w-[1600px] mx-auto p-12">
                    {children}
                </div>
            </main>
        </div>
    );
}

function SidebarLink({ href, icon, label }: { href: string; icon: string; label: string }) {
    return (
        <Link
            href={href}
            className="flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm font-medium text-gray-400 hover:text-white hover:bg-white/5 transition-all group"
        >
            <span className="text-lg opacity-70 group-hover:opacity-100 group-hover:scale-110 transition-all">{icon}</span>
            {label}
        </Link>
    );
}
