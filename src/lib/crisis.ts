import { CRISIS_PHRASES } from "@/lib/constants";

export function noteHasCrisisPhrase(value: string) {
  const folded = value.toLowerCase().replace(/\s+/g, " ");
  return CRISIS_PHRASES.some((phrase) => folded.includes(phrase));
}
