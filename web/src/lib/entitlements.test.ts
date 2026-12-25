import { describe, expect, it } from "vitest";
import { isOwnerEmail, normalizeEmail } from "./entitlements";

describe("normalizeEmail", () => {
  it("trims and lower-cases", () => {
    expect(normalizeEmail("  Foo@Example.COM \n")).toBe("foo@example.com");
  });

  it("leaves a clean address alone", () => {
    expect(normalizeEmail("a@b.co")).toBe("a@b.co");
  });
});

describe("isOwnerEmail", () => {
  it("matches owners regardless of case and spacing", () => {
    expect(isOwnerEmail(" Atharva.Kanherkar@rimo.app ")).toBe(true);
    expect(isOwnerEmail("someone@else.com")).toBe(false);
    expect(isOwnerEmail(null)).toBe(false);
  });
});
