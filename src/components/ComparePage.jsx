import { useEffect } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { X, Plus } from "lucide-react";
import CarLoadingAnimation from "./CarLoadingAnimation";
import { ErrorState } from "./StatusMessage";
import { useCars } from "../lib/useCars";
import { MAX_COMPARE, useCompare } from "../lib/CompareContext";

const inr = (v) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(v);

// best: "min" or "max" marks the better number in a row. Rows without it are not ranked.
const ROWS = [
  { label: "Ex-showroom price", get: (c) => c.price, fmt: inr, best: "min" },
  { label: "Body type", get: (c) => c.bodyType },
  { label: "Fuel", get: (c) => c.fuelType },
  { label: "Transmission", get: (c) => c.transmission },
  { label: "Seats", get: (c) => c.seatingCapacity },
  { label: "Engine", get: (c) => c.engineCC, fmt: (v) => `${v.toLocaleString("en-IN")} cc` },
  { label: "Power", get: (c) => c.power, fmt: (v, c) => `${v} ${c.powerUnit || ""}`.trim(), best: "max", unit: (c) => c.powerUnit },
  { label: "Torque", get: (c) => c.torqueNm, fmt: (v) => `${v} Nm`, best: "max" },
  { label: "Mileage", get: (c) => c.mileage, fmt: (v) => `${v} km/l`, best: "max" },
  { label: "0–100 km/h", get: (c) => c.acceleration0100Sec, fmt: (v) => `${v} s`, best: "min" },
  { label: "Top speed", get: (c) => c.topSpeedKmh, fmt: (v) => `${v} km/h`, best: "max" },
  { label: "Fuel tank", get: (c) => c.fuelTankCapacityL, fmt: (v) => `${v} L`, best: "max" },
  { label: "Ground clearance", get: (c) => c.groundClearanceMm, fmt: (v) => `${v} mm`, best: "max" },
  { label: "Model year", get: (c) => c.manufactureYear },
];

const isNum = (v) => typeof v === "number" && !Number.isNaN(v);

function bestValue(row, cars) {
  if (!row.best) return null;
  if (row.unit && new Set(cars.filter((c) => isNum(row.get(c))).map(row.unit)).size > 1) return null; // mixed units (e.g. PS vs bhp)
  const vals = cars.map(row.get).filter(isNum);
  if (vals.length < 2 || new Set(vals).size === 1) return null;
  return row.best === "min" ? Math.min(...vals) : Math.max(...vals);
}

export default function ComparePage() {
  const [params, setParams] = useSearchParams();
  const { items, setAll, remove } = useCompare();
  const { cars: allCars, loading, error, reload } = useCars();

  const urlIds = (params.get("cars") || "").split(",").filter(Boolean).slice(0, MAX_COMPARE);

  // Opened without ?cars= but with a selection in the bar: put it in the URL so the link is shareable.
  useEffect(() => {
    if (urlIds.length === 0 && items.length > 0) {
      setParams({ cars: items.map((i) => i.id).join(",") }, { replace: true });
    }
  }, [urlIds.length, items, setParams]);

  const cars = urlIds.map((id) => allCars.find((c) => c.id === id)).filter(Boolean);

  // A shared link should also fill this visitor's compare bar.
  const carsKey = cars.map((c) => c.id).join(",");
  const itemsKey = items.map((i) => i.id).join(",");
  useEffect(() => {
    if (carsKey && carsKey !== itemsKey) setAll(cars);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [carsKey]);

  const removeCar = (id) => {
    remove(id);
    const rest = urlIds.filter((x) => x !== id);
    setParams(rest.length ? { cars: rest.join(",") } : {}, { replace: true });
  };

  if (loading) return <CarLoadingAnimation message="Loading comparison..." />;

  const shell = "min-h-screen bg-black px-4 pb-24 pt-24 text-white";

  if (error) return <ErrorState message={error} onRetry={reload} />;

  if (cars.length < 2) {
    return (
      <div className={shell}>
        <div className="mx-auto max-w-3xl space-y-6">
          <h1 className="font-['Oswald'] text-4xl uppercase tracking-[0.06em] md:text-5xl">Compare cars</h1>
          <p className="text-zinc-400">
            {cars.length === 1
              ? "You have one car selected. Pick at least one more to compare."
              : "Pick two or three cars in the Garage to see them side by side."}
          </p>
          <Link to="/cars" className="inline-block bg-orange-500 px-8 py-4 font-semibold text-black hover:!bg-white">
            Go to the Garage
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={shell}>
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="space-y-2">
          <h1 className="font-['Oswald'] text-4xl uppercase tracking-[0.06em] md:text-5xl">Compare cars</h1>
          <p className="text-sm text-zinc-400">
            Yellow marks the best number in a row where higher or lower is clearly better. Prices are ex-showroom starting prices.
          </p>
        </div>

        <div className="overflow-x-auto border border-white/15">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr>
                <th className="sticky left-0 z-10 w-40 bg-black p-4 align-bottom text-xs font-normal uppercase tracking-[0.2em] text-zinc-500">
                  {cars.length}/{MAX_COMPARE} cars
                </th>
                {cars.map((car) => (
                  <th key={car.id} className="min-w-[220px] border-l border-white/15 p-4 align-top font-normal">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => removeCar(car.id)}
                        aria-label={`Remove ${car.model}`}
                        className="absolute right-2 top-2 z-10 bg-black/80 p-1.5 text-white hover:text-orange-500"
                      >
                        <X className="h-4 w-4" />
                      </button>
                      {car.imageUrl && <img src={car.imageUrl} alt={`${car.brand} ${car.model}`} className="mb-4 h-32 w-full object-cover" />}
                      <div className="text-sm text-zinc-400">{car.brand}</div>
                      <div className="text-2xl font-bold">{car.model}</div>
                      <Link to={`/cardetail/${car.id}`} className="mt-2 inline-block text-sm text-orange-500 underline">
                        View details
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {ROWS.map((row) => {
                const best = bestValue(row, cars);
                return (
                  <tr key={row.label} className="border-t border-white/15">
                    <th scope="row" className="sticky left-0 z-10 bg-black p-4 text-sm font-normal text-zinc-400">
                      {row.label}
                    </th>
                    {cars.map((car) => {
                      const v = row.get(car);
                      const empty = v == null || v === "";
                      const isBest = best !== null && v === best;
                      return (
                        <td key={car.id} className={`border-l border-white/15 p-4 ${isBest ? "bg-orange-500/10 font-bold text-orange-500" : ""}`}>
                          {empty ? <span className="text-zinc-600">—</span> : row.fmt ? row.fmt(v, car) : String(v)}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <Link to="/cars" className="inline-flex items-center gap-2 border border-orange-500 px-6 py-3 text-sm uppercase tracking-[0.14em] text-orange-500 hover:!bg-orange-500 hover:!text-black">
            <Plus className="h-4 w-4" /> {cars.length < MAX_COMPARE ? "Add another car" : "Change cars"}
          </Link>
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(window.location.href)}
            className="text-sm text-zinc-400 underline hover:text-white"
          >
            Copy link to this comparison
          </button>
        </div>
      </div>
    </div>
  );
}
