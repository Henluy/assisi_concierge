import { IntentDispatcher } from "../IntentDispatcher";

jest.mock("@/lib/openai", () => ({
  getChatMessage: jest.fn().mockResolvedValue("mock"),
  generateSpeech: jest.fn().mockResolvedValue(Buffer.from("audio")),
}));

jest.mock("@/lib/embeddings", () => ({
  searchKnowledge: jest.fn().mockResolvedValue([]),
}));

jest.mock("@/lib/google-places", () => ({
  searchPlaces: jest.fn().mockResolvedValue([]),
}));

jest.mock("@/lib/perplexity", () => ({
  searchWebRealtime: jest.fn().mockResolvedValue(null),
}));

jest.mock("@/lib/weather", () => ({
  getCurrentWeather: jest.fn().mockResolvedValue(null),
  getWeatherForecast: jest.fn().mockResolvedValue(null),
}));

const classifyIntentMock = jest.fn();
jest.mock("../IntentClassifier", () => {
  const actual = jest.requireActual("../IntentClassifier");
  return {
    ...actual,
    classifyIntent: (text: string) => classifyIntentMock(text),
  };
});

describe("IntentDispatcher.getHandlerAsync", () => {
  const dispatcher = new IntentDispatcher();

  beforeEach(() => classifyIntentMock.mockReset());

  it("uses the cheap regex path when it matches a specific intent", async () => {
    const handler = await dispatcher.getHandlerAsync("Dove mangiare stasera?");
    expect(handler.constructor.name).toBe("RestaurantHandler");
    expect(classifyIntentMock).not.toHaveBeenCalled();
  });

  it("skips the LLM call for short ambiguous messages", async () => {
    const handler = await dispatcher.getHandlerAsync("hello");
    expect(handler.constructor.name).toBe("RealtimeSearchHandler");
    expect(classifyIntentMock).not.toHaveBeenCalled();
  });

  it("calls the LLM classifier when the regex falls back AND the message is long enough", async () => {
    classifyIntentMock.mockResolvedValueOnce("restaurant");
    const handler = await dispatcher.getHandlerAsync(
      "I would really love a deep recommendation about Umbrian cuisine and wines",
    );
    expect(classifyIntentMock).toHaveBeenCalledTimes(1);
    expect(handler.constructor.name).toBe("RestaurantHandler");
  });

  it("falls back to RealtimeSearchHandler if the LLM classifier throws", async () => {
    classifyIntentMock.mockRejectedValueOnce(new Error("OpenAI down"));
    const handler = await dispatcher.getHandlerAsync(
      "Tell me about Saint Francis and the basilicas of medieval Italy",
    );
    expect(handler.constructor.name).toBe("RealtimeSearchHandler");
  });
});
