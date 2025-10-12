import { streamText } from "ai";
import { anthropic } from "@ai-sdk/anthropic";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export async function OPTIONS(req: Request) {
  return new Response(null, {
    status: 204,
    headers: corsHeaders
  });
}

export async function POST(req: Request) {
  try {
    const { prompt = "", type = "swiftui" } = await req.json();
    
    if (!prompt || prompt.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: "Prompt is required" }), 
        { 
          status: 400, 
          headers: { 
            ...corsHeaders, 
            "Content-Type": "application/json" 
          } 
        }
      );
    }

    const systemPrompts = {
      swiftui: "You are an expert iOS developer. Generate clean SwiftUI code with imports and PreviewProvider. Return ONLY the code.",
      html: "You are an expert web developer. Generate clean HTML/CSS/JS code. Return ONLY the code.",
      react: "You are an expert React developer. Generate clean React code. Return ONLY the code."
    };

    const result = await streamText({
      model: anthropic("claude-3-5-sonnet-20241022"),
      system: systemPrompts[type as keyof typeof systemPrompts] || systemPrompts.swiftui,
      prompt: prompt,
      maxOutputTokens: 2000,
    });

    const response = result.toTextStreamResponse();
    
    Object.entries(corsHeaders).forEach(([key, value]) => {
      response.headers.set(key, value);
    });

    return response;

  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: "Internal server error" }), 
      { 
        status: 500, 
        headers: { 
          ...corsHeaders, 
          "Content-Type": "application/json" 
        } 
      }
    );
  }
}