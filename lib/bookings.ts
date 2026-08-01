import { z } from "zod";

export const bookingServices = ["online", "phone", "home", "public"] as const;
export const bookingTimeWindows = ["morning", "day", "evening"] as const;
export const bookingStatuses = ["requested", "proposed", "confirmed", "completed", "cancelled"] as const;

export const bookingSchema = z.object({
  service: z.enum(bookingServices),
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(160),
  phone: z.string().trim().min(6).max(30).regex(/^[+\d\s()\-]+$/),
  preferredDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  staffMemberId: z.string().uuid().optional(),
  timeWindow: z.enum(bookingTimeWindows),
  address: z.string().trim().max(220).optional().default(""),
  meetingPlace: z.enum(["library", "cafe", "decide_later"]).optional(),
  problem: z.string().trim().min(10).max(1500),
  locale: z.enum(["nb", "en"]).default("nb"),
  consent: z.literal(true),
}).superRefine((value, context) => {
  if (value.service === "home" && value.address.length < 5) {
    context.addIssue({ code: "custom", path: ["address"], message: "Adresse er påkrevd for hjemmebesøk." });
  }
  if (value.service === "public" && !value.meetingPlace) {
    context.addIssue({ code: "custom", path: ["meetingPlace"], message: "Velg ønsket møtested." });
  }
});

export type BookingInput = z.infer<typeof bookingSchema>;
export type BookingStatus = (typeof bookingStatuses)[number];

export function validateBookingDate(date: string, now = new Date()) {
  const requested = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(requested.getTime())) return false;
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const latest = new Date(today);
  latest.setUTCMonth(latest.getUTCMonth() + 6);
  return requested >= today && requested <= latest;
}

export function createBookingReference(now = new Date()) {
  const date = now.toISOString().slice(0, 10).replaceAll("-", "");
  const suffix = crypto.randomUUID().replaceAll("-", "").slice(0, 6).toUpperCase();
  return `VA-${date}-${suffix}`;
}

const rateLimits = new Map<string, { count: number; resetAt: number }>();

export function checkBookingRateLimit(key: string, now = Date.now(), limit = 5, windowMs = 60 * 60 * 1000) {
  const current = rateLimits.get(key);
  if (!current || current.resetAt <= now) {
    rateLimits.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  return true;
}
