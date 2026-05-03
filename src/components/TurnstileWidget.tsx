"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";

interface TurnstileWindow {
  turnstile?: {
    render: (
      element: HTMLElement,
      options: {
        sitekey: string;
        callback: (token: string) => void;
        "error-callback"?: () => void;
        "expired-callback"?: () => void;
        theme?: "light" | "dark" | "auto";
        size?: "normal" | "compact" | "flexible";
      },
    ) => string;
    reset: (widgetId?: string) => void;
    remove: (widgetId: string) => void;
  };
}

interface Props {
  /** The Cloudflare site key. */
  sitekey: string;
  /** Called with the verification token once the user passes the challenge. */
  onToken: (token: string) => void;
  /** Called if the widget errors out or the token expires. */
  onError?: () => void;
  theme?: "light" | "dark" | "auto";
}

/**
 * Cloudflare Turnstile widget. Loads the script once per page, renders the
 * challenge, and surfaces the resulting token to the parent form.
 */
export function TurnstileWidget({
  sitekey,
  onToken,
  onError,
  theme = "auto",
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<string | null>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);

  useEffect(() => {
    if (!scriptLoaded || !containerRef.current) return;
    const w = window as TurnstileWindow & typeof globalThis;
    if (!w.turnstile) return;

    widgetIdRef.current = w.turnstile.render(containerRef.current, {
      sitekey,
      theme,
      callback: (token: string) => onToken(token),
      "error-callback": () => onError?.(),
      "expired-callback": () => onError?.(),
    });

    return () => {
      const cleanup = (window as TurnstileWindow).turnstile;
      if (widgetIdRef.current && cleanup) {
        cleanup.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [scriptLoaded, sitekey, onToken, onError, theme]);

  return (
    <>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js"
        async
        defer
        onLoad={() => setScriptLoaded(true)}
      />
      <div ref={containerRef} aria-label="CAPTCHA" />
    </>
  );
}
