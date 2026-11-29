import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const STEPS = [
  { n: "01", title: "Browse", text: "Search and filter Indian cars by brand, fuel, body type and price. Open any car for specs, photos and a 3D view." },
  { n: "02", title: "Compare", text: "Line up specs and ex-showroom prices side by side to see which car really fits.", link: "/cars", cta: "Pick cars to compare" },
  { n: "03", title: "Decide", text: "Save a shortlist and work out the monthly cost before you walk into a showroom.", link: "/shortlist", cta: "Open my shortlist" },
];

export default function HowItWorks() {
  const navigate = useNavigate();
  return (
    <section data-section="how" className="bg-black px-6 py-24 text-white">
      <div className="mx-auto max-w-6xl">
        <p className="mb-3 text-sm uppercase tracking-[0.3em] text-orange-500">How it works</p>
        <h2 className="mb-14 max-w-2xl font-['Oswald'] text-4xl uppercase tracking-wide md:text-5xl">
          From first look to final shortlist
        </h2>
        <div className="grid gap-px bg-white/15 md:grid-cols-3">
          {STEPS.map(({ n, title, text, soon, link, cta }) => (
            <div key={n} className="bg-black p-8">
              <div className="mb-6 flex items-center justify-between">
                <span className="font-['Oswald'] text-5xl text-orange-500">{n}</span>
                {soon && (
                  <span className="border border-white/25 px-2 py-1 text-[11px] uppercase tracking-[0.2em] text-zinc-400">
                    Coming soon
                  </span>
                )}
              </div>
              <h3 className="mb-3 text-2xl font-bold">{title}</h3>
              <p className="leading-relaxed text-zinc-400">{text}</p>
              {link && (
                <button onClick={() => navigate(link)} className="mt-5 border-b border-orange-500 pb-0.5 text-sm text-orange-500">
                  {cta} →
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          onClick={() => navigate("/cars")}
          className="mt-12 flex items-center gap-3 bg-orange-500 px-8 py-4 text-lg font-semibold text-black transition hover:bg-white"
        >
          Start browsing <ArrowRight className="h-5 w-5" />
        </button>
      </div>
    </section>
  );
}
