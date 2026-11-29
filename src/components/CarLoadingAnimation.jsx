import React, { useState, useEffect } from "react";
import { Car } from "lucide-react";
import { CLUB_NAME } from "../siteConfig";

const CarLoadingAnimation = ({ message = "Loading..." }) => {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setProgress((p) => Math.min(100, p + Math.random() * 5));
    }, 200);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden bg-black p-8 text-white">
      <div className="club-streaks absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#000_100%)]" aria-hidden="true" />

      <div className="relative flex w-full max-w-md flex-col items-center gap-6 text-center">
        <p className="flex items-center gap-3 font-['Oswald'] text-lg uppercase tracking-[0.3em]">
          <span className="club-pulse h-2.5 w-2.5 rounded-full bg-orange-500" />
          {CLUB_NAME}
        </p>

        <Car className="club-bob h-16 w-16 text-orange-500" strokeWidth={1.5} />

        <div className="text-xl font-medium">{message}</div>

        <div className="h-1 w-full overflow-hidden bg-white/15">
          <div
            className="h-full bg-orange-500 transition-all duration-300 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="text-xs uppercase tracking-[0.2em] text-zinc-400">
          {progress < 33 && "Fetching the latest car information"}
          {progress >= 33 && progress < 66 && "Polishing the headlights"}
          {progress >= 66 && progress < 100 && "Almost there"}
          {progress >= 100 && "Starting the engine"}
        </div>
      </div>
    </div>
  );
};

export default CarLoadingAnimation;
