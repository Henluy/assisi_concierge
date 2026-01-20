import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

import { storeKnowledge, generateEmbedding } from '../lib/embeddings';
import { createAdminClient } from '../lib/supabase';

async function verifyDynamicLearning() {
    console.log('🧪 Verifying Merchant Dynamic Learning (DEBUG MODE)...');

    const testMerchantId = 'debug-merchant-' + Date.now();
    const testContent = 'Menu speciale oggi alla Locanda di Piera: Ravioli alla boscaiola e vino rosso dei colli.';

    const supabase = createAdminClient();

    console.log('\n1. Injecting dynamic knowledge...');
    try {
        await storeKnowledge(testContent, {
            merchantId: testMerchantId,
            type: 'manual_update',
            isMerchantKnowledge: true
        });
        console.log('✅ storeKnowledge call completed.');

        // 2. Verify existence
        console.log('\n2. Verifying record in DB...');
        const { data: dbCheck, error: dbError } = await supabase
            .from('knowledge_vectors')
            .select('*')
            .contains('metadata', { merchantId: testMerchantId });

        if (dbError) {
            console.error('❌ DB Check Error:', dbError);
        } else if (dbCheck && dbCheck.length > 0) {
            console.log('✅ Record found in DB:', dbCheck[0].content);
        } else {
            console.log('❌ Record NOT found in DB.');
            return;
        }

        // 3. Test Vector Search with Lower Threshold
        console.log('\n3. Testing Vector Search with lower threshold (0.1)...');
        const query = "Cosa propone oggi la Locanda di Piera?";
        const queryEmbedding = await generateEmbedding(query);

        const { data: results, error: rpcError } = await supabase.rpc('match_knowledge', {
            query_embedding: queryEmbedding,
            match_threshold: 0.05, // Very permissive for debug
            match_count: 5
        });

        if (rpcError) {
            console.error('❌ RPC Error:', rpcError);
        } else {
            console.log(`Found ${results.length} results.`);
            results.forEach((r: any) => {
                console.log(` - [${r.similarity?.toFixed(4) || 'N/A'}] ${r.content}`);
            });

            const isSuccessful = results.some((r: any) => r.content.includes('Piera'));
            if (isSuccessful) {
                console.log('\n🎉 SUCCESS: The bot found the dynamic content with permissive threshold.');
            } else {
                console.log('\n❌ FAILURE: Even with 0.05 threshold, the content was not found.');
            }
        }
    } catch (error) {
        console.error('❌ ERROR during verification:', error);
    }
}

verifyDynamicLearning().catch(console.error);
