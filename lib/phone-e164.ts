/** Loose E.164 check: + then 8–15 digits (ITU-T E.164 max 15 digits total). */
const E164 = /^\+[1-9]\d{7,14}$/;

export function isValidE164(s: string): boolean {
  const t = s.trim();
  return E164.test(t);
}
