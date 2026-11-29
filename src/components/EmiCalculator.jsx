import { useMemo, useState } from "react";
import { DEFAULTS, calcEmi, formatInr } from "../lib/emi";

function Slider({ id, label, value, min, max, step, display, onChange }) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <label htmlFor={id} className="text-sm text-zinc-400">{label}</label>
        <span className="font-semibold text-white">{display}</span>
      </div>
      <input
        id={id}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-orange-500"
      />
    </div>
  );
}

export default function EmiCalculator({ price }) {
  const [downPct, setDownPct] = useState(DEFAULTS.downPct);
  const [tenureMonths, setTenureMonths] = useState(DEFAULTS.tenureMonths);
  const [annualRate, setAnnualRate] = useState(DEFAULTS.annualRate);

  const result = useMemo(
    () => calcEmi({ price, downPct, tenureMonths, annualRate }),
    [price, downPct, tenureMonths, annualRate]
  );

  const isDefault =
    downPct === DEFAULTS.downPct && tenureMonths === DEFAULTS.tenureMonths && annualRate === DEFAULTS.annualRate;
  const reset = () => {
    setDownPct(DEFAULTS.downPct);
    setTenureMonths(DEFAULTS.tenureMonths);
    setAnnualRate(DEFAULTS.annualRate);
  };

  if (!result) {
    return (
      <div className="border border-white/15 bg-black/50 p-8">
        <h3 className="mb-2 text-xl font-semibold">Monthly cost estimate</h3>
        <p className="text-zinc-400">A price is not available for this car, so a monthly cost cannot be estimated.</p>
      </div>
    );
  }

  const total = result.totalCost;
  const pct = (v) => `${(v / total) * 100}%`;

  return (
    <div className="border border-white/15 bg-black/50 p-8">
      <div className="mb-6 flex items-start justify-between gap-4">
        <h3 className="text-xl font-semibold">Monthly cost estimate</h3>
        {!isDefault && (
          <button type="button" onClick={reset} className="text-sm text-zinc-400 underline hover:text-white">
            Reset
          </button>
        )}
      </div>

      <div className="mb-8 grid gap-6 md:grid-cols-3">
        <Slider id="emi-down" label="Down payment" value={downPct} min={0} max={50} step={5}
          display={`${downPct}% · ${formatInr(result.downPayment)}`} onChange={setDownPct} />
        <Slider id="emi-tenure" label="Loan tenure" value={tenureMonths} min={12} max={84} step={6}
          display={`${tenureMonths} months`} onChange={setTenureMonths} />
        <Slider id="emi-rate" label="Interest rate" value={annualRate} min={7} max={15} step={0.25}
          display={`${annualRate.toFixed(2)}% a year`} onChange={setAnnualRate} />
      </div>

      <div className="mb-6 border-y border-white/15 py-6" aria-live="polite">
        <p className="mb-1 text-sm uppercase tracking-[0.2em] text-zinc-400">Estimated EMI</p>
        <p className="font-['Oswald'] text-5xl text-orange-500">
          {formatInr(result.emi)} <span className="text-xl text-zinc-400">/ month</span>
        </p>
      </div>

      <div className="mb-3 flex h-3 w-full overflow-hidden" role="img"
        aria-label={`Down payment ${formatInr(result.downPayment)}, loan ${formatInr(result.principal)}, interest ${formatInr(result.totalInterest)}`}>
        <div className="bg-white" style={{ width: pct(result.downPayment) }} />
        <div className="bg-orange-500" style={{ width: pct(result.principal) }} />
        <div className="bg-zinc-600" style={{ width: pct(result.totalInterest) }} />
      </div>
      <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-4">
        <div><dt className="flex items-center gap-2 text-zinc-400"><span className="h-2 w-2 bg-white" />Down payment</dt><dd className="font-semibold">{formatInr(result.downPayment)}</dd></div>
        <div><dt className="flex items-center gap-2 text-zinc-400"><span className="h-2 w-2 bg-orange-500" />Loan amount</dt><dd className="font-semibold">{formatInr(result.principal)}</dd></div>
        <div><dt className="flex items-center gap-2 text-zinc-400"><span className="h-2 w-2 bg-zinc-600" />Total interest</dt><dd className="font-semibold">{formatInr(result.totalInterest)}</dd></div>
        <div><dt className="text-zinc-400">Total cost with loan</dt><dd className="font-semibold">{formatInr(result.totalCost)}</dd></div>
      </dl>

      <p className="mt-6 text-xs leading-relaxed text-zinc-500">
        This is an estimate only. It uses the ex-showroom starting price and a standard reducing-balance loan. It does
        not include on-road costs (road tax, RTO, insurance), accessories or lender fees, so your real monthly payment
        and total cost will be higher. Your lender sets the actual interest rate.
      </p>
    </div>
  );
}
