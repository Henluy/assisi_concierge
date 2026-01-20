"use client";

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseAnonKey);

export default function DashboardPage() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [stats, setStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [user, setUser] = useState<any>(null);
    const router = useRouter();

    useEffect(() => {
        // Redirection logic is now handled by Middleware.
        // We just fetch data for the authenticated user.
        supabase.auth.getSession().then(({ data: { session } }) => {
            if (session) {
                setUser(session.user);
                fetch(`/api/merchants/dashboard?merchantId=${session.user.email}`)
                    .then(res => res.json())
                    .then(data => {
                        setStats(data);
                        setLoading(false);
                    })
                    .catch(err => {
                        console.error(err);
                        setLoading(false);
                    });
            }
        });
    }, [router]);

    const handleLogout = async () => {
        await supabase.auth.signOut();
        router.push('/dashboard/login');
    };

    if (loading) return <div className="p-8 text-center text-assisi-blue">Chargement du tableau de bord...</div>;

    return (
        <div className="min-h-screen bg-umbrian-stone p-8">
            <header className="mb-8 flex flex-col md:flex-row justify-between items-center gap-4 bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 relative bg-white border-2 border-basilica-gold rounded-full overflow-hidden shrink-0">
                        <Image
                            src="/brand_logo.png"
                            alt="Assisi Logo"
                            fill
                            className="object-cover"
                        />
                    </div>
                    <div>
                        <h1 className="text-2xl font-heading font-bold text-assisi-blue">Tableau de Bord</h1>
                        <p className="text-gray-500 text-sm">Connecté : {user?.email}</p>
                    </div>
                </div>
                <button
                    onClick={handleLogout}
                    className="bg-franciscan-brown hover:bg-red-800 text-white px-6 py-2 rounded-xl text-sm transition-colors shadow-sm"
                >
                    Déconnexion
                </button>
            </header>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <h3 className="text-sm font-medium text-gray-500 uppercase">Chiffre d&apos;Affaires Généré</h3>
                    <p className="mt-2 text-3xl font-bold text-green-600">€{stats?.stats?.revenue || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <h3 className="text-sm font-medium text-gray-500 uppercase">Clients Apportés</h3>
                    <p className="mt-2 text-3xl font-bold text-blue-600">{stats?.stats?.referrals || 0}</p>
                </div>
                <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
                    <h3 className="text-sm font-medium text-gray-500 uppercase">Taux de Conversion</h3>
                    <p className="mt-2 text-3xl font-bold text-purple-600">{stats?.stats?.conversionRate || '0%'}</p>
                </div>
            </div>

            {/* AI Insights and Knowledge Management */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
                {/* AI Insights */}
                <div className="lg:col-span-2 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-4">🤖 Ce que demandent les touristes</h3>
                    <div className="flex gap-4 overflow-x-auto pb-2">
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        {stats?.stats?.topIntents?.map(([label, count]: any) => (
                            <div key={label} className="bg-blue-50 px-4 py-3 rounded-lg border border-blue-100 min-w-[150px]">
                                <p className="text-xs text-blue-500 uppercase font-semibold">{label}</p>
                                <p className="text-2xl font-bold text-blue-900">{count} <span className="text-sm font-normal text-gray-400">requêtes</span></p>
                            </div>
                        )) || <p className="text-gray-400 italic">Pas assez de données...</p>}
                    </div>
                </div>

                {/* Knowledge Management (NEW) */}
                <KnowledgeManager userEmail={user?.email} />
            </div>

            {/* Recent Table */}
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h2 className="text-lg font-semibold text-gray-800">Dernières Réservations</h2>
                </div>
                <table className="w-full text-left">
                    <thead className="bg-gray-50 text-gray-500 text-sm">
                        <tr>
                            <th className="px-6 py-3">Date</th>
                            <th className="px-6 py-3">Montant</th>
                            <th className="px-6 py-3">Statut</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        {stats?.recentActivity?.map((ref: any) => (
                            <tr key={ref.id} className="hover:bg-gray-50">
                                <td className="px-6 py-4 text-sm text-gray-900">{new Date(ref.created_at).toLocaleDateString()}</td>
                                <td className="px-6 py-4 text-sm font-medium">€{ref.amount}</td>
                                <td className="px-6 py-4 text-sm">
                                    <span className={`px-2 py-1 rounded-full text-xs ${ref.status === 'paid' ? 'bg-green-100 text-green-800' :
                                        'bg-yellow-100 text-yellow-800'
                                        }`}>
                                        {ref.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {(!stats?.recentActivity || stats.recentActivity.length === 0) && (
                            <tr>
                                <td colSpan={3} className="px-6 py-8 text-center text-gray-500">Aucune activité récente.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

function KnowledgeManager({ userEmail }: { userEmail: string }) {
    const [content, setContent] = useState('');
    const [isUpdating, setIsUpdating] = useState(false);
    const [success, setSuccess] = useState(false);

    const handleUpdateKnowledge = async () => {
        if (!content.trim()) return;
        setIsUpdating(true);
        try {
            const res = await fetch('/api/merchants/knowledge', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    content,
                    merchantId: userEmail,
                    type: 'manual_update'
                })
            });

            if (res.ok) {
                setSuccess(true);
                setContent('');
                setTimeout(() => setSuccess(false), 5000);
            } else {
                alert("Errore durante l'aggiornamento della conoscenza.");
            }
        } catch (err) {
            console.error(err);
            alert("Errore di connessione.");
        } finally {
            setIsUpdating(false);
        }
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-basilica-gold/20 p-6 flex flex-col">
            <h3 className="text-lg font-semibold text-gray-800 mb-2 flex items-center gap-2">
                🧠 Oracolo Locale: Insegnami
            </h3>
            <p className="text-xs text-gray-500 mb-4">
                Aggiorna menu, orari stagionali o info speciali. L&apos;AI le imparerà all&apos;istante.
            </p>

            <textarea
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Es: Da oggi il menu degustazione include il tartufo bianco di Norcia..."
                className="flex-grow min-h-[120px] p-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-basilica-gold focus:border-transparent transition-all mb-4 resize-none"
            />

            <button
                onClick={handleUpdateKnowledge}
                disabled={isUpdating || !content.trim()}
                className="w-full bg-basilica-gold hover:bg-amber-600 text-white font-bold py-3 rounded-xl transition-all disabled:opacity-50 shadow-md shadow-amber-600/10"
            >
                {isUpdating ? 'Ponderazione in corso...' : 'Aggiorna Conoscenza Bot'}
            </button>

            {success && (
                <div className="mt-3 p-2 bg-green-50 text-green-700 text-xs rounded-lg text-center animate-fade-in">
                    ✅ Conoscenza aggiornata! Il bot ora lo sa.
                </div>
            )}
        </div>
    );
}
