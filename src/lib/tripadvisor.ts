
import axios from 'axios';

const BASE_URL = 'https://api.content.tripadvisor.com/api/v1/location';

export interface TripAdvisorLocation {
    location_id: string;
    name: string;
    rating: string;
    num_reviews: string;
    ranking_data?: {
        ranking_string: string;
    };
    web_url: string;
}

/**
 * Search for a location by text query (e.g. "Restaurant La Lanterna Assisi")
 */
export async function searchTripAdvisorLocation(query: string, category: 'restaurants' | 'hotels' | 'attractions' = 'restaurants'): Promise<string | null> {
    const apiKey = process.env.TRIPADVISOR_API_KEY;
    if (!apiKey) {
        console.warn("TripAdvisor API Key missing");
        return null;
    }

    try {
        const url = `${BASE_URL}/search?key=${apiKey}&searchQuery=${encodeURIComponent(query)}&category=${category}&language=it`;
        const response = await axios.get(url, { headers: { accept: 'application/json' } });

        if (response.data && response.data.data && response.data.data.length > 0) {
            return response.data.data[0].location_id;
        }
    } catch (error) {
        console.error(`TripAdvisor Search Error for "${query}":`, error instanceof Error ? error.message : error);
    }
    return null;
}

/**
 * Get details (rating, reviews) for a specific Location ID
 */
export async function getTripAdvisorDetails(locationId: string): Promise<TripAdvisorLocation | null> {
    const apiKey = process.env.TRIPADVISOR_API_KEY;
    if (!apiKey) return null;

    try {
        const url = `${BASE_URL}/${locationId}/details?key=${apiKey}&language=it&currency=EUR`;
        const response = await axios.get(url, { headers: { accept: 'application/json' } });

        const d = response.data;
        return {
            location_id: d.location_id,
            name: d.name,
            rating: d.rating,
            num_reviews: d.num_reviews,
            ranking_data: d.ranking_data,
            web_url: d.web_url
        };
    } catch (error) {
        console.error(`TripAdvisor Details Error for ID ${locationId}:`, error instanceof Error ? error.message : error);
    }
    return null;
}

/**
 * Convenience: Search and get details in one go
 */
export async function getTripAdvisorData(query: string, category: 'restaurants' | 'hotels' | 'attractions' = 'restaurants'): Promise<TripAdvisorLocation | null> {
    const id = await searchTripAdvisorLocation(query, category);
    if (!id) return null;
    return await getTripAdvisorDetails(id);
}
