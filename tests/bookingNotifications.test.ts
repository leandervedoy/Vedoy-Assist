import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/bookings/route";
import { createHumanBooking } from "@/lib/bookingRepository";
import { databaseConfigured } from "@/lib/db";

vi.mock("@/lib/db", () => ({ databaseConfigured: vi.fn() }));
vi.mock("@/lib/bookingRepository", () => ({ createHumanBooking: vi.fn() }));

const fixture = {
  name: "Demo Applicant",
  email: "applicant@example.com",
  phone: "12345678",
  service: "online",
  preferredDate: new Date().toISOString().slice(0, 10),
  timeWindow: "day",
  problem: "Example issue with the computer",
  consent: true,
};

function request() {
  return new Request("http://localhost/api/bookings", {
    method: "POST",
    body: JSON.stringify(fixture),
  });
}

function mockEmail() {
  vi.stubEnv("RESEND_API_KEY", "test-key");
  vi.stubEnv("BOOKING_NOTIFY_EMAIL", "notify@example.com");
  vi.stubEnv("BOOKING_FROM_EMAIL", "sender@example.com");
  const fetchMock = vi.fn<typeof fetch>().mockResolvedValue(new Response(null, { status: 200 }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("booking notifications", () => {
  it("emails only a reference when the request is saved in the database", async () => {
    vi.mocked(databaseConfigured).mockReturnValue(true);
    const fetchMock = mockEmail();

    const response = await POST(request());

    expect(response.ok).toBe(true);
    expect(createHumanBooking).toHaveBeenCalledOnce();
    const { reference } = await response.json();
    const notification = String(fetchMock.mock.calls[0][1]?.body);
    expect(notification).toContain(reference);
    for (const field of [fixture.name, fixture.email, fixture.phone, fixture.problem]) {
      expect(notification).not.toContain(field);
    }
  });

  it("keeps the email-only path usable when a database is not configured", async () => {
    vi.mocked(databaseConfigured).mockReturnValue(false);
    const fetchMock = mockEmail();

    const response = await POST(request());

    expect(response.ok).toBe(true);
    expect(createHumanBooking).not.toHaveBeenCalled();
    const email = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(email.subject).not.toContain(fixture.name);
    expect(email.html).toContain(fixture.email);
  });
});
