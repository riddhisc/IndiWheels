import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Check, Link2 } from "lucide-react";
import CarCard from "./CarCard";
import CarLoadingAnimation from "./CarLoadingAnimation";
import { ErrorState } from "./StatusMessage";
import { useCars } from "../lib/useCars";
import { MAX_COMPARE } from "../lib/CompareContext";
import { useShortlist } from "../lib/ShortlistContext";
import { buildShareUrl, parseIds } from "../lib/shortlist";

export default function ShortlistPage() {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { ids: savedIds, addMany, clear } = useShortlist();
  const { cars: allCars, loading, error, reload } = useCars();
  const [copied, setCopied] = useState(false);
  const [savedShared, setSavedShared] = useState(false);

  const sharedIds = parseIds(params.get("cars"));
  const shared = sharedIds.length > 0;
  const ids = shared ? sharedIds : savedIds;

  if (loading) return <CarLoadingAnimation message="Loading your shortlist..." />;

  const cars = ids.map((id) => allCars.find((c) => c.id === id)).filter(Boolean);
  const missing = ids.length - cars.length;
  const shell = "min-h-screen bg-black px-4 pb-32 pt-24 text-white";

  const copyLink = async () => {
    const url = buildShareUrl(window.location.origin, import.meta.env.BASE_URL, cars.map((c) => c.id));
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      window.prompt("Copy this link", url);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const compare = () => navigate(`/compare?cars=${cars.slice(0, MAX_COMPARE).map((c) => c.id).join(",")}`);

  const saveShared = () => {
    addMany(cars.map((c) => c.id));
    setSavedShared(true);
  };

  const btn = "border border-orange-500 px-5 py-2.5 text-sm uppercase tracking-[0.14em] text-orange-500 hover:!bg-orange-500 hover:!text-black transition-colors";

  if (error) return <ErrorState message={error} onRetry={reload} />;

  if (cars.length === 0) {
    return (
      <div className={shell}>
        <div className="mx-auto max-w-3xl space-y-6">
          <h1 className="font-['Oswald'] text-4xl uppercase tracking-[0.06em] md:text-5xl">
            {shared ? "Shared shortlist" : "Your shortlist"}
          </h1>
          <p className="text-zinc-400">
            {shared
              ? "None of the cars in this link could be found. The link may be old or incomplete."
              : "Nothing saved yet. Tap the heart on any car in the Garage to keep it here."}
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
          <h1 className="font-['Oswald'] text-4xl uppercase tracking-[0.06em] md:text-5xl">
            {shared ? "Shared shortlist" : "Your shortlist"}
          </h1>
          <p className="text-zinc-400">
            {cars.length} {cars.length === 1 ? "car" : "cars"}
            {shared ? ". Someone shared this list with you." : ", saved on this device."}
            {missing > 0 && ` ${missing} could not be found.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {shared &&
            (savedShared ? (
              <Link to="/shortlist" className={btn}>Saved. View my shortlist</Link>
            ) : (
              <button type="button" onClick={saveShared} className="bg-orange-500 px-5 py-2.5 text-sm font-semibold uppercase tracking-[0.14em] text-black hover:!bg-white">
                Save all to my shortlist
              </button>
            ))}
          <button type="button" onClick={compare} disabled={cars.length < 2} className={`${btn} disabled:cursor-not-allowed disabled:opacity-40`}>
            {cars.length > MAX_COMPARE ? `Compare first ${MAX_COMPARE}` : "Compare"}
          </button>
          <button type="button" onClick={copyLink} className={`${btn} inline-flex items-center gap-2`}>
            {copied ? <Check className="h-4 w-4" /> : <Link2 className="h-4 w-4" />}
            {copied ? "Link copied" : "Copy share link"}
          </button>
          {!shared && (
            <button
              type="button"
              onClick={() => window.confirm("Remove all cars from your shortlist?") && clear()}
              className="ml-auto text-sm text-zinc-400 underline hover:text-white"
            >
              Clear shortlist
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
          {cars.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      </div>
    </div>
  );
}
