import dotenv from 'dotenv';
dotenv.config({ path: '.env.local' });

// Dynamic imports
const getPrediction = async () => (await import('../lib/prediction'));

async function testCrowd() {
    console.log('☁️ === TEST CROWD & WEATHER ===\n');

    const { predictCrowdLevel } = await getPrediction();

    // 1. Test Sunny
    const sunny = predictCrowdLevel(new Date(), 'Sunny');
    console.log(`☀️  Sunny Prediction: Level=${sunny.level}, Wait=${sunny.waitMinutes}, Score=${sunny.score}`);
    console.log(`    Reason: ${sunny.reason}`);

    // 2. Test Rainy
    const rainy = predictCrowdLevel(new Date(), 'Rainy');
    console.log(`\n🌧️  Rainy Prediction: Level=${rainy.level}, Wait=${rainy.waitMinutes}, Score=${rainy.score}`);
    console.log(`    Reason: ${rainy.reason}`);

    // Verification
    if (rainy.score < sunny.score) {
        console.log('\n✅ LOGIC VERIFIED: Rain reduces crowd score.');
    } else {
        console.error('\n❌ LOGIC FAILURE: Rain did not reduce score.');
    }
}

testCrowd();
