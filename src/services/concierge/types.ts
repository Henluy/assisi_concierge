import { Language } from "@/lib/i18n";

export type ConciergeResponse = {
  text: string;
  audio?: Buffer;
  intent: string;
};

export type ConciergeContext = {
  chatId: string;
  language: Language;
  text: string;
};

export type StreamablePayload = {
  intent: string;
  /** Prepared context (RAG, weather, real-time data) injected into the user prompt. */
  context: string;
  /** Per-request system prompt (date, language rules, …). */
  systemPrompt: string;
  /** Optional non-streamed prefix written before the LLM tokens (e.g. citation header). */
  prefix?: string;
  /** Optional non-streamed suffix appended after the LLM tokens (e.g. booking link). */
  suffix?: string;
  /** When set, skip the LLM call entirely and stream this body verbatim. */
  inlineText?: string;
};

export interface IntentHandler {
  canHandle(text: string): boolean;
  handle(context: ConciergeContext): Promise<ConciergeResponse>;
  /** Optional streaming variant. Handlers that don't override this fall back to handle(). */
  handleStreaming?(context: ConciergeContext): Promise<StreamablePayload>;
}
