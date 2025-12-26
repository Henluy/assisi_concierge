// Assisi Coordinates
const ASSISI_LAT = 43.0707;
const ASSISI_LNG = 12.6196;

export interface WeatherData {
    temperature: number;
    condition: string;
    is_day: boolean;
    windspeed: number;
}

export async function getCurrentWeather(): Promise<WeatherData | null> {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${ASSISI_LAT}&longitude=${ASSISI_LNG}&current_weather=true`;
        const response = await fetch(url);

        if (!response.ok) {
            throw new Error(`Weather API Error: ${response.statusText}`);
        }

        const data = await response.json();
        const current = data.current_weather;

        // Map WMO codes to conditions
        // https://open-meteo.com/en/docs
        let condition = 'Cloudy'; // Default
        const code = current.weathercode;

        if (code === 0) condition = 'Sunny';
        else if (code >= 1 && code <= 3) condition = 'Partly Cloudy';
        else if (code >= 45 && code <= 48) condition = 'Foggy';
        else if (code >= 51 && code <= 67) condition = 'Rainy';
        else if (code >= 71 && code <= 77) condition = 'Snowy';
        else if (code >= 95) condition = 'Stormy';

        return {
            temperature: current.temperature,
            condition: condition,
            is_day: current.is_day === 1,
            windspeed: current.windspeed
        };

    } catch (error) {
        console.error('Open-Meteo Fetch Error:', error);
        return null;
    }
}

export interface ForecastData {
    daily: {
        time: string[];
        temperature_2m_max: number[];
        temperature_2m_min: number[];
    };
}

export async function getWeatherForecast(): Promise<ForecastData | null> {
    try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${ASSISI_LAT}&longitude=${ASSISI_LNG}&daily=temperature_2m_max,temperature_2m_min&timezone=auto`;
        const response = await fetch(url);
        if (!response.ok) return null;
        return await response.json();
    } catch (e) {
        console.error("Forecast Error", e);
        return null; // Fail silently
    }
}
