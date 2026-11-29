import React, { useState } from 'react';
import { Car, Fuel, Settings, Users, GaugeCircle, Calendar, ExternalLink, Plus, Check, Heart } from 'lucide-react';
import { useCompare } from '../lib/CompareContext';
import { useShortlist } from '../lib/ShortlistContext';
import { DEFAULTS, defaultEmi, formatInr } from '../lib/emi';
import { Link } from 'react-router-dom';

const CarCard = ({ car }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const { has, full, toggle } = useCompare();
  const selected = has(car.id);
  const blocked = full && !selected;
  const { has: isSaved, toggle: toggleSaved } = useShortlist();
  const saved = isSaved(car.id);

  const formattedPrice = new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(car.price);

  return (
    <div
      className="block relative rounded-sm overflow-hidden transition-all duration-500 hover:-translate-y-2 group"
    >
      <Link
        to={`/cardetail/${car.id}`}
        className="absolute inset-0 z-10 rounded-sm"
        aria-label={`${car.brand} ${car.model}`}
      />
      {/* Darker Background with Enhanced Hover Effect */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-gray-950/98 to-black/98 backdrop-blur-xl border border-gray-800/30 rounded-sm transform transition-all duration-500 
        group-hover:scale-[1.02] group-hover:shadow-2xl group-hover:border-orange-500/50" />

      {/* Content sits above the card link. Clicks pass through except on the price. */}
      <div className="relative z-20 pointer-events-none">
        {/* Image Section with Smooth Zoom */}
        <div className="relative h-64 overflow-hidden rounded-t-3xl">
          {car.imageUrl ? (
            <img
              src={car.imageUrl}
              alt={`${car.brand} ${car.model}`}
              className={`w-full h-full object-cover transition-transform duration-700 ease-in-out 
                group-hover:scale-110 
                ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
              onLoad={() => setImageLoaded(true)}
              onError={(e) => {
                e.target.onerror = null;
                e.target.style.display = 'none';
                e.target.nextElementSibling.style.display = 'flex';
              }}
            />
          ) : null}
          
          {/* Placeholder/Fallback */}
          <div 
            className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-900 to-black"
            style={{ display: car.imageUrl && imageLoaded ? 'none' : 'flex' }}
          >
            <Car className="w-20 h-20 text-gray-800 animate-pulse" />
          </div>

          {/* Darker Overlay Gradient */}
          <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-70" />

          {/* Compare toggle */}
          <button
            type="button"
            onClick={() => toggle(car)}
            disabled={blocked}
            aria-pressed={selected}
            title={blocked ? 'You can compare up to 3 cars' : undefined}
            className={`pointer-events-auto absolute top-4 left-4 z-20 flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
              selected ? 'bg-orange-500 text-black' : 'border border-white/30 bg-black/80 text-white hover:border-orange-500 hover:text-orange-500'
            } ${blocked ? 'cursor-not-allowed opacity-40' : ''}`}
          >
            {selected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
            {selected ? 'Added' : 'Compare'}
          </button>

          {/* Shortlist heart */}
          <button
            type="button"
            onClick={() => toggleSaved(car.id)}
            aria-pressed={saved}
            aria-label={saved ? `Remove ${car.model} from shortlist` : `Save ${car.model} to shortlist`}
            className="pointer-events-auto absolute bottom-4 right-4 z-20 rounded-full border border-white/30 bg-black/80 p-2.5 text-white transition-colors hover:border-orange-500 hover:text-orange-500"
          >
            <Heart className={`h-5 w-5 ${saved ? 'text-orange-500' : ''}`} fill={saved ? 'currentColor' : 'none'} />
          </button>

          {/* Badge */}
          <div className="absolute top-4 right-4">
            <span className="bg-black/80 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm font-medium border border-gray-800/30">
              {car.bodyType || 'N/A'}
            </span>
          </div>
        </div>

        {/* Details Section */}
        <div className="p-6 space-y-6">
          {/* Header */}
          <div className="space-y-2">
            <div className="text-gray-400 text-sm">{car.brand}</div>
            <h3 className="text-2xl font-bold text-white transition-colors duration-300 group-hover:text-orange-500">
              {car.model}
            </h3>
            {car.priceSource ? (
              <a
                href={car.priceSource}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${formattedPrice}, manufacturer price page`}
                className="pointer-events-auto relative z-20 inline-flex items-center gap-1.5 text-red-500 font-bold text-xl"
              >
                {formattedPrice}
                <ExternalLink className="w-4 h-4" aria-hidden="true" />
              </a>
            ) : (
              <div className="text-red-500 font-bold text-xl">{formattedPrice}</div>
            )}
            {defaultEmi(car.price) !== null && (
              <div
                className="text-sm text-zinc-400"
                title={`Estimate: ${DEFAULTS.downPct}% down, ${DEFAULTS.tenureMonths} months at ${DEFAULTS.annualRate}%`}
              >
                Est. EMI from {formatInr(defaultEmi(car.price))}/month
              </div>
            )}
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-2 gap-4">
            <FeatureItem icon={<Fuel className="w-5 h-5" />} label={car.fuelType || 'N/A'} />
            <FeatureItem icon={<Settings className="w-5 h-5" />} label={car.transmission || 'N/A'} />
            <FeatureItem icon={<Users className="w-5 h-5" />} label={car.seatingCapacity != null ? `${car.seatingCapacity} Seats` : 'N/A'} />
            <FeatureItem 
              icon={<GaugeCircle className="w-5 h-5" />} 
              label={car.mileage ? `${car.mileage} km/l` : 'N/A'} 
            />
          </div>

          {/* Footer with Always Visible View Details */}
          <div className="pt-4 border-t border-gray-800/30 flex justify-between items-center">
            <div className="flex items-center gap-2 text-gray-400">
              <Calendar className="w-4 h-4" />
              <span className="text-sm">{car.manufactureYear || 'N/A'}</span>
            </div>
            <div className="flex items-center gap-2 text-orange-500 font-medium group-hover:text-orange-500 transition-colors">
              <span>View Details</span>
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Feature Item Subcomponent
const FeatureItem = ({ icon, label }) => (
  <div className="flex items-center gap-3 text-gray-400 hover:text-gray-300 transition-colors p-2 rounded-xl hover:bg-black/50">
    <div className="text-orange-500">
      {icon}
    </div>
    <span className="text-sm font-medium">{label}</span>
  </div>
);

export default CarCard;