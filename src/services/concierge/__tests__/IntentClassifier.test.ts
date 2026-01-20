import { classifyIntentFallback, type IntentType } from '../IntentClassifier';

describe('IntentClassifier', () => {
    describe('classifyIntentFallback (regex-based)', () => {
        const testCases: { input: string; expected: IntentType }[] = [
            // Audio Guide
            { input: 'I want to listen to an audio guide', expected: 'audio_guide' },
            { input: 'Raccontami la storia della basilica', expected: 'audio_guide' },
            { input: 'Play audio tour please', expected: 'audio_guide' },

            // Crowd Prediction
            { input: 'When is the best time to visit?', expected: 'crowd_prediction' },
            { input: 'Is there a wait at the basilica?', expected: 'crowd_prediction' },
            { input: "Quanta gente c'è adesso?", expected: 'crowd_prediction' },
            { input: 'Crowd levels today?', expected: 'crowd_prediction' },

            // Restaurant
            { input: 'Where can I eat nearby?', expected: 'restaurant' },
            { input: 'Best pizza in Assisi', expected: 'restaurant' },
            { input: 'Trattoria recommendations', expected: 'restaurant' },
            { input: 'Je cherche un restaurant', expected: 'restaurant' },

            // Experience
            { input: 'I want to book a tour', expected: 'experience' },
            { input: 'Prenota un workshop di ceramica', expected: 'experience' },
            { input: 'Buy tickets for the museum', expected: 'experience' },

            // General Search (fallback)
            { input: 'Tell me about Saint Francis', expected: 'general_search' },
            { input: 'What is the history of this church?', expected: 'general_search' },
            { input: 'How do I get to the town center?', expected: 'general_search' },
        ];

        testCases.forEach(({ input, expected }) => {
            it(`should classify "${input.substring(0, 30)}..." as ${expected}`, () => {
                const result = classifyIntentFallback(input);
                expect(result).toBe(expected);
            });
        });

        it('should handle empty string gracefully', () => {
            const result = classifyIntentFallback('');
            expect(result).toBe('general_search');
        });

        it('should handle mixed-case input', () => {
            const result = classifyIntentFallback('RESTAURANT recommendations');
            expect(result).toBe('restaurant');
        });
    });
});
