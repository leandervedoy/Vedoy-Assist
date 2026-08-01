import { describe, expect, it } from "vitest";
import { bookingSchema, checkBookingRateLimit, createBookingReference, validateBookingDate } from "@/lib/bookings";

const valid = {
  service: "online" as const,
  name: "Kari Nordmann",
  email: "kari@example.com",
  phone: "+47 900 00 000",
  preferredDate: "2026-08-20",
  timeWindow: "day" as const,
  problem: "Jeg trenger hjelp med skriveren min.",
  locale: "nb" as const,
  consent: true as const,
};

describe("booking validation", () => {
  it("accepts a complete online request", () => expect(bookingSchema.parse(valid).service).toBe("online"));
  it("accepts an optional employee preference", () => expect(bookingSchema.parse({ ...valid, staffMemberId: "33e78b89-a034-4a01-9be1-52bb855078d7" }).staffMemberId).toBeTruthy());
  it("rejects an invalid employee id", () => expect(() => bookingSchema.parse({ ...valid, staffMemberId: "not-an-id" })).toThrow());
  it("requires an address for a home visit", () => expect(() => bookingSchema.parse({ ...valid, service: "home", address: "" })).toThrow());
  it("requires a meeting place for public help", () => expect(() => bookingSchema.parse({ ...valid, service: "public" })).toThrow());
  it("accepts dates within six months", () => expect(validateBookingDate("2026-08-20", new Date("2026-08-01T10:00:00Z"))).toBe(true));
  it("rejects past dates", () => expect(validateBookingDate("2026-07-31", new Date("2026-08-01T10:00:00Z"))).toBe(false));
  it("creates customer-friendly references", () => expect(createBookingReference(new Date("2026-08-01T10:00:00Z"))).toMatch(/^VA-20260801-[A-F0-9]{6}$/));
  it("limits repeated requests", () => { const key = `booking-${Math.random()}`; expect(checkBookingRateLimit(key, 1, 1, 100)).toBe(true); expect(checkBookingRateLimit(key, 2, 1, 100)).toBe(false); });
});
