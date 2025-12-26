
import { verifySignature } from '@/lib/commission';
import { createClient } from '@/lib/supabase';
import { redirect } from 'next/navigation';

export const metadata = {
    title: 'Finaliser votre Réservation - Assisi Concierge',
    description: 'Complétez votre demande de réservation avec nos partenaires vérifiés.',
};

export default async function BookPage({ searchParams }: { searchParams: { [key: string]: string | string[] | undefined } }) {
    const ref = searchParams.ref as string; // merchant_id
    const uid = searchParams.uid as string || 'anon'; // user_id
    const sig = searchParams.sig as string;

    // 1. Verify Signature
    if (!ref || !sig) {
        // Fallback for generic or broken links
        return <GenericBooking />;
    }

    const isValid = verifySignature(ref, uid, sig);
    if (!isValid) {
        return (
            <div className="flex flex-col items-center justify-center min-h-screen p-4 text-center">
                <h1 className="text-2xl font-bold text-red-600 mb-4">Lien Invalide</h1>
                <p>Ce lien de réservation semble être corrompu ou expiré.</p>
            </div>
        );
    }

    // 2. Fetch Merchant Details (if ref is not 'generic')
    let merchant = null;
    const supabase = createClient();
    if (ref !== 'generic' && supabase) {
        const { data } = await supabase
            .from('merchants')
            .select('id, name, type, booking_url')
            .eq('id', ref)
            .single();
        merchant = data;
    }

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden">
                <div className="bg-indigo-600 p-6 text-white text-center">
                    <h1 className="text-2xl font-bold">Demande de Réservation</h1>
                    <p className="opacity-90 text-sm mt-1">Via Assisi AI Concierge</p>
                </div>

                <div className="p-8">
                    {merchant ? (
                        <div className="text-center">
                            <h2 className="text-xl font-semibold mb-2">{merchant.name}</h2>
                            <p className="text-gray-600 mb-6">{merchant.type ? merchant.type.toUpperCase() : 'Partenaire'}</p>

                            <div className="bg-indigo-50 p-4 rounded-lg mb-6 border border-indigo-100">
                                <p className="text-sm text-indigo-800">
                                    En cliquant ci-dessous, vous serez redirigé vers le système de réservation officiel de <strong>{merchant.name}</strong>.
                                </p>
                            </div>

                            <a
                                href={merchant.booking_url || '#'}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="block w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl transition duration-200"
                            >
                                Continuer vers la Réservation
                            </a>
                        </div>
                    ) : (
                        <GenericBookingContent />
                    )}
                </div>

                <div className="bg-gray-50 p-4 text-center text-xs text-gray-500 border-t">
                    <p>Securisé par Assisi AI • ID: {uid.slice(0, 8)}</p>
                </div>
            </div>
        </div>
    );
}

function GenericBooking() {
    return (
        <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-2xl shadow-xl overflow-hidden p-8 text-center">
                <h1 className="text-2xl font-bold mb-4">Réserver à Assise</h1>
                <p className="text-gray-600 mb-6">
                    Vous avez demandé une réservation via notre Concierge IA.
                    Veuillez sélectionner le type de service que vous recherchez.
                </p>
                <div className="space-y-3">
                    <button className="w-full bg-indigo-600 text-white py-3 rounded-xl font-medium">Hôtels</button>
                    <button className="w-full bg-white border border-gray-300 text-gray-700 py-3 rounded-xl font-medium">Restaurants</button>
                    <button className="w-full bg-white border border-gray-300 text-gray-700 py-3 rounded-xl font-medium">Expériences</button>
                </div>
            </div>
        </div>
    );
}

function GenericBookingContent() {
    return (
        <div className="text-center">
            <p className="text-gray-600 mb-6">
                Nous connectons les voyageurs aux meilleurs services locaux.
            </p>
            <button className="w-full bg-indigo-600 text-white py-3 rounded-xl font-medium">Voir les partenaires</button>
        </div>
    );
}
