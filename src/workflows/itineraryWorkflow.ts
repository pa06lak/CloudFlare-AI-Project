import type { Env } from "../agent/TripAgent";

export default {
  async run(env: Env, input: { destinationText: string }) {
    const messages = [
      {
        role: "system",
        content:
          "Turn the following destination description into a 3-day itinerary " +
          "with morning/afternoon/evening activities.",
      },
      { role: "user", content: input.destinationText },
    ];

    const { response } = (await env.AI.run(
      "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
      { messages }
    )) as { response: string };

    return { itinerary: response };
  },
};
