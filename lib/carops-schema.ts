/**
 * Response schema for Gemini `generationConfig.responseSchema`
 * (JSON mode). Keeps CarOps output shape aligned with `types/carops`.
 */
import { SchemaType, type ObjectSchema, type Schema } from "@google/generative-ai";

const nullableString: Schema = {
  type: SchemaType.STRING,
  nullable: true,
};

export const CAROPS_GEMINI_RESPONSE_SCHEMA: ObjectSchema = {
  type: SchemaType.OBJECT,
  properties: {
    action_type: {
      type: SchemaType.STRING,
      format: "enum",
      enum: [
        "respond_in_chat",
        "ask_clarifying_question",
        "propose_mechanic_call",
        "prepare_mechanic_call",
        "urgent_escalation",
        "human_handoff",
      ],
    },
    needs_user_approval: { type: SchemaType.BOOLEAN },
    message: {
      type: SchemaType.STRING,
      description:
        "User-facing chat text. Concise, calm, competent. No markdown.",
    },
    clarifying_question: {
      type: SchemaType.STRING,
      nullable: true,
      description:
        "Single focused follow-up when action_type is ask_clarifying_question; otherwise null.",
    },
    mechanic_call_payload: {
      type: SchemaType.OBJECT,
      properties: {
        issue_summary: nullableString,
        vehicle_details: nullableString,
        location_preference: nullableString,
        time_window: nullableString,
        budget_cap: nullableString,
        preferred_mechanic: nullableString,
        approval_explicit: { type: SchemaType.BOOLEAN },
        authorization_red_lines: nullableString,
      },
      required: [
        "issue_summary",
        "vehicle_details",
        "location_preference",
        "time_window",
        "budget_cap",
        "preferred_mechanic",
        "approval_explicit",
        "authorization_red_lines",
      ],
    },
    escalation_reason: {
      type: SchemaType.STRING,
      nullable: true,
      description:
        "Brief reason when action_type is urgent_escalation; else null.",
    },
    handoff_reason: {
      type: SchemaType.STRING,
      nullable: true,
      description: "Brief reason when action_type is human_handoff; else null.",
    },
  },
  required: [
    "action_type",
    "needs_user_approval",
    "message",
    "clarifying_question",
    "mechanic_call_payload",
    "escalation_reason",
    "handoff_reason",
  ],
};
