import { NextResponse } from "next/server";
import { startElevenLabsTwilioOutbound } from "@/lib/elevenlabs-outbound";
import { isValidE164 } from "@/lib/phone-e164";
import type { MechanicCallPayload } from "@/types/carops";

function isMechanicPayload(x: unknown): x is MechanicCallPayload {
  if (!x || typeof x !== "object") return false;
  const o = x as Record<string, unknown>;
  return o.approval_explicit === true;
}

export async function POST(req: Request) {
  try {
    const body: unknown = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
    }

    const { to_number, approved, mechanic_call_payload } = body as {
      to_number?: unknown;
      approved?: unknown;
      mechanic_call_payload?: unknown;
    };

    if (approved !== true) {
      return NextResponse.json(
        { error: "approved must be true to place a call." },
        { status: 400 }
      );
    }

    if (typeof to_number !== "string" || !isValidE164(to_number)) {
      return NextResponse.json(
        {
          error:
            "to_number must be a valid E.164 phone number (e.g. +15551234567).",
        },
        { status: 400 }
      );
    }

    if (!isMechanicPayload(mechanic_call_payload)) {
      return NextResponse.json(
        {
          error:
            "mechanic_call_payload is required and approval_explicit must be true.",
        },
        { status: 400 }
      );
    }

    if (
      !process.env.ELEVENLABS_API_KEY ||
      !process.env.ELEVENLABS_AGENT_ID ||
      !process.env.ELEVENLABS_AGENT_PHONE_NUMBER_ID
    ) {
      return NextResponse.json(
        {
          error:
            "Outbound calls are not configured. Set ELEVENLABS_API_KEY, ELEVENLABS_AGENT_ID, and ELEVENLABS_AGENT_PHONE_NUMBER_ID.",
        },
        { status: 503 }
      );
    }

    const result = await startElevenLabsTwilioOutbound({
      toNumberE164: to_number.trim(),
      mechanicCallPayload: mechanic_call_payload,
    });

    return NextResponse.json(result);
  } catch (e) {
    console.error("[api/outbound-call]", e);
    const message = e instanceof Error ? e.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
