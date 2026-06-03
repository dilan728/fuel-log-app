import Anthropic from "@anthropic-ai/sdk";
import { NextRequest, NextResponse } from "next/server";

const client = new Anthropic();

export async function POST(req: NextRequest) {
  const { input } = await req.json();

  if (!input?.trim()) {
    return NextResponse.json({ error: "No input provided" }, { status: 400 });
  }

  const message = await client.messages.create({
    model: "claude-opus-4-5",
    max_tokens: 256,
    system: `You are a nutrition estimator. When given a food description, respond with ONLY a JSON object (no markdown, no explanation) in this exact format:
{
  "name": "clean display name for the food",
  "calories": <number>,
  "protein": <number in grams>
}
Estimate reasonable average values. If multiple foods are mentioned, sum them up into one object.`,
    messages: [{ role: "user", content: input }],
  });

  const text =
    message.content[0].type === "text" ? message.content[0].text : "";

  try {
    const nutrition = JSON.parse(text);
    return NextResponse.json(nutrition);
  } catch {
    return NextResponse.json(
      { error: "Failed to parse nutrition data" },
      { status: 500 }
    );
  }
}
