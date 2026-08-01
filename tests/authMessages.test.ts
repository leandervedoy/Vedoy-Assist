import { describe, expect, it } from "vitest";
import { authErrorMessage } from "@/lib/authMessages";

describe("authErrorMessage", () => {
  it("explains unconfirmed email", () => expect(authErrorMessage("Email not confirmed")).toContain("ikke bekreftet"));
  it("explains invalid credentials without exposing account details", () => expect(authErrorMessage("Invalid login credentials")).toContain("Feil e-post eller passord"));
  it("handles rate limits", () => expect(authErrorMessage("Too many requests")).toContain("For mange forsøk"));
});
