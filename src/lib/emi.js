// EMI maths for the car cost estimate. Pure functions, no React.
// Standard reducing-balance loan: EMI = P * r * (1+r)^n / ((1+r)^n - 1)

export const DEFAULTS = { downPct: 20, tenureMonths: 60, annualRate: 9.5 };

export function calcEmi({ price, downPct, tenureMonths, annualRate }) {
  const valid =
    Number.isFinite(price) && price > 0 &&
    Number.isFinite(downPct) && downPct >= 0 && downPct < 100 &&
    Number.isInteger(tenureMonths) && tenureMonths >= 1 &&
    Number.isFinite(annualRate) && annualRate >= 0;
  if (!valid) return null;

  const downPayment = price * (downPct / 100);
  const principal = price - downPayment;
  const r = annualRate / 12 / 100;
  const n = tenureMonths;

  const emi = r === 0 ? principal / n : (principal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  const totalPayable = emi * n;
  const totalInterest = totalPayable - principal;

  return {
    downPayment: Math.round(downPayment),
    principal: Math.round(principal),
    emi: Math.round(emi),
    totalInterest: Math.round(totalInterest),
    totalPayable: Math.round(totalPayable),
    totalCost: Math.round(downPayment + totalPayable), // down payment + all EMIs, still ex-showroom
  };
}

// Used for the "from Rs X/month" line on cards, so it always uses the same assumptions.
export function defaultEmi(price) {
  const result = calcEmi({ price, ...DEFAULTS });
  return result ? result.emi : null;
}

export const formatInr = (v) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(v);
