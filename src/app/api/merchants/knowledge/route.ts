import { NextRequest, NextResponse } from 'next/server';
import { storeKnowledge } from '@/lib/embeddings';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { content, type, merchantId, metadata } = body;

        // 1. Validation
        if (!content || !merchantId) {
            return NextResponse.json({ error: 'Missing content or merchantId' }, { status: 400 });
        }

        // 2. Prepare Metadata for Scoping
        const knowledgeMetadata = {
            ...metadata,
            source: 'merchant_upload',
            merchantId,
            type: type || 'general',
            updatedAt: new Date().toISOString(),
            isMerchantKnowledge: true
        };

        // 3. Store Knowledge (Real-time Embedding & Supabase Insertion)
        // We use the existing storeKnowledge helper which handles OpenAI Embedding + Supabase
        await storeKnowledge(content, knowledgeMetadata);

        return NextResponse.json({
            ok: true,
            message: 'Conoscenza presa in carico e indicizzata correttamente.'
        });
    } catch (error) {
        console.error('Error in merchant knowledge update:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
