"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

interface Props {
  placeholder: string;
  submitLabel: string;
  quickSuggestions: { label: string; query: string }[];
}

export function HeroSearchForm({
  placeholder,
  submitLabel,
  quickSuggestions,
}: Props) {
  const router = useRouter();
  const [value, setValue] = useState("");

  function go(q: string) {
    if (!q.trim()) return;
    router.push(`/chat?q=${encodeURIComponent(q)}&demo=true`);
  }

  return (
    <div className="max-w-xl mx-auto mt-8 relative z-10">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          go(value);
        }}
        className="relative group"
      >
        <label htmlFor="hero-search" className="sr-only">
          {placeholder}
        </label>
        <input
          id="hero-search"
          name="q"
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={placeholder}
          className="w-full py-4 pl-6 pr-14 rounded-full border-2 border-assisi-blue/20 shadow-lg focus:border-basilica-gold focus:ring-4 focus:ring-basilica-gold/10 outline-none text-lg transition-all"
        />
        <button
          type="submit"
          aria-label={submitLabel}
          className="absolute right-2 top-2 p-2 bg-basilica-gold text-white rounded-full hover:bg-amber-600 transition-colors shadow-md min-w-[44px] min-h-[44px] flex items-center justify-center"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polyline points="9 18 15 12 9 6"></polyline>
          </svg>
        </button>
      </form>
      <div className="flex justify-center flex-wrap gap-3 mt-3 text-xs text-gray-500 font-medium">
        {quickSuggestions.map((s) => (
          <button
            key={s.label}
            type="button"
            onClick={() => go(s.query)}
            className="bg-white/60 hover:bg-white px-2 py-1 rounded-md border border-gray-200 transition-colors"
          >
            {s.label}
          </button>
        ))}
      </div>
    </div>
  );
}
