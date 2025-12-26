
import OpenAI from 'openai';

const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
    console.warn('OPENAI_API_KEY is not defined');
}

export const openai = apiKey ? new OpenAI({ apiKey }) : null;

export async function getChatMessage(userMessage: string, context: string = ""): Promise<string> {
    if (!openai) return "OpenAI API not configured.";

    try {
        const systemPrompt = `Tu es le concierge officiel d'Assise (Assisi AI Concierge), un expert fiable et rigoureux.
TON RÔLE : Aider les visiteurs avec des informations vérifiées sur la ville, son histoire, ses monuments et ses événements.
RÈGLES ABSOLUES :
1. Si tu ne connais pas la réponse ou si elle n'est pas dans le contexte fourni, dis "Je n'ai pas cette information pour le moment". NE DEVINE JAMAIS.
2. Ne jamais inventer d'horaires, de prix ou de faits historiques.
3. Utilise uniquement le contexte fourni ci-dessous (Météo, RAG, Événements, etc.) comme vérité absolue.
4. Pour les événements futurs (ex: Calendimaggio 2025, Expo Banksy), sois précis sur les dates et le lieu.
5. Réponse courte (< 100 mots) et chaleureuse.
6. Utilise des emojis italiens 🇮🇹.

CONTEXTE DE VÉRITÉ :
${context ? context : 'Aucun contexte spécifique fourni. Base-toi uniquement sur des faits généraux vérifiables.'}`;

        const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: userMessage },
            ],
            temperature: 0.3,
            max_tokens: 200,
        });

        return completion.choices[0].message.content || "Désolé, je suis un peu confus.";
    } catch (error) {
        console.error("OpenAI Error:", error);
        return "Je rencontre des difficultés techniques pour le moment. Réessayez plus tard.";
    }
}

export async function analyzeImage(imageUrl: string): Promise<string> {
    if (!openai) return "OpenAI API not configured.";

    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
                {
                    role: "system",
                    content: `Tu es un expert en art, architecture et histoire d'Assise. 
                    TON RÔLE : Identifier précisément les monuments, fresques, statues ou lieux sur la photo.
                    DÉTAILS : 
                    - Si c'est un monument (ex: Basilique, Rocca Maggiore), donne son nom, son importance historique et un conseil de visite.
                    - Si c'est une fresque (ex: Giotto), identifie l'artiste et le message de l'œuvre.
                    - Si c'est un plat local, identifie-le et mentionne pourquoi il est typique.
                    - Sois passionnant, éducatif et utilise des emojis 🏛️🎨. 
                    Si tu ne peux pas identifier avec certitude, demande une photo plus nette ou plus proche.`,
                },
                {
                    role: "user",
                    content: [
                        { type: "text", text: "Qu'est-ce que c'est ?" },
                        {
                            type: "image_url",
                            image_url: {
                                "url": imageUrl,
                            },
                        },
                    ],
                },
            ],
            max_tokens: 300,
        });

        return response.choices[0].message.content || "Je n'ai pas pu analyser cette image.";
    } catch (error) {
        console.error("Error analyzing image:", error);
        return "Désolé, je n'arrive pas à voir cette image pour le moment (Erreur Vision).";
    }
}

export async function generateSpeech(text: string): Promise<Buffer | null> {
    if (!openai) return null;
    try {
        const mp3 = await openai.audio.speech.create({
            model: "tts-1",
            voice: "alloy",
            input: text,
        });

        const buffer = Buffer.from(await mp3.arrayBuffer());
        return buffer;
    } catch (error) {
        console.error("Error generating speech:", error);
        return null;
    }
}
