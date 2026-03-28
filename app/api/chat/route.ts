import { NextResponse } from "next/server";
import { formatGeminiError } from "@/lib/format-gemini-error";
import { runCarOps, type ChatTurn } from "@/lib/carops-gemini";

function isMessageArray(value: unknown): value is ChatTurn[] {
  if (!Array.isArray(value)) return false;
  return value.every(
    (m) =>
      m &&
      typeof m === "object" &&
      "role" in m &&
      typeof (m as { role: unknown }).role === "string" &&
      "content" in m &&
      typeof (m as { content: unknown }).content === "string"
  );
}

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json();
    if (!body || typeof body !== "object" || !("messages" in body)) {
      return NextResponse.json(
        { error: "Request body must include messages." },
        { status: 400 }
      );
    }
    const { messages } = body as { messages: unknown };
    if (!isMessageArray(messages)) {
      return NextResponse.json(
        { error: "messages must be an array of { role, content } objects." },
        { status: 400 }
      );
    }

    if (!process.env.GEMINI_API_KEY) {
      return NextResponse.json(
        {
          error:
            "Server is not configured: set GEMINI_API_KEY in the environment.",
        },
        { status: 503 }
      );
    }

    const carops = await runCarOps(messages);
    return NextResponse.json({ carops });
  } catch (e) {
    console.error("[api/chat]", e);
    const message = formatGeminiError(e);
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
