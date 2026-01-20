import { NextRequest, NextResponse } from 'next/server';
import { sendTelegramMessage } from '@/lib/telegram';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { businessName, email, password, phone, businessType, address, website, message } = body;

        // 1. Validation
        if (!businessName || !email || !password || !businessType) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        // 2. Prepare Telegram Notification
        const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;

        if (adminChatId) {
            const notificationText = `
🚀 **Nuova Richiesta Partner!**

🏛️ **Business**: ${businessName}
📧 **Email**: ${email}
📞 **Telefono**: ${phone || 'N/D'}
🏢 **Tipo**: ${businessType}
📍 **Indirizzo**: ${address || 'N/D'}
🌐 **Sito**: ${website || 'N/D'}

💬 **Messaggio**:
${message || 'Nessun messaggio.'}

---
Assisi AI Concierge B2B
`;
            await sendTelegramMessage(parseInt(adminChatId), notificationText);
        } else {
            console.warn('⚠️ TELEGRAM_ADMIN_CHAT_ID not defined. Notification skipped but data accepted.');
        }

        // 3. Create Auth User immediately (Secure)
        const { createAdminClient } = await import('@/lib/supabase');
        const supabase = createAdminClient();

        const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
            user_metadata: {
                status: 'pending',
                role: 'partner',
                business_name: businessName
            }
        });

        if (authError) {
            console.error('Auth creation error:', authError);
            return NextResponse.json({ error: authError.message }, { status: 400 });
        }

        // 4. Save metadata to partners table (No password stored here!)
        const { error } = await supabase.from('partners').insert({
            id: authData.user.id, // Match Auth ID
            business_name: businessName,
            email,
            phone,
            business_type: businessType,
            address,
            website,
            message,
            status: 'pending'
        });

        if (error) {
            console.error('Supabase error saving partner record:', error);
        }

        return NextResponse.json({ ok: !error });
    } catch (error) {
        console.error('Error in partner registration:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
