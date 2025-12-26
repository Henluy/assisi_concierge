export const PERPLEXITY_API_URL = 'https://api.perplexity.ai/chat/completions';

export interface PerplexityResponse {
    text: string;
    citations: string[];
}

export async function searchWebRealtime(query: string, language: string = 'fr'): Promise<PerplexityResponse | null> {
    const apiKey = process.env.PERPLEXITY_API_KEY;
    if (!apiKey) {
        console.warn('PERPLEXITY_API_KEY is not defined');
        return null;
    }

    try {
        const response = await fetch(PERPLEXITY_API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
                'Accept': 'application/json',
            },
            body: JSON.stringify({
                model: 'sonar', // Online model with citations
                messages: [
                    {
                        role: 'system',
                        content: `You are Assisi AI Concierge, a strict and factual assistant.
                        YOUR GOAL: Provide 100% verified information about Assisi and surroundings.
                        Language: ${language}.
                        CRITICAL RULES:
                        1. NO HALLUCINATION. If you cannot find a verified source, say "Information unavailable".
                        2. Do not speculate or make up details.
                        3. Prioritize official websites (museums, city council, transport).
                        4. Be concise and direct.`
                    },
                    {
                        role: 'user',
                        content: query
                    }
                ],
                temperature: 0.2, // Low temperature for factual accuracy
                max_tokens: 500
            })
        });

        if (!response.ok) {
            console.error(`Perplexity API Error: ${response.status} ${response.statusText}`);
            return null;
        }

        const data = await response.json();
        return {
            text: data.choices[0]?.message?.content || "Désolé, information indisponible.",
            citations: data.citations || []
        };

    } catch (error) {
        console.error('Perplexity Fetch Error:', error);
        return null;
    }
}
