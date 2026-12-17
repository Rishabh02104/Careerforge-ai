import Groq from "groq-sdk";

// This module is imported only by the API route and task-specific server actions.
export async function generateAIResponse(prompt: string, json = false): Promise<string> {
  const apiKey = process.env.GROQ_API_KEY || Reflect.get(process.env, "NEXT_PUBLIC_GROQ_API_KEY");
  if (!apiKey) throw new Error("AI_NOT_CONFIGURED");
  if (prompt.length > 32000) throw new Error("AI request unavailable");
  const groq = new Groq({ apiKey, timeout: 18000, maxRetries: 0 });
  const completion = await groq.chat.completions.create({
    messages: [{ role: "user", content: prompt }],
    model: process.env.GROQ_MODEL || "openai/gpt-oss-20b",
    ...(json ? {response_format: {type: "json_object" as const}, reasoning_effort: "low" as const} : {}),
    max_tokens: 2048,
  });
  const text = completion.choices[0]?.message?.content?.trim();
  if (!text) throw new Error("Empty AI response");
  return text;
}
