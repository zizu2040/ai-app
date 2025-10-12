import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";
import { anthropic } from "@ai-sdk/anthropic";

export async function POST(req: Request) {
  try {
    const { provider = "anthropic", task = "ui", prompt = "" } = await req.json();
    
    if (!prompt || prompt.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Prompt is required" }), 
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const system =
      task === "ui"
        ? "You are an expert iOS developer. Return only SwiftUI code with imports and a PreviewProvider."
        : "You are a helpful assistant. Keep answers short and clear.";

    const model =
      provider === "anthropic"
        ? anthropic("claude-3-5-sonnet-20241022")
        : openai("gpt-4o-mini");

    const result = await streamText({
      model,
      system,
      prompt,
      maxOutputTokens: 1000,  // ✅ استخدم هذا
    });

    return result.toDataStreamResponse();
  } catch (error) {
    console.error("Error in POST handler:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }), 
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
}

