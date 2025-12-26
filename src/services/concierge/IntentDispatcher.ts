import { IntentHandler } from './types';
import { AudioGuideHandler } from './handlers/AudioGuideHandler';
import { CrowdPredictionHandler } from './handlers/CrowdPredictionHandler';
import { RestaurantHandler } from './handlers/RestaurantHandler';
import { ExperienceHandler } from './handlers/ExperienceHandler';
import { RealtimeSearchHandler } from './handlers/RealtimeSearchHandler';

export class IntentDispatcher {
    private handlers: IntentHandler[];
    private fallbackHandler: IntentHandler;

    constructor() {
        this.handlers = [
            new AudioGuideHandler(),
            new CrowdPredictionHandler(),
            new RestaurantHandler(),
            new ExperienceHandler(),
        ];
        this.fallbackHandler = new RealtimeSearchHandler();
    }

    getHandler(text: string): IntentHandler {
        for (const handler of this.handlers) {
            if (handler.canHandle(text)) {
                return handler;
            }
        }
        return this.fallbackHandler;
    }
}
