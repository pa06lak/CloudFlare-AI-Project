import { TripAgent, type Env as AgentEnv } from "./agent/TripAgent";

interface Env extends AgentEnv {
  ASSETS: Fetcher;
}

export default {
  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/chat" && request.method === "POST") {
      const { message } = await request.json<{ message: string }>();

      const agent = new TripAgent(ctx, env);

      const reply = await agent.chat(message);

      return Response.json({ reply });
    }

    // Serve static assets from /public
    const assetResponse = await env.ASSETS.fetch(request);
    if (assetResponse.status !== 404) {
      return assetResponse;
    }

    return new Response("Not Found", { status: 404 });
  }
};
