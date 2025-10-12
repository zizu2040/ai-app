import { NextResponse } from "next/server";
import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";
import { anthropic } from "@ai-sdk/anthropic";

export async function POST(req: Request) {
  const { provider = "anthropic", task = "ui", prompt = "" } = await req.json();

  const system =
    task === "ui"
      ? "You are an expert iOS developer. Return only SwiftUI code with imports and a PreviewProvider."
      : "You are a helpful assistant. Keep answers short and clear.";

  const model =
    provider === "anthropic"
      ? anthropic("claude-3-5-sonnet-20240620")
      : openai("gpt-4o-mini");

  const { toAIStreamResponse } = await streamText({
    model,
    system,
    prompt,
    maxTokens: 1000,
  });

  return toAIStreamResponse();
}

