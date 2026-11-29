import { describe, it, expect } from "vitest";
import { calcEmi, defaultEmi, DEFAULTS } from "./emi";

const base = { price: 1000000, downPct: 20, tenureMonths: 60, annualRate: 9.5 };

describe("calcEmi", () => {
  it("matches a hand-checked loan (8,00,000 at 9.5% for 60 months)", () => {
    const r = calcEmi(base);
    expect(r.downPayment).toBe(200000);
    expect(r.principal).toBe(800000);
    expect(r.emi).toBe(16801);
  });

  it("splits interest correctly: payable = principal + interest", () => {
    const r = calcEmi(base);
    expect(Math.abs(r.totalPayable - (r.principal + r.totalInterest))).toBeLessThanOrEqual(1);
    expect(r.totalCost).toBe(r.downPayment + r.totalPayable);
  });

  it("handles a zero interest rate", () => {
    const r = calcEmi({ ...base, downPct: 0, tenureMonths: 10, annualRate: 0, price: 500000 });
    expect(r.emi).toBe(50000);
    expect(r.totalInterest).toBe(0);
  });

  it("gives a lower EMI for a longer tenure and a higher EMI for a higher rate", () => {
    expect(calcEmi({ ...base, tenureMonths: 84 }).emi).toBeLessThan(calcEmi(base).emi);
    expect(calcEmi({ ...base, annualRate: 12 }).emi).toBeGreaterThan(calcEmi(base).emi);
  });

  it("returns null for invalid input", () => {
    expect(calcEmi({ ...base, price: 0 })).toBeNull();
    expect(calcEmi({ ...base, price: NaN })).toBeNull();
    expect(calcEmi({ ...base, downPct: 100 })).toBeNull();
    expect(calcEmi({ ...base, downPct: -5 })).toBeNull();
    expect(calcEmi({ ...base, tenureMonths: 0 })).toBeNull();
    expect(calcEmi({ ...base, annualRate: -1 })).toBeNull();
  });
});

describe("defaultEmi", () => {
  it("uses the default assumptions", () => {
    expect(defaultEmi(base.price)).toBe(calcEmi({ price: base.price, ...DEFAULTS }).emi);
  });
  it("returns null when the price is missing", () => {
    expect(defaultEmi(null)).toBeNull();
    expect(defaultEmi(undefined)).toBeNull();
  });
});
