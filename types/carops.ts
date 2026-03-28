/** CarOps agent output — must stay in sync with `CAROPS_GEMINI_RESPONSE_SCHEMA` in lib/carops-schema.ts */

export type CarOpsActionType =
  | "respond_in_chat"
  | "ask_clarifying_question"
  | "propose_mechanic_call"
  | "prepare_mechanic_call"
  | "urgent_escalation"
  | "human_handoff";

/**
 * When action_type is not prepare_mechanic_call, set all fields to null and approval_explicit to false.
 * When preparing a call, fill known facts; use null only for unknown optional fields.
 */
export interface MechanicCallPayload {
  issue_summary: string | null;
  vehicle_details: string | null;
  location_preference: string | null;
  time_window: string | null;
  budget_cap: string | null;
  preferred_mechanic: string | null;
  approval_explicit: boolean;
  authorization_red_lines: string | null;
}

export interface CarOpsResponse {
  action_type: CarOpsActionType;
  needs_user_approval: boolean;
  message: string;
  clarifying_question: string | null;
  mechanic_call_payload: MechanicCallPayload;
  escalation_reason: string | null;
  handoff_reason: string | null;
}
