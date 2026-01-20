import { createAdminClient } from '../lib/supabase';
import * as dotenv from 'dotenv';
import path from 'path';

// Load env vars
dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

async function setupAdmin() {
    console.log('👑 Assisi Concierge: Configurazione Super-Admin...');

    const supabase = createAdminClient();
    const adminEmail = 'sorohenluy@gmail.com';
    const adminPassword = 'AssisiAdmin2026!'; // Temporary password provided to user

    try {
        // 1. Check if user exists, if not create, if yes update
        console.log(`🔍 Verifica account per ${adminEmail}...`);

        const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();
        if (listError) throw listError;

        const existingUser = users.find(u => u.email === adminEmail);

        if (existingUser) {
            console.log('✅ Utente trovato. Aggiornamento password e metadati...');
            const { error: updateError } = await supabase.auth.admin.updateUserById(
                existingUser.id,
                {
                    password: adminPassword,
                    user_metadata: {
                        status: 'approved',
                        role: 'admin',
                        business_name: 'Super Admin'
                    },
                    email_confirm: true
                }
            );
            if (updateError) throw updateError;
        } else {
            console.log('➕ Utente non trovato. Creazione nuovo account Super-Admin...');
            const { error: createError } = await supabase.auth.admin.createUser({
                email: adminEmail,
                password: adminPassword,
                email_confirm: true,
                user_metadata: {
                    status: 'approved',
                    role: 'admin',
                    business_name: 'Super Admin'
                }
            });
            if (createError) throw createError;
        }

        // 2. Ensure entry in partners table for RLS and management
        console.log('🗄️ Sincronizzazione tabella partners...');
        const { data: authUser } = await supabase.auth.admin.listUsers(); // Refresh
        const user = authUser.users.find(u => u.email === adminEmail);

        if (user) {
            const { error: partnerError } = await supabase.from('partners').upsert({
                id: user.id,
                email: adminEmail,
                business_name: 'Super Admin',
                status: 'approved',
                business_type: 'admin'
            });
            if (partnerError) throw partnerError;
        }

        console.log('✨ Configurazione completata con successo!');
        console.log(`📧 Email: ${adminEmail}`);
        console.log(`🔑 Password temporanea: ${adminPassword}`);
        console.log('👉 Prova ad accedere ora su /dashboard/login usando la scheda PASSWORD.');

    } catch (err) {
        console.error('❌ Errore durante la configurazione:', err);
    }
}

setupAdmin();
