import { Link, useLocation } from "react-router-dom";
import { X } from "lucide-react";
import { useCompare } from "../lib/CompareContext";

export default function CompareBar() {
  const { items, remove, clear } = useCompare();
  const { pathname } = useLocation();
  if (items.length === 0 || pathname === "/compare") return null;

  const ids = items.map((i) => i.id).join(",");
  const ready = items.length >= 2;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-white/15 bg-black/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3 pr-24">
        <span className="text-xs uppercase tracking-[0.2em] text-zinc-400">Compare {items.length}/3</span>
        <div className="flex flex-1 flex-wrap gap-2">
          {items.map((i) => (
            <span key={i.id} className="flex items-center gap-2 border border-white/20 px-3 py-1.5 text-sm text-white">
              {i.name}
              <button type="button" onClick={() => remove(i.id)} aria-label={`Remove ${i.name}`} className="text-zinc-400 hover:text-orange-500">
                <X className="h-4 w-4" />
              </button>
            </span>
          ))}
        </div>
        <button type="button" onClick={clear} className="text-sm text-zinc-400 underline hover:text-white">
          Clear
        </button>
        {ready ? (
          <Link to={`/compare?cars=${ids}`} className="bg-orange-500 px-6 py-2.5 text-sm font-semibold uppercase tracking-[0.14em] text-black hover:!bg-white">
            Compare
          </Link>
        ) : (
          <span className="border border-white/15 px-6 py-2.5 text-sm uppercase tracking-[0.14em] text-zinc-500">Pick one more</span>
        )}
      </div>
    </div>
  );
}
