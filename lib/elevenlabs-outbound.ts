import type { MechanicCallPayload } from "@/types/carops";

export type ElevenLabsOutboundResult = {
  success: boolean;
  message: string;
  conversationId?: string;
  callSid?: string;
};

/** Flatten CarOps payload into ElevenLabs agent dynamic variables (strings/numbers/bools only). */
export function mechanicPayloadToDynamicVariables(
  payload: MechanicCallPayload
): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {
    approval_explicit: payload.approval_explicit,
  };
  const str = (k: keyof MechanicCallPayload) => {
    const v = payload[k];
    if (v !== null && v !== undefined && typeof v !== "boolean") {
      out[k] = String(v);
    }
  };
  str("issue_summary");
  str("vehicle_details");
  str("location_preference");
  str("time_window");
  str("budget_cap");
  str("preferred_mechanic");
  str("authorization_red_lines");
  return out;
}

function buildFirstMessage(payload: MechanicCallPayload): string {
  const issue = payload.issue_summary?.trim() || "a vehicle service request";
  const vehicle = payload.vehicle_details?.trim();
  const vehicleBit = vehicle ? ` regarding ${vehicle}` : "";
  return (
    `Hello, I'm an automated assistant calling on behalf of a customer${vehicleBit}. ` +
    `They asked me to reach out about: ${issue}. ` +
    `Do you have a moment to discuss availability or next steps?`
  );
}

export async function startElevenLabsTwilioOutbound(params: {
  toNumberE164: string;
  mechanicCallPayload: MechanicCallPayload;
  callRecordingEnabled?: boolean;
}): Promise<ElevenLabsOutboundResult> {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const agentId = process.env.ELEVENLABS_AGENT_ID;
  const agentPhoneNumberId = process.env.ELEVENLABS_AGENT_PHONE_NUMBER_ID;
  if (!apiKey || !agentId || !agentPhoneNumberId) {
    throw new Error(
      "ElevenLabs outbound is not configured. Set ELEVENLABS_API_KEY, ELEVENLABS_AGENT_ID, and ELEVENLABS_AGENT_PHONE_NUMBER_ID."
    );
  }

  const baseUrl =
    process.env.ELEVENLABS_API_BASE_URL?.replace(/\/$/, "") ??
    "https://api.elevenlabs.io";

  const dynamic_variables = mechanicPayloadToDynamicVariables(
    params.mechanicCallPayload
  );

  const body: Record<string, unknown> = {
    agent_id: agentId,
    agent_phone_number_id: agentPhoneNumberId,
    to_number: params.toNumberE164,
    call_recording_enabled: params.callRecordingEnabled ?? true,
    conversation_initiation_client_data: {
      dynamic_variables,
      conversation_config_override: {
        agent: {
          first_message: buildFirstMessage(params.mechanicCallPayload),
        },
      },
    },
  };

  const res = await fetch(`${baseUrl}/v1/convai/twilio/outbound-call`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "xi-api-key": apiKey,
    },
    body: JSON.stringify(body),
  });

  const data = (await res.json()) as Record<string, unknown>;

  if (!res.ok) {
    const detail = data.detail;
    const msg =
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? JSON.stringify(detail)
          : JSON.stringify(data);
    throw new Error(`ElevenLabs: ${res.status} ${msg}`);
  }

  return {
    success: Boolean(data.success),
    message: typeof data.message === "string" ? data.message : "OK",
    conversationId:
      typeof data.conversation_id === "string"
        ? data.conversation_id
        : undefined,
    callSid: typeof data.callSid === "string" ? data.callSid : undefined,
  };
}
