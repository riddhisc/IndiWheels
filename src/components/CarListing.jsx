import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Filter, RotateCcw, Search, ChevronUp } from 'lucide-react';
import { Link, useNavigate, useLocation, useSearchParams } from 'react-router-dom';
import { SORTS, buildGarageQuery, filterCars, sortCars, validSort } from '../lib/garageQuery';
import { useCars } from '../lib/useCars';
import { ErrorState, EmptyState } from './StatusMessage';

const qp = (key) => new URLSearchParams(window.location.search).get(key);
import CarCard from './CarCard';  
import CarLoadingAnimation from './CarLoadingAnimation';

// Main CarListing Component
const CarListing = () => {
  const location = useLocation();
  const [, setSearchParams] = useSearchParams();
  const { cars, loading, error, reload } = useCars();
  const [searchQuery, setSearchQuery] = useState(() => qp('q') || '');
  const [selectedBrand, setSelectedBrand] = useState(() => qp('brand') || 'All');
  const [selectedFuelType, setSelectedFuelType] = useState(() => qp('fuel') || 'All');
  const [selectedBodyType, setSelectedBodyType] = useState(() => qp('body') || 'All');
  const [maxOverride, setMaxOverride] = useState(() => Number(qp('max')) || null);
  const [sortBy, setSortBy] = useState(() => validSort(qp('sort')));
  const [isVisible, setIsVisible] = useState(false);

  const defaultMaxPrice = useMemo(() => {
    const prices = cars.map((c) => c.price).filter(Number.isFinite);
    return prices.length ? Math.max(...prices) : 10000000;
  }, [cars]);
  const maxPrice = maxOverride === null ? defaultMaxPrice : Math.min(maxOverride, defaultMaxPrice);

  useEffect(() => {
    const brandFromQuery = new URLSearchParams(location.search).get("brand");
    if (brandFromQuery) {
      setSelectedBrand(brandFromQuery);
      return;
    }

    if (location.state?.selectedBrand && location.state?.autoFilter) {
      setSelectedBrand(location.state.selectedBrand);
      window.history.replaceState({}, document.title);
    }
  }, [location]);

  const scrollToTop = useCallback(() => {
    const start = window.pageYOffset;
    const duration = 800;
    const ease = (t) => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
    
    let startTime = null;

    const animation = (currentTime) => {
      if (startTime === null) startTime = currentTime;
      
      const timeElapsed = currentTime - startTime;
      const progress = Math.min(timeElapsed / duration, 1);
      const easedProgress = ease(progress);
      
      window.scrollTo(0, start * (1 - easedProgress));
      
      if (timeElapsed < duration) {
        requestAnimationFrame(animation);
      }
    };

    requestAnimationFrame(animation);
  }, []);

  useEffect(() => {
    let rafId;
    const toggleVisibility = () => {
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
      
      rafId = requestAnimationFrame(() => {
        const shouldBeVisible = window.pageYOffset > 300;
        setIsVisible(shouldBeVisible);
      });
    };

    window.addEventListener('scroll', toggleVisibility, { passive: true });

    return () => {
      window.removeEventListener('scroll', toggleVisibility);
      if (rafId) {
        cancelAnimationFrame(rafId);
      }
    };
  }, []);

  // Keep the filters in the address bar so a filtered Garage can be shared or bookmarked.
  useEffect(() => {
    if (loading) return;
    const next = buildGarageQuery({
      q: searchQuery, brand: selectedBrand, fuel: selectedFuelType, body: selectedBodyType,
      maxPrice, defaultMaxPrice, sort: sortBy,
    });
    if (next.toString() === window.location.search.slice(1)) return;
    setSearchParams(next, { replace: true });
  }, [loading, searchQuery, selectedBrand, selectedFuelType, selectedBodyType, maxPrice, defaultMaxPrice, sortBy, setSearchParams]);

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedBrand('All');
    setSelectedFuelType('All');
    setSelectedBodyType('All');
    setMaxOverride(null);
    setSortBy('default');
  };

  if (loading) {
    return <CarLoadingAnimation message="Fetching available cars..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={reload} />;
  }

  const brands = ['All', ...new Set(cars.map(car => car.brand))];
  const fuelTypes = ['All', ...new Set(cars.map(car => car.fuelType).filter(Boolean))];
  const bodyTypes = ['All', ...new Set(cars.map(car => car.bodyType).filter(Boolean))];

  const formatPrice = (price) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(price);
  };

  const filteredCars = filterCars(cars, {
    q: searchQuery, brand: selectedBrand, fuel: selectedFuelType, body: selectedBodyType, maxPrice,
  });

  const sortedCars = sortCars(filteredCars, sortBy);

  return (
    <div className="min-h-screen bg-gradient-to-b from-black to-gray-950 relative">
      <div className="max-w-7xl mx-auto px-4">
        <div className="pt-24 pb-8 space-y-8">
          <div className="text-white space-y-2">
            <h1 className="font-['Oswald'] text-4xl md:text-5xl uppercase tracking-[0.06em]">The Garage</h1>
            <p className="text-gray-400">Explore our collection of {cars.length} cars</p>
          </div>

          <div className="space-y-6">
            <div className="flex flex-wrap gap-4">
              <div className="flex-grow min-w-[250px]">
                <label className="text-sm text-gray-400 mb-1 block">Search</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search model or brand..."
                    className="block w-full pl-8 pr-3 py-2 bg-black border border-white/15 rounded-none text-white placeholder-gray-400 focus:outline-none focus:ring-1 focus:ring-orange-500"
                  />
                </div>
              </div>

              <div className="flex-1 min-w-[150px]">
                <label className="text-sm text-gray-400 mb-1 block">Brand</label>
                <select 
                  className="w-full p-2 bg-black border border-white/15 rounded-none text-white focus:outline-none focus:border-orange-500"
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                >
                  {brands.map(brand => (
                    <option key={brand} value={brand}>{brand}</option>
                  ))}
                </select>
              </div>

              <div className="flex-1 min-w-[150px]">
                <label className="text-sm text-gray-400 mb-1 block">Fuel</label>
                <select 
                  className="w-full p-2 bg-black border border-white/15 rounded-none text-white focus:outline-none focus:border-orange-500"
                  value={selectedFuelType}
                  onChange={(e) => setSelectedFuelType(e.target.value)}
                >
                  {fuelTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div className="flex-1 min-w-[150px]">
                <label className="text-sm text-gray-400 mb-1 block">Body</label>
                <select 
                  className="w-full p-2 bg-black border border-white/15 rounded-none text-white focus:outline-none focus:border-orange-500"
                  value={selectedBodyType}
                  onChange={(e) => setSelectedBodyType(e.target.value)}
                >
                  {bodyTypes.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div className="flex-1 min-w-[150px]">
                <label className="text-sm text-gray-400 mb-1 block">Sort</label>
                <select
                  className="w-full p-2 bg-black border border-white/15 rounded-none text-white focus:outline-none focus:border-orange-500"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  {Object.entries(SORTS).map(([value, label]) => (
                    <option key={value} value={value}>{label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-end gap-4">
              <div className="flex-grow">
                <label className="text-sm text-gray-400 block mb-1">
                  Maximum Price: {formatPrice(maxPrice)}
                </label>
                <input
                  type="range"
                  min={0}
                  max={defaultMaxPrice}
                  value={maxPrice}
                  onChange={(e) => setMaxOverride(Number(e.target.value))}
                  className="w-full accent-orange-500"
                />
              </div>
              <button
                onClick={resetFilters}
                className="flex items-center gap-2 px-5 py-2 border border-orange-500 text-orange-500 uppercase tracking-[0.14em] text-sm hover:!bg-orange-500 hover:!text-black transition-colors"
              >
                <RotateCcw size={16} />
                Reset
              </button>
            </div>
          </div>

          <div className="text-white text-lg flex items-center gap-2">
            <Filter size={20} />
            <span>Showing {filteredCars.length} cars</span>
            <span className="ml-auto text-sm text-zinc-500">Tap Compare on up to 3 cars to see them side by side</span>
          </div>

          {sortedCars.length === 0 && (
            cars.length === 0 ? (
              <EmptyState title="No cars available yet" text="The car list is empty right now. Please check back soon." />
            ) : (
              <EmptyState
                title="No cars match"
                text="Try a different search or loosen the filters."
                actionLabel="Reset filters"
                onAction={resetFilters}
              />
            )
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-12">
            {sortedCars.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
        </div>
      </div>

      <button
        onClick={scrollToTop}
        className={`fixed bottom-8 right-8 bg-orange-600 text-white p-3 rounded-full shadow-lg 
          transition-all duration-500 ease-out
          ${isVisible 
            ? 'opacity-100 translate-y-0 scale-100 hover:scale-105' 
            : 'opacity-0 translate-y-10 scale-75'
          }
          hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2`}
        aria-label="Scroll to top"
        style={{ 
          zIndex: 50,
          transitionProperty: 'opacity, transform, background-color',
          willChange: 'opacity, transform'
        }}
      >
        <ChevronUp className="w-6 h-6 transition-transform group-hover:rotate-180" />
      </button>
    </div>
  );
};

export default CarListing;