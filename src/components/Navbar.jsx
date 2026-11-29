import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { CLUB_NAME, MEMBER_URL } from "../siteConfig";
import { useCompare } from "../lib/CompareContext";
import { useShortlist } from "../lib/ShortlistContext";

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const { pathname } = useLocation();
  const { items } = useCompare();
  const { ids: saved } = useShortlist();

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const link = (to) =>
    `text-xs md:text-sm uppercase tracking-[0.14em] transition-colors hover:text-orange-500 ${
      pathname === to ? "text-orange-500" : "text-gray-200"
    }`;

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? "bg-black/90 backdrop-blur-md border-b border-white/10" : "bg-transparent"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">
          <Link to="/" className="font-['Oswald'] text-lg md:text-2xl tracking-[0.08em] uppercase text-white hover:text-orange-500 transition-colors">
            {CLUB_NAME}
          </Link>
          <div className="flex items-center gap-4 md:gap-8">
            <Link to="/" className={`${link("/")} hidden sm:inline`}>Home</Link>
            <Link to="/cars" className={link("/cars")}>Garage</Link>
            <Link to={items.length ? `/compare?cars=${items.map((i) => i.id).join(",")}` : "/compare"} className={link("/compare")}>
              Compare{items.length > 0 && <span className="ml-1.5 bg-orange-500 px-1.5 py-0.5 text-[11px] font-bold text-black">{items.length}</span>}
            </Link>
            <Link to="/shortlist" className={link("/shortlist")}>
              Saved{saved.length > 0 && <span className="ml-1.5 bg-orange-500 px-1.5 py-0.5 text-[11px] font-bold text-black">{saved.length}</span>}
            </Link>
            <Link to="/about" className={`${link("/about")} hidden sm:inline`}>About</Link>
            <a
              href={MEMBER_URL}
              className="border border-orange-500 text-orange-500 px-3 md:px-5 py-2 text-xs md:text-sm uppercase tracking-[0.14em] hover:!bg-orange-500 hover:!text-black transition-colors"
            >
              Member Login
            </a>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
