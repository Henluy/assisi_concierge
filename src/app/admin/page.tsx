"use client";

import { useEffect, useState } from "react";
import {
  formatTime,
  isLanguage,
  DEFAULT_LANGUAGE,
  type Language,
} from "@/lib/i18n";

function readLangCookie(): Language {
  if (typeof document === "undefined") return DEFAULT_LANGUAGE;
  const match = document.cookie.match(/(?:^|;\s*)lang=([^;]+)/);
  const value = match?.[1];
  return isLanguage(value) ? value : DEFAULT_LANGUAGE;
}

export default function AdminDashboard() {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/stats")
      .then((res) => res.json())
      .then(setData)
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="flex items-center justify-center p-20">
        <div className="animate-pulse flex flex-col items-center">
          <div className="h-2 w-48 bg-white/10 rounded-full mb-4 overflow-hidden">
            <div className="h-full bg-basilica-gold animate-progress w-1/2"></div>
          </div>
          <p className="text-xs text-gray-500 uppercase font-black tracking-widest">
            Loading Intelligence...
          </p>
        </div>
      </div>
    );

  const stats = [
    {
      label: "Total Engagement",
      value: data?.stats?.totalEngagement,
      change: "+12%",
      icon: "🔥",
    },
    {
      label: "Knowledge Base",
      value: data?.stats?.knowledgeVolume,
      change: "+5 items",
      icon: "🧠",
    },
    {
      label: "Partner Requests",
      value: data?.stats?.partnerInterests,
      change: "Active",
      icon: "🤝",
    },
    { label: "Platform Status", value: "Healthy", change: "99.9%", icon: "🛡️" },
  ];

  return (
    <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
      {/* Header Section */}
      <header className="flex justify-between items-end">
        <div>
          <h1 className="text-5xl font-heading font-black tracking-tighter text-white mb-2">
            Command Center
          </h1>
          <p className="text-gray-500 font-medium">
            Global platform analytics and executive controls.
          </p>
        </div>
        <div className="flex gap-4">
          <button className="px-6 py-3 bg-white/5 border border-white/10 rounded-2xl text-xs font-bold hover:bg-white/10 transition-all">
            Export JSON
          </button>
          <button className="px-6 py-3 bg-basilica-gold text-black rounded-2xl text-xs font-black shadow-lg shadow-basilica-gold/20 hover:scale-105 active:scale-95 transition-all">
            Force Refresh
          </button>
        </div>
      </header>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div
            key={i}
            className="group bg-[#111113] border border-white/5 p-8 rounded-[2rem] hover:border-basilica-gold/30 hover:bg-[#161618] transition-all relative overflow-hidden"
          >
            <div className="relative z-10">
              <div className="text-2xl mb-6">{stat.icon}</div>
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-2">
                {stat.label}
              </h3>
              <div className="flex items-baseline gap-3">
                <span className="text-4xl font-black text-white">
                  {stat.value}
                </span>
                <span className="text-xs font-bold text-basilica-gold/80 bg-basilica-gold/10 px-2 py-1 rounded-lg">
                  {stat.change}
                </span>
              </div>
            </div>
            {/* Decorative background element */}
            <div className="absolute -right-4 -bottom-4 text-7xl opacity-[0.02] grayscale group-hover:scale-110 transition-transform">
              {stat.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Distribution Chart (Placeholder with CSS) */}
        <div className="lg:col-span-2 bg-[#111113] border border-white/5 p-8 rounded-[2.5rem] relative overflow-hidden">
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-xl font-bold text-white flex items-center gap-3">
              <span className="w-2 h-2 rounded-full bg-basilica-gold animate-pulse"></span>
              Real-time Activity Distribution
            </h2>
          </div>

          <div className="h-[300px] flex items-end gap-4 px-4">
            {data?.distribution?.map(
              (item: { name: string; value: number }, i: number) => (
                <div
                  key={i}
                  className="flex-grow flex flex-col items-center group"
                >
                  <div
                    className="w-full bg-gradient-to-t from-basilica-gold to-amber-200 rounded-t-xl opacity-80 group-hover:opacity-100 transition-all cursor-pointer relative"
                    style={{
                      height: `${(item.value / data.stats.totalEngagement) * 100}%`,
                      minHeight: "10%",
                    }}
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 text-[10px] font-bold text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      {item.value}
                    </div>
                  </div>
                  <span className="text-[10px] uppercase font-black tracking-widest text-gray-600 mt-4 rotate-45 origin-left whitespace-nowrap">
                    {item.name}
                  </span>
                </div>
              ),
            ) || (
              <p className="text-gray-500 italic">
                Collecting engagement data...
              </p>
            )}
          </div>
        </div>

        {/* System Logs / Recent Activity */}
        <div className="bg-[#111113] border border-white/5 p-8 rounded-[2.5rem]">
          <h2 className="text-xl font-bold text-white mb-8">System Pulse</h2>
          <div className="space-y-6">
            {data?.recentActivity?.map(
              (
                event: {
                  event_type: string;
                  created_at: string;
                  label?: string;
                },
                i: number,
              ) => (
                <div key={i} className="flex gap-4 items-start group">
                  <div className="w-2 h-2 rounded-full bg-gray-700 mt-2 group-hover:bg-basilica-gold transition-colors shrink-0"></div>
                  <div>
                    <p className="text-sm font-bold text-gray-300 group-hover:text-white transition-colors">
                      {event.event_type.replace("_", " ")}
                    </p>
                    <p className="text-[10px] text-gray-600 uppercase font-bold tracking-tighter">
                      {formatTime(event.created_at, readLangCookie())} •{" "}
                      {event.label || "SYSTEM"}
                    </p>
                  </div>
                </div>
              ),
            ) || <p className="text-gray-600">No recent activity detected.</p>}
          </div>
          <button className="w-full mt-8 py-4 bg-white/5 border border-white/5 rounded-2xl text-xs font-bold text-gray-400 hover:text-white hover:bg-white/10 transition-all uppercase tracking-widest">
            View Audit Log
          </button>
        </div>
      </div>
    </div>
  );
}
