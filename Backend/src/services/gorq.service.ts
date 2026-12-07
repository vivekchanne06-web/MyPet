import Groq from "groq-sdk";
export async function generateAiResponse(
  prompt: string,
  system = "Answer the user's question.",
  json = false
) {
  const groq = new Groq({
    apiKey: process.env.GROQ_API_KEY,
    timeout: 15000,
    maxRetries: 0,
  });
  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || "openai/gpt-oss-120b",
    messages: [
      { role: "system", content: system },
      { role: "user", content: prompt },
    ],
    ...(json ? { response_format: { type: "json_object" as const } } : {}),
  });
  return completion.choices[0]?.message?.content ?? "";
}
