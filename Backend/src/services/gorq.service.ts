import Groq from "groq-sdk";
import "dotenv/config";

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY || "",
});

export async function generateAiResponse(prompt: string) {
  const completion = await groq.chat.completions.create({
    model: "openai/gpt-oss-120b", // or another active Groq chat model ID
    messages: [
      {
        role: "user",
        content: prompt,
      },
    ],
  });

  return completion.choices[0]?.message?.content ?? "";
}