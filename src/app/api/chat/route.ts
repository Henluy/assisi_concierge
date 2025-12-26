import { NextRequest, NextResponse } from 'next/server';
import { ConciergeService } from '@/services/concierge';
import { checkUserQuota, incrementUserQuota } from '@/lib/monetization';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { message, language = 'fr' } = body;

        if (!message) {
            return NextResponse.json({ error: 'Message is required' }, { status: 400 });
        }

        // Use a dummy chatId for web users (or generate a random session ID on client)
        // For MVP, we can just use "web-user" or the IP provided (if we had it).
        // FIXED: Use provided userId (sessionId) or fallback to 'web-guest' for legacy/bots, 
        // but prefer unique ID to prevent shared quota lockout.
        const userId = body.userId || 'web-guest';

        // 1. Check Quota
        const { allowed, remaining, plan } = await checkUserQuota(userId);
        if (!allowed) {
            return NextResponse.json({
                text: "🚫 Limite quotidienne atteinte (5/5). Passez au plan Premium pour continuer ou revenez demain !",
                intent: 'quota_exceeded'
            });
        }

        const response = await ConciergeService.processRequest(message, userId, language);

        // 2. Increment Quota (only if successful)
        await incrementUserQuota(userId);

        // Convert Buffer to base64 if audio exists (NextResponse JSON cannot serialize Buffer directly)
        let audioBase64 = undefined;
        if (response.audio) {
            audioBase64 = response.audio.toString('base64');
        }

        return NextResponse.json({
            text: response.text,
            intent: response.intent,
            audio: audioBase64
        });

    } catch (error) {
        console.error('Chat API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
