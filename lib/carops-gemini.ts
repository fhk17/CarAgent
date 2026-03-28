import { GoogleGenerativeAI } from "@google/generative-ai";
import type { Content } from "@google/generative-ai";
import type { CarOpsResponse } from "@/types/carops";
import { CAROPS_GEMINI_RESPONSE_SCHEMA } from "./carops-schema";
import { CAROPS_SYSTEM_PROMPT } from "./carops-system-prompt";

function getClient(): GoogleGenerativeAI {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("GEMINI_API_KEY is not set");
  }
  return new GoogleGenerativeAI(key);
}

export type ChatTurn = { role: string; content: string };

export async function runCarOps(messages: ChatTurn[]): Promise<CarOpsResponse> {
  const genAI = getClient();
  const modelName = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

  const model = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: CAROPS_SYSTEM_PROMPT,
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: CAROPS_GEMINI_RESPONSE_SCHEMA,
    },
  });

  const contents: Content[] = messages.map((m) => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: m.content }],
  }));

  const result = await model.generateContent({ contents });
  const text = result.response.text();
  if (!text) {
    throw new Error("Empty response from model");
  }

  return JSON.parse(text) as CarOpsResponse;
}
