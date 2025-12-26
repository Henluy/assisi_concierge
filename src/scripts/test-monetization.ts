import { getMonetizedLink } from '../lib/monetization';

async function testMonetization() {
    console.log('💰 === TEST MONETISATION ===\n');

    const examples = [
        {
            name: 'Hotel Giotto',
            types: ['lodging', 'hotel'],
            place_id: 'place_123',
            desc: '🏨 Scénario 1: Hôtel (Non Partenaire)'
        },
        {
            name: 'Basilique Saint-François',
            types: ['tourist_attraction', 'point_of_interest'],
            place_id: 'place_456',
            desc: '🎫 Scénario 2: Activité Touristique (Non Partenaire)'
        },
        {
            name: 'Trattoria Pallotta',
            types: ['restaurant', 'food'],
            place_id: 'place_789',
            desc: '🍝 Scénario 3: Restaurant (Non Partenaire)'
        }
    ];

    for (const ex of examples) {
        console.log(ex.desc);
        console.log(`   Lieu: ${ex.name}`);
        const result = await getMonetizedLink({
            place_id: ex.place_id,
            name: ex.name,
            types: ex.types
        });

        console.log(`   🔗 Lien généré: ${result.url}`);
        console.log(`   🏷️  Type: ${result.is_affiliate ? 'Affiliation (Booking/Viator)' : 'Interne'}`);
        console.log('--------------------------------------------------\n');
    }
}

testMonetization();
