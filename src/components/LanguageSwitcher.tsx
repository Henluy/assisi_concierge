"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import {
  FLAGS,
  LANGUAGE_NAMES,
  SUPPORTED_LANGUAGES,
  type Language,
} from "@/lib/i18n";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

interface Props {
  current: Language;
  className?: string;
  /** Tailwind size class for the flag glyph; defaults to text-2xl. */
  size?: string;
}

export function LanguageSwitcher({
  current,
  className = "",
  size = "text-2xl",
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  function selectLang(lang: Language) {
    // eslint-disable-next-line react-hooks/immutability
    (document as Document).cookie =
      `lang=${lang}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
    startTransition(() => router.refresh());
  }

  return (
    <div
      className={`flex gap-2 ${className}`}
      role="group"
      aria-label="Language"
    >
      {SUPPORTED_LANGUAGES.map((l) => {
        const active = l === current;
        return (
          <button
            key={l}
            type="button"
            onClick={() => selectLang(l)}
            aria-label={LANGUAGE_NAMES[l]}
            aria-pressed={active}
            disabled={isPending && !active}
            className={`${size} min-w-[44px] min-h-[44px] flex items-center justify-center hover:scale-110 transition-transform rounded-md ${
              active
                ? "scale-125 drop-shadow-md opacity-100"
                : "opacity-60 grayscale hover:grayscale-0"
            }`}
          >
            {FLAGS[l]}
          </button>
        );
      })}
    </div>
  );
}
