import { streamText, convertToResponse } from "ai/rsc";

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

  const stream = await streamText({
    model,
    system,
    prompt,
    maxTokens: 1000,
  });

  // استبدلنا toAIStreamResponse بـ convertToResponse (الصيغة الجديدة للـ SDK)
  return convertToResponse(stream);
}

