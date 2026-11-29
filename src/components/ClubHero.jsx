import { useNavigate } from "react-router-dom";
import { Menu } from "lucide-react";
import { CLUB_NAME, MEMBER_URL } from "../siteConfig";

const VIDEO = `${import.meta.env.BASE_URL}video/hero-racing.mp4`;
const TICKER = "Browse /// Compare /// Decide /// ";
const ACCENT = "#eaff00";

export default function ClubHero() {
  const navigate = useNavigate();
  return (
    <section data-section="club" className="relative flex min-h-screen flex-col overflow-hidden bg-black text-white">
      <video
        className="absolute inset-0 h-full w-full object-cover"
        src={VIDEO}
        autoPlay
        loop
        muted
        playsInline
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-black/50 to-black/70" aria-hidden="true" />
      <div className="club-streaks absolute inset-0" aria-hidden="true" />

      <div className="relative flex flex-1 flex-col items-center justify-center gap-6 px-6 pt-24 text-center">
        <p className="flex items-center gap-3 text-sm uppercase tracking-[0.3em]">
          <span className="club-pulse h-2.5 w-2.5 rounded-full" style={{ background: ACCENT }} />
          {CLUB_NAME}
        </p>
        <h2 className="max-w-4xl text-5xl font-extrabold leading-[1.02] tracking-tight md:text-8xl">
          Find the car<br />that fits your <span className="italic" style={{ color: ACCENT }}>life</span>
        </h2>
        <p className="max-w-xl text-lg leading-relaxed text-zinc-200">
          Browse Indian cars with real ex-showroom prices, explore every model in 3D, and build a
          shortlist you can trust.
        </p>
      </div>

      <div className="relative grid grid-cols-1 items-end gap-4 px-[4vw] pb-8 md:grid-cols-[1fr_auto_1fr]">
        <span />
        <button
          onClick={() => navigate("/cars")}
          className="flex min-w-[262px] items-center justify-between px-6 py-5 text-lg font-semibold text-black transition hover:-translate-y-0.5 hover:bg-white"
          style={{ background: ACCENT }}
        >
          Explore <Menu className="h-5 w-5" />
        </button>
        <a href={MEMBER_URL} className="justify-self-end border-b border-white pb-0.5 text-lg font-medium">
          Member Login
        </a>
      </div>

      <div className="relative overflow-hidden whitespace-nowrap border-y border-white/15 bg-black/45" aria-hidden="true">
        <div className="club-marquee inline-block py-4 text-xl uppercase tracking-[0.25em]">
          <span>{TICKER.repeat(4)}</span>
          <span>{TICKER.repeat(4)}</span>
        </div>
      </div>
    </section>
  );
}
