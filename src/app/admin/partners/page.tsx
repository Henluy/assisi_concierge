"use client";

import { useEffect, useState } from 'react';

export default function PartnersAdmin() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [partners, setPartners] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchPartners = async () => {
        const res = await fetch('/api/admin/partners');
        const data = await res.json();
        if (Array.isArray(data)) setPartners(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchPartners();
    }, []);

    const updateStatus = async (id: string, status: string) => {
        const res = await fetch('/api/admin/partners', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ id, status })
        });
        if (res.ok) fetchPartners();
    };

    if (loading) return <div className="p-20 text-center animate-pulse text-basilica-gold font-black uppercase tracking-widest text-xs">Accessing Partner Registry...</div>;

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-5xl font-heading font-black tracking-tighter text-white mb-2">Partner Management</h1>
                    <p className="text-gray-500 font-medium">Review and verify business collaboration requests.</p>
                </div>
            </header>

            <div className="bg-[#111113] border border-white/5 rounded-[2.5rem] overflow-hidden">
                <table className="w-full text-left">
                    <thead>
                        <tr className="bg-white/5 border-b border-white/5">
                            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Business</th>
                            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Type</th>
                            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Contact</th>
                            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Status</th>
                            <th className="px-8 py-6 text-[10px] font-black uppercase tracking-[0.2em] text-gray-500 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {partners.map((partner) => (
                            <tr key={partner.id} className="hover:bg-white/[0.02] transition-colors group">
                                <td className="px-8 py-6">
                                    <p className="font-bold text-gray-200 group-hover:text-white transition-colors">{partner.business_name}</p>
                                    <p className="text-xs text-gray-500 font-medium">{partner.website || 'No website'}</p>
                                </td>
                                <td className="px-8 py-6">
                                    <span className="text-[10px] font-black bg-white/5 px-2.5 py-1.5 rounded-lg border border-white/5 uppercase tracking-wider">
                                        {partner.business_type}
                                    </span>
                                </td>
                                <td className="px-8 py-6">
                                    <p className="text-xs font-bold text-gray-400">{partner.email}</p>
                                    <p className="text-[10px] text-gray-600 font-bold uppercase">{partner.phone || 'N/A'}</p>
                                </td>
                                <td className="px-8 py-6">
                                    <span className={`text-[10px] font-black px-2.5 py-1.5 rounded-lg uppercase tracking-wider ${partner.status === 'approved' ? 'bg-green-500/10 text-green-500 border border-green-500/20' :
                                            partner.status === 'rejected' ? 'bg-red-500/10 text-red-500 border border-red-500/20' :
                                                'bg-basilica-gold/10 text-basilica-gold border border-basilica-gold/20'
                                        }`}>
                                        {partner.status}
                                    </span>
                                </td>
                                <td className="px-8 py-6 text-right">
                                    <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                        <button
                                            onClick={() => updateStatus(partner.id, 'approved')}
                                            className="px-4 py-2 bg-green-500 text-black text-[10px] font-black uppercase rounded-lg hover:scale-105 active:scale-95 transition-all"
                                        >
                                            Approve
                                        </button>
                                        <button
                                            onClick={() => updateStatus(partner.id, 'rejected')}
                                            className="px-4 py-2 bg-white/5 border border-white/10 text-gray-400 text-[10px] font-black uppercase rounded-lg hover:bg-red-500 hover:text-white transition-all"
                                        >
                                            Decline
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        {partners.length === 0 && (
                            <tr>
                                <td colSpan={5} className="px-8 py-20 text-center text-gray-500 italic font-medium">
                                    Queue clear. No pending partner requests.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
