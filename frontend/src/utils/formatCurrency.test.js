import { describe, expect, it } from "vitest";
import formatCurrency from "./formatCurrency";

describe("formatCurrency", () => {
  it("formats amounts as Indian rupees with two decimals", () => {
    expect(formatCurrency(12.5)).toBe("₹12.50");
    expect(formatCurrency(0)).toBe("₹0.00");
    expect(formatCurrency(1234.5)).toContain("1,234.50");
  });

  it("returns zero for nullish amounts", () => {
    expect(formatCurrency(undefined)).toBe("₹0.00");
    expect(formatCurrency(null)).toBe("₹0.00");
  });
});
