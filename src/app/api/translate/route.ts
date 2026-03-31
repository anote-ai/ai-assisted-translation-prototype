import Anthropic from "@anthropic-ai/sdk";
import { NextRequest } from "next/server";

const client = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

export async function POST(req: NextRequest) {
  const { text, targetLanguage, sourceLanguage } = await req.json();

  if (!text || !targetLanguage) {
    return new Response(JSON.stringify({ error: "Missing required fields" }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const systemPrompt = `You are a professional conference interpreter providing real-time translation for the International Drug Enforcement Conference. Your translations must be:
- Accurate and faithful to the original meaning
- Natural and fluent in the target language
- Preserving technical, legal, and law enforcement terminology
- Maintaining the same tone and formality level as the source
${sourceLanguage ? `Source language: ${sourceLanguage}` : "Auto-detect the source language."}
Target language: ${targetLanguage}

Return ONLY the translated text. No explanations, no notes, no alternatives. Just the direct translation.`;

  const stream = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 2048,
    stream: true,
    system: systemPrompt,
    messages: [
      {
        role: "user",
        content: text,
      },
    ],
  });

  const encoder = new TextEncoder();
  const readable = new ReadableStream({
    async start(controller) {
      try {
        for await (const event of stream) {
          if (
            event.type === "content_block_delta" &&
            event.delta.type === "text_delta"
          ) {
            const data = JSON.stringify({ text: event.delta.text });
            controller.enqueue(encoder.encode(`data: ${data}\n\n`));
          }
        }
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
      } catch (err) {
        const errData = JSON.stringify({
          error: err instanceof Error ? err.message : "Translation failed",
        });
        controller.enqueue(encoder.encode(`data: ${errData}\n\n`));
      } finally {
        controller.close();
      }
    },
  });

  return new Response(readable, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "X-Accel-Buffering": "no",
    },
  });
}
