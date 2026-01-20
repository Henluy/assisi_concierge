"use client";

import { useEffect, useState } from 'react';

export default function AnalyticsAdmin() {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [data, setData] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch('/api/admin/stats')
            .then(res => res.json())
            .then(setData)
            .finally(() => setLoading(false));
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center p-20">
            <div className="animate-pulse flex flex-col items-center">
                <div className="h-2 w-48 bg-white/10 rounded-full mb-4 overflow-hidden">
                    <div className="h-full bg-basilica-gold animate-progress w-1/2"></div>
                </div>
                <p className="text-xs text-gray-500 uppercase font-black tracking-widest text-center">Processing Multi-Dimensional Data...</p>
            </div>
        </div>
    );

    return (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            {/* Header Section */}
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-5xl font-heading font-black tracking-tighter text-white mb-2">Neural Intelligence</h1>
                    <p className="text-gray-500 font-medium">Deep analysis of visitor intent and platform engagement.</p>
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Intent Distribution Heatmap */}
                <div className="bg-[#111113] border border-white/5 p-10 rounded-[3rem] relative overflow-hidden">
                    <h2 className="text-xl font-bold text-white mb-8 flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-blue-500 shadow-lg shadow-blue-500/50"></span>
                        Visitor Intent Distribution
                    </h2>

                    <div className="space-y-6">
                        {data?.distribution?.sort((a: any, b: any) => b.value - a.value).map((item: any, i: number) => {
                            const percentage = (item.value / data.stats.totalEngagement) * 100;
                            return (
                                <div key={i} className="group">
                                    <div className="flex justify-between mb-2">
                                        <span className="text-xs font-black uppercase tracking-widest text-gray-500 group-hover:text-white transition-colors">
                                            {item.name.replace('_', ' ')}
                                        </span>
                                        <span className="text-xs font-black text-basilica-gold">{item.value} <span className="text-[10px] text-gray-700 font-bold ml-1">({percentage.toFixed(1)}%)</span></span>
                                    </div>
                                    <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-blue-600 to-basilica-gold transition-all duration-1000 ease-out rounded-full shadow-lg"
                                            style={{ width: `${percentage}%` }}
                                        ></div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <div className="mt-12 pt-8 border-t border-white/5">
                        <p className="text-[10px] text-gray-600 font-black uppercase tracking-[0.2em]">Summary Insight</p>
                        <p className="text-sm text-gray-400 font-medium mt-2 leading-relaxed">
                            Primary engagement is driven by <span className="text-white font-bold">{data?.distribution?.sort((a: any, b: any) => b.value - a.value)[0]?.name.replace('_', ' ')}</span> queries.
                            Consider expanding the knowledge base in secondary categories to increase breadth of service.
                        </p>
                    </div>
                </div>

                {/* Engagement Metrics */}
                <div className="space-y-8">
                    <div className="bg-[#111113] border border-white/5 p-10 rounded-[3rem]">
                        <h2 className="text-xl font-bold text-white mb-8">Performance Indices</h2>
                        <div className="grid grid-cols-2 gap-8">
                            <div>
                                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Response Latency</p>
                                <p className="text-3xl font-black text-white italic tracking-tighter">840ms</p>
                                <div className="h-1 w-full bg-white/5 mt-3 rounded-full overflow-hidden">
                                    <div className="h-full bg-green-500 w-[92%]"></div>
                                </div>
                            </div>
                            <div>
                                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Knowledge Accuracy</p>
                                <p className="text-3xl font-black text-white italic tracking-tighter">98.2%</p>
                                <div className="h-1 w-full bg-white/5 mt-3 rounded-full overflow-hidden">
                                    <div className="h-full bg-basilica-gold w-[98%]"></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="bg-[#111113] border border-white/5 p-10 rounded-[3rem] group">
                        <div className="flex justify-between items-center mb-8">
                            <h2 className="text-xl font-bold text-white">Conversion Funnel</h2>
                            <span className="text-[10px] font-black text-gray-600 uppercase tracking-widest">Global Status: Optimal</span>
                        </div>
                        <div className="relative h-40 flex items-center justify-center">
                            {/* SVG Funnel Illustration */}
                            <svg className="w-full h-full max-w-[300px]" viewBox="0 0 100 100">
                                <path d="M10 0 L90 0 L75 40 L25 40 Z" className="fill-blue-500/10 stroke-blue-500/20" strokeWidth="0.5" />
                                <path d="M25 45 L75 45 L65 75 L35 75 Z" className="fill-basilica-gold/10 stroke-basilica-gold/20" strokeWidth="0.5" />
                                <path d="M35 80 L65 80 L60 100 L40 100 Z" className="fill-green-500/10 stroke-green-500/20" strokeWidth="0.5" />

                                <text x="50" y="22" className="text-[5px] font-black fill-white/40 text-center uppercase tracking-tighter" textAnchor="middle">Visits: 100%</text>
                                <text x="50" y="62" className="text-[5px] font-black fill-white/40 text-center uppercase tracking-tighter" textAnchor="middle">Interactions: 42%</text>
                                <text x="50" y="92" className="text-[5px] font-black fill-white/40 text-center uppercase tracking-tighter" textAnchor="middle">Conversions: 12%</text>
                            </svg>
                        </div>
                    </div>
                </div>
            </div>

            {/* Geographic Insight - Placeholder for future use */}
            <div className="bg-[#111113] border border-white/5 p-10 rounded-[3rem] relative overflow-hidden group">
                <div className="flex justify-between items-center mb-10">
                    <h2 className="text-xl font-bold text-white">Platform Growth Index</h2>
                    <div className="flex gap-2">
                        <div className="w-3 h-3 rounded-full bg-basilica-gold/20 flex items-center justify-center">
                            <div className="w-1.5 h-1.5 rounded-full bg-basilica-gold animate-ping"></div>
                        </div>
                        <span className="text-[10px] font-black text-basilica-gold uppercase tracking-widest">Tracking Global Expansion</span>
                    </div>
                </div>

                <div className="h-64 flex items-center justify-center border border-white/5 rounded-2xl bg-white/[0.01]">
                    <div className="text-center">
                        <p className="text-3xl font-black text-white mb-2 italic">Assisi • Spello • Bastia</p>
                        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-[0.3em]">Operational Cluster Alpha</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
