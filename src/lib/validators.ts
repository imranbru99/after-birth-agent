import { MOOD_MAX, MOOD_MIN, SLEEP_MAX } from "@/lib/constants";
import { noteHasCrisisPhrase } from "@/lib/crisis";
import { isFutureDay, parseDay } from "@/lib/format";

export type LogInput = {
  moodScore: number;
  sleepHours: number;
  loggedOn: Date;
  note: string;
};

export function parseSleep(raw: string) {
  const text = raw.trim();
  if (!/^\d{1,2}(\.\d)?$/.test(text)) return null;
  const value = Math.round(Number(text) * 10) / 10;
  if (!Number.isFinite(value) || value < 0 || value > SLEEP_MAX) return null;
  return value;
}

export function parseMood(raw: string) {
  if (!/^\d{1,2}$/.test(raw.trim())) return null;
  const value = Number(raw.trim());
  if (!Number.isInteger(value) || value < MOOD_MIN || value > MOOD_MAX) return null;
  return value;
}

export function parseLog(formData: FormData): { ok: true; data: LogInput } | { ok: false; error: string } | { ok: false; crisis: true } {
  const rawNote = String(formData.get("note") || "");
  if (noteHasCrisisPhrase(rawNote)) return { ok: false, crisis: true };

  const moodScore = parseMood(String(formData.get("moodScore") || ""));
  const sleepHours = parseSleep(String(formData.get("sleepHours") || ""));
  const loggedOn = parseDay(String(formData.get("loggedOn") || ""));
  const note = cleanText(formData.get("note"), 500);

  if (moodScore == null) return { ok: false, error: "Enter a mood score from 0 to 10." };
  if (sleepHours == null) {
    return { ok: false, error: "Enter sleep hours from 0.0 to 24.0, with at most one decimal. That bound is a form limit." };
  }
  if (!loggedOn) return { ok: false, error: "Enter the calendar day of the log." };
  if (isFutureDay(loggedOn)) return { ok: false, error: "The log date cannot be later than today." };
  if (loggedOn.getUTCFullYear() < 2000) return { ok: false, error: "Fourth Week keeps log dates from 2000 onward." };
  return { ok: true, data: { moodScore, sleepHours, loggedOn, note } };
}

export function cleanEmail(value: FormDataEntryValue | null) {
  return String(value || "").trim().toLowerCase();
}

export function validEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 160;
}

export function cleanText(value: FormDataEntryValue | null, max: number) {
  return String(value || "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function cleanBody(value: FormDataEntryValue | null, max: number) {
  return String(value || "").replace(/\r\n/g, "\n").trim().slice(0, max);
}

export function slugify(value: string) {
  const slug = value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return slug || "note";
}

const NEXT_ROOTS = [
  "/dashboard",
  "/count-from",
  "/logs",
  "/days",
  "/calendar",
  "/export",
  "/guide",
  "/notifications",
  "/profile",
  "/settings",
  "/admin",
];

export function safeNext(value: FormDataEntryValue | string | null) {
  if (typeof value !== "string") return "/dashboard";
  if (!value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("://")) {
    return "/dashboard";
  }
  const path = value.split("?")[0];
  if (NEXT_ROOTS.some((root) => path === root || path.startsWith(`${root}/`))) return path;
  return "/dashboard";
}
