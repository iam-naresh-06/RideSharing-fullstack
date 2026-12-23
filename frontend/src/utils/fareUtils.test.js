import { describe, expect, it } from "vitest";
import { calculateFare } from "./fareUtils";

describe("calculateFare", () => {
  it("uses CAR rates by default and rounds up", () => {
    expect(calculateFare(0)).toBe(50);
    expect(calculateFare(10)).toBe(200);
    expect(calculateFare(2.5)).toBe(88);
  });

  it("uses BIKE rates", () => {
    expect(calculateFare(0, "BIKE")).toBe(20);
    expect(calculateFare(10, "BIKE")).toBe(100);
    expect(calculateFare(1.2, "BIKE")).toBe(30);
  });

  it("uses AUTO rates", () => {
    expect(calculateFare(0, "AUTO")).toBe(30);
    expect(calculateFare(10, "AUTO")).toBe(130);
  });

  it("falls back to CAR rates for unknown vehicle types", () => {
    expect(calculateFare(10, "TRUCK")).toBe(200);
  });
});
