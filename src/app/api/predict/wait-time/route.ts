import { NextRequest, NextResponse } from 'next/server';
import { predictCrowdLevel } from '@/lib/prediction';

export async function GET(req: NextRequest) {
    try {
        // Parse query params
        const { searchParams } = new URL(req.url);
        const weatherParam = searchParams.get('weather');
        const weather = (weatherParam === 'Rainy' || weatherParam === 'Cloudy') ? weatherParam : 'Sunny';

        const prediction = predictCrowdLevel(new Date(), weather as 'Sunny' | 'Rainy' | 'Cloudy');

        return NextResponse.json(prediction);
    } catch (error) {
        console.error('Prediction API Error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
