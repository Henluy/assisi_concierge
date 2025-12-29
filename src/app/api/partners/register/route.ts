import { NextRequest, NextResponse } from 'next/server';
import { sendTelegramMessage } from '@/lib/telegram';

export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const { businessName, email, phone, businessType, address, website, message } = body;

        // 1. Validation
        if (!businessName || !email || !businessType) {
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

        // 3. For now, we simulate saving to database (e.g. Supabase)
        // In a real app, we would use supabase.from('partner_leads').insert([...])

        return NextResponse.json({ ok: true });
    } catch (error) {
        console.error('Error in partner registration:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
