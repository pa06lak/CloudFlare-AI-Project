// src/agent/TripAgent.ts
import { Agent, callable } from "agents";

type TripPreference = {
  budget: "low" | "medium" | "high" | null;
  climate: "warm" | "cold" | "mild" | null;
  activities: string[]; // e.g. ["hiking", "museums"]
};

type TripState = {
  userName?: string;
  preferences: TripPreference;
  conversationHistory: { role: "user" | "assistant"; content: string }[];
};

export interface Env {
  AI: Ai; // from wrangler.jsonc "ai" binding
}

export class TripAgent extends Agent<Env, TripState> {
  private ensureState(): TripState {
    const state = this.state;

    // If state is already shaped correctly, reuse it
    if (state?.preferences && state.conversationHistory) {
      return state;
    }

    const initialized: TripState = {
      userName: state?.userName,
      preferences: state?.preferences ?? {
        budget: null,
        climate: null,
        activities: [],
      },
      conversationHistory: state?.conversationHistory ?? [],
    };

    this.setState(initialized);
    return initialized;
  }

  onStart() {
    // Always start with a fully shaped state so we can safely read/write history
    this.ensureState();
  }

  @callable()
  async chat(userMessage: string) {
    // Update history with user message
    const state = this.ensureState();
    state.conversationHistory.push({ role: "user", content: userMessage });

    // Build a prompt using memory
    const preferenceSummary = JSON.stringify(state.preferences);
    const historyText = state.conversationHistory
      .slice(-6)
      .map((m) => `${m.role.toUpperCase()}: ${m.content}`)
      .join("\n");

    const messages = [
      {
        role: "system" as const,
        content:
          "You are TripSage, an AI travel buddy. " +
          "Use the stored preferences and conversation history to give personalised travel suggestions. " +
          "Explicitly ask lightweight questions if info is missing (budget, climate, activities).",
      },
      {
        role: "user" as const,
        content:
          `User preferences so far: ${preferenceSummary}\n` +
          `Recent conversation:\n${historyText}\n\n` +
          `New message: ${userMessage}`,
      },
    ];

    const { response } = (await this.env.AI.run(
      "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
      { messages }
    )) as { response: string };

    // Save assistant reply into history (memory)
    state.conversationHistory.push({ role: "assistant", content: response as string });
    this.setState(state);

    return response;
  }

  @callable()
  async updatePreferences(
    budget: TripPreference["budget"],
    climate: TripPreference["climate"],
    activities: string[]
  ) {
    const state = this.ensureState();
    state.preferences = { budget, climate, activities };
    this.setState(state);
    return "Preferences updated!";
  }
}
