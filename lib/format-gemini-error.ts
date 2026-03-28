import { GoogleGenerativeAIFetchError } from "@google/generative-ai";

const QUOTA_USER_MESSAGE =
  "Gemini API quota or rate limit was hit. Check usage and limits at https://aistudio.google.com/apikey — if you use Google Cloud, open Billing and APIs & Services → quotas for the Generative Language API. You can set GEMINI_MODEL to another model in .env.local (limits differ per model), enable billing, or wait and retry.";

function looksLikeQuota(message: string, status?: number): boolean {
  const lower = message.toLowerCase();
  return (
    status === 429 ||
    lower.includes("quota") ||
    lower.includes("resource_exhausted") ||
    lower.includes("rate limit") ||
    lower.includes("exceeded your") ||
    lower.includes("billing")
  );
}

/** Maps SDK/network errors to a short string for the chat UI. */
export function formatGeminiError(error: unknown): string {
  if (error instanceof GoogleGenerativeAIFetchError) {
    const raw = error.message ?? "";
    if (looksLikeQuota(raw, error.status)) {
      return QUOTA_USER_MESSAGE;
    }
    return raw;
  }
  if (error instanceof Error) {
    if (looksLikeQuota(error.message)) {
      return QUOTA_USER_MESSAGE;
    }
    return error.message;
  }
  return "Unknown error";
}
