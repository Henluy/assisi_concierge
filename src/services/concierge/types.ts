import { Language } from '@/lib/i18n';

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

export interface IntentHandler {
    handle(context: ConciergeContext): Promise<ConciergeResponse>;
    canHandle(text: string): boolean;
}
