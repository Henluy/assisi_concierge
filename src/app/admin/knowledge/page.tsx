"use client";

import { useEffect, useState } from 'react';

export default function KnowledgeAdmin() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const fetchKnowledge = async () => {
        const res = await fetch(`/api/admin/knowledge?q=${search}`);
        const data = await res.json();
        if (Array.isArray(data)) setItems(data);
        setLoading(false);
    };

    useEffect(() => {
        const timer = setTimeout(() => {
            fetchKnowledge();
        }, 300);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [search]);

    const deleteItem = async (id: string) => {
        if (!confirm('Are you sure you want to remove this knowledge from the AI brain?')) return;
        const res = await fetch(`/api/admin/knowledge?id=${id}`, { method: 'DELETE' });
        if (res.ok) fetchKnowledge();
    };

    if (loading && items.length === 0) return (
        <div className="p-20 text-center animate-pulse text-basilica-gold font-black uppercase tracking-widest text-xs">
            Scanning Neural Networks...
        </div>
    );

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-5xl font-heading font-black tracking-tighter text-white mb-2">Brain Explorer</h1>
                    <p className="text-gray-500 font-medium">Audit and curate the collective intelligence of the Concierge.</p>
                </div>
                <div className="w-1/3">
                    <input
                        type="text"
                        placeholder="Search concepts, places, or menu items..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full bg-[#111113] border border-white/5 rounded-2xl px-6 py-4 text-sm text-white focus:border-basilica-gold/50 focus:ring-1 focus:ring-basilica-gold/30 transition-all outline-none"
                    />
                </div>
            </header>

            <div className="grid grid-cols-1 gap-6">
                {items.map((item) => (
                    <div key={item.id} className="bg-[#111113] border border-white/5 p-8 rounded-[2rem] hover:bg-[#161618] transition-all group relative overflow-hidden">
                        <div className="flex justify-between items-start mb-4 relative z-10">
                            <div className="flex gap-3">
                                <span className="text-[10px] font-black bg-basilica-gold/10 text-basilica-gold px-3 py-1.5 rounded-lg border border-basilica-gold/20 uppercase tracking-widest">
                                    {item.metadata?.type || 'CORE'}
                                </span>
                                {item.metadata?.isMerchantKnowledge && (
                                    <span className="text-[10px] font-black bg-blue-500/10 text-blue-400 px-3 py-1.5 rounded-lg border border-blue-500/20 uppercase tracking-widest">
                                        Merchant Upload
                                    </span>
                                )}
                            </div>
                            <button
                                onClick={() => deleteItem(item.id)}
                                className="opacity-0 group-hover:opacity-100 text-[10px] font-black text-red-500/50 hover:text-red-500 uppercase tracking-widest transition-all"
                            >
                                [ Delete Vector ]
                            </button>
                        </div>

                        <div className="relative z-10">
                            <p className="text-gray-300 text-sm leading-relaxed font-medium mb-4 italic">
                                &quot;{item.content}&quot;
                            </p>

                            <div className="flex gap-4 items-center">
                                <div className="text-[10px] text-gray-600 font-bold uppercase tracking-tighter">
                                    UUID: <span className="text-gray-500 select-all font-mono">{item.id}</span>
                                </div>
                                <div className="text-[10px] text-gray-600 font-bold uppercase tracking-tighter">
                                    Source: <span className="text-gray-500">{item.metadata?.merchantId || 'System Core'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Background Decoration */}
                        <div className="absolute right-8 bottom-4 text-9xl font-black text-white/[0.01] pointer-events-none select-none italic tracking-tighter">
                            {item.metadata?.type || 'KNOWLEDGE'}
                        </div>
                    </div>
                ))}

                {items.length === 0 && (
                    <div className="py-20 text-center border-2 border-dashed border-white/5 rounded-[3rem]">
                        <p className="text-gray-600 font-bold uppercase tracking-widest text-xs">Neural pathways empty for this query.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
