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

  const result = await streamText({
    model,
    system,
    prompt,
    maxOutputTokens: 1000,
  });

  const response = result.toDataStreamResponse();

  // ✅ إضافة CORS headers
  response.headers.set('Access-Control-Allow-Origin', '*');
  response.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS');
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type');

  return response;
}

// ✅ Handle OPTIONS request (مهم للـ preflight)
export async function OPTIONS(req: Request) {
  return new Response(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}