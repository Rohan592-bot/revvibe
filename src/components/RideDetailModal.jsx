import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart, Swords, Zap, Fuel, ThumbsUp, ThumbsDown, Flame, Clock, Calculator, ExternalLink } from 'lucide-react';
import BikeVisual from './BikeVisual';
import { formatINR } from '../catalog';
import { useAppState } from '../context/AppStateContext';

const BG_TINTS = {
  '#FFD60A': 'bg-[#FFF3B0]',
  '#2DD4BF': 'bg-[#CCFBF1]',
  '#38BDF8': 'bg-[#E0F2FE]',
  '#C6FF3D': 'bg-[#ECFCCB]',
  '#9B5DE5': 'bg-[#F3E8FF]',
  '#FF6BD6': 'bg-[#FCE7F3]',
  '#FF5C35': 'bg-[#FFEDD5]',
  '#18181B': 'bg-[#E4E4E7]',
};

export default function RideDetailModal() {
  const { selectedRide, setSelectedRide, garageIds, toggleGarage, compareIds, toggleCompare } =
    useAppState();
  const [dailyKm, setDailyKm] = useState(25);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') setSelectedRide(null);
    };
    if (selectedRide) window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedRide, setSelectedRide]);

  if (!selectedRide) return null;

  const { ride, matchScore, reason } = selectedRide;
  const isSaved = garageIds.includes(ride.id);
  const isComparing = compareIds.includes(ride.id);
  const heroTint = BG_TINTS[ride.color] || 'bg-cream';

  // Monthly running cost estimate (₹105/L petrol vs ~₹0.35/km EV home charging)
  const monthlyKm = dailyKm * 30;
  const monthlyCost =
    ride.fuelType === 'electric'
      ? Math.round(monthlyKm * 0.35)
      : Math.round((monthlyKm / Math.max(ride.range, 20)) * 105);

  return (
    <AnimatePresence>
      <motion.div
        key="ride-modal-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={() => setSelectedRide(null)}
        className="fixed inset-0 z-[70] bg-ink/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto"
      >
        <motion.div
          key="ride-modal-card"
          initial={{ opacity: 0, scale: 0.9, y: 30, rotate: -1 }}
          animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
          exit={{ opacity: 0, scale: 0.92, y: 20 }}
          transition={{ type: 'spring', stiffness: 360, damping: 26 }}
          onClick={(e) => e.stopPropagation()}
          className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto pop-card-lg bg-cream"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ride-modal-title"
        >
          {/* Close */}
          <button
            type="button"
            onClick={() => setSelectedRide(null)}
            aria-label="Close modal"
            className="absolute top-4 right-4 z-20 pop-btn bg-white p-2 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Hero banner */}
          <div className={`p-6 pb-4 border-b-[3px] border-ink striped-bg ${heroTint}`}>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="sticker bg-ink text-lime">
                {ride.memeTag || ride.vibe}
              </span>
              {ride.status === 'new' && (
                <span className="sticker bg-lime text-ink">
                  <Flame className="w-3.5 h-3.5" /> NEW {ride.launchDate}
                </span>
              )}
              {ride.status === 'upcoming' && (
                <span className="sticker bg-grape text-white">
                  <Clock className="w-3.5 h-3.5" /> UPCOMING · {ride.launchDate}
                </span>
              )}
              <span className="sticker bg-white text-ink">
                {ride.fuelType === 'electric' ? (
                  <>
                    <Zap className="w-3.5 h-3.5 fill-sunny" /> Electric
                  </>
                ) : (
                  <>
                    <Fuel className="w-3.5 h-3.5" /> Petrol
                  </>
                )}
              </span>
            </div>

            <div className="grid sm:grid-cols-2 gap-4 items-center">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-neutral-600">
                  {ride.brand} · {ride.type}
                </p>
                <h2 id="ride-modal-title" className="font-display font-extrabold text-3xl sm:text-4xl leading-none mt-1">
                  {ride.model}
                </h2>
                <p className="font-display font-extrabold text-2xl sm:text-3xl mt-3">
                  {formatINR(ride.price)}{' '}
                  <span className="text-xs font-mono font-semibold text-neutral-600">
                    {ride.status === 'upcoming' ? '(expected ex-showroom)' : '(ex-showroom est.)'}
                  </span>
                </p>
                <p className="text-sm font-semibold text-neutral-700 mt-1">{ride.vibe}</p>
              </div>
              <div className="h-44 sm:h-48 flex items-center justify-center">
                <BikeVisual ride={ride} className="w-full h-full max-w-[340px]" />
              </div>
            </div>
          </div>

          <div className="p-5 sm:p-6 space-y-5">
            {/* Meme box */}
            <div className="p-4 rounded-2xl bg-pink/20 border-[2.5px] border-ink shadow-pop-sm">
              <p className="font-mono text-[10px] font-bold uppercase tracking-widest mb-1">
                Certified Biker Meme Verdict
              </p>
              <p className="font-display font-bold text-base sm:text-lg leading-snug">
                “{ride.memeCaption}”
              </p>
            </div>

            {/* Match callout if available */}
            {typeof matchScore === 'number' && (
              <div className="p-4 rounded-2xl bg-lime/40 border-[2.5px] border-ink flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-mono font-bold uppercase">Your Match Score</p>
                  <p className="text-sm font-semibold mt-0.5">{reason}</p>
                </div>
                <span className="font-display font-extrabold text-4xl shrink-0">{matchScore}%</span>
              </div>
            )}

            {/* Quick specs grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: ride.fuelType === 'electric' ? 'Range' : 'Mileage', value: `${ride.range} ${ride.rangeUnit}`, bg: 'bg-sky/30' },
                { label: 'Engine / Motor', value: ride.engine, bg: 'bg-sunny/40' },
                { label: 'Top Speed', value: `${ride.topSpeed} km/h`, bg: 'bg-coral/25' },
                { label: 'Weight / Seat', value: `${ride.weight}kg · ${ride.seatHeight}mm`, bg: 'bg-mint/35' },
              ].map((s) => (
                <div key={s.label} className={`${s.bg} p-3 rounded-2xl border-2 border-ink`}>
                  <p className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-700">
                    {s.label}
                  </p>
                  <p className="font-display font-extrabold text-sm sm:text-base mt-0.5 leading-tight">
                    {s.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Pros & Cons */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-white border-[2.5px] border-ink">
                <h3 className="font-display font-extrabold text-base flex items-center gap-2 mb-2 text-ink">
                  <span className="w-7 h-7 rounded-full bg-lime border-2 border-ink flex items-center justify-center">
                    <ThumbsUp className="w-3.5 h-3.5" />
                  </span>
                  Big Green Flags
                </h3>
                <ul className="space-y-1.5 text-sm">
                  {(ride.pros || []).map((p) => (
                    <li key={p} className="flex items-start gap-2">
                      <span className="font-bold text-green-600">+</span>
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-4 rounded-2xl bg-white border-[2.5px] border-ink">
                <h3 className="font-display font-extrabold text-base flex items-center gap-2 mb-2 text-ink">
                  <span className="w-7 h-7 rounded-full bg-coral border-2 border-ink flex items-center justify-center text-white">
                    <ThumbsDown className="w-3.5 h-3.5" />
                  </span>
                  Heads-Up Stuff
                </h3>
                <ul className="space-y-1.5 text-sm">
                  {(ride.cons || []).map((c) => (
                    <li key={c} className="flex items-start gap-2">
                      <span className="font-bold text-coral">−</span>
                      <span>{c}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Interactive monthly fuel/charging calculator */}
            <div className="p-4 rounded-2xl bg-sunny/30 border-[2.5px] border-ink">
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <h3 className="font-display font-extrabold text-base flex items-center gap-2">
                  <Calculator className="w-4 h-4" /> Monthly Pocket Damage Estimator
                </h3>
                <span className="font-mono font-bold text-xs bg-white px-2.5 py-1 rounded-full border-2 border-ink">
                  {dailyKm} km/day ({monthlyKm} km/mo)
                </span>
              </div>
              <input
                type="range"
                min={5}
                max={80}
                step={5}
                value={dailyKm}
                onChange={(e) => setDailyKm(Number(e.target.value))}
                className="w-full pop-range"
              />
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs text-neutral-700">
                  {ride.fuelType === 'electric'
                    ? 'Assumes ~₹0.35/km home charging.'
                    : 'Assumes ~₹105/L petrol.'}{' '}
                  That&apos;s about{' '}
                  <strong>{Math.max(1, Math.round(monthlyCost / 100))} plates of momos</strong> / month!
                </p>
                <p className="font-display font-extrabold text-2xl bg-white px-3 py-1 rounded-xl border-2 border-ink shadow-pop-sm">
                  ~{formatINR(monthlyCost)}/mo
                </p>
              </div>
            </div>

            {/* Extended specs (from Bike Bro AI lookups) */}
            {(ride.power || ride.torque || ride.transmission || ride.brakes) && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {ride.power && (
                  <div className="bg-white p-3 rounded-2xl border-2 border-ink">
                    <p className="text-[10px] font-mono font-bold uppercase text-neutral-600">Power</p>
                    <p className="font-display font-bold text-xs sm:text-sm mt-0.5">{ride.power}</p>
                  </div>
                )}
                {ride.torque && (
                  <div className="bg-white p-3 rounded-2xl border-2 border-ink">
                    <p className="text-[10px] font-mono font-bold uppercase text-neutral-600">Torque</p>
                    <p className="font-display font-bold text-xs sm:text-sm mt-0.5">{ride.torque}</p>
                  </div>
                )}
                {ride.transmission && (
                  <div className="bg-white p-3 rounded-2xl border-2 border-ink">
                    <p className="text-[10px] font-mono font-bold uppercase text-neutral-600">Gearbox</p>
                    <p className="font-display font-bold text-xs sm:text-sm mt-0.5">{ride.transmission}</p>
                  </div>
                )}
                {ride.brakes && (
                  <div className="bg-white p-3 rounded-2xl border-2 border-ink">
                    <p className="text-[10px] font-mono font-bold uppercase text-neutral-600">Brakes</p>
                    <p className="font-display font-bold text-xs sm:text-sm mt-0.5">{ride.brakes}</p>
                  </div>
                )}
              </div>
            )}

            {/* Action buttons */}
            <div className="flex flex-wrap gap-3 pt-1">
              <button
                type="button"
                onClick={() => toggleGarage(ride.id)}
                className={`pop-btn flex-1 py-3 px-5 text-sm sm:text-base ${
                  isSaved ? 'bg-pink text-white' : 'bg-white text-ink'
                }`}
              >
                <Heart className={`w-5 h-5 ${isSaved ? 'fill-white' : ''}`} />
                {isSaved ? 'Saved in Garage' : 'Park in Garage'}
              </button>
              <button
                type="button"
                onClick={() => toggleCompare(ride.id)}
                className={`pop-btn flex-1 py-3 px-5 text-sm sm:text-base ${
                  isComparing ? 'bg-grape text-white' : 'bg-lime text-ink'
                }`}
              >
                <Swords className="w-5 h-5" />
                {isComparing ? 'In Battle Ring ✓' : 'Add to Battle'}
              </button>
            </div>

            {/* Live BikeWale / BikeDekho price check */}
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <a
                href={ride.externalLinks?.bikewale || `https://www.bikewale.com/search/?q=${encodeURIComponent(ride.model)}`}
                target="_blank"
                rel="noreferrer"
                className="pop-btn bg-sky px-4 py-2 text-xs rounded-full"
              >
                Live Price on BikeWale <ExternalLink className="w-3.5 h-3.5" />
              </a>
              <a
                href={ride.externalLinks?.bikedekho || `https://www.bikedekho.com/search?q=${encodeURIComponent(ride.model)}`}
                target="_blank"
                rel="noreferrer"
                className="pop-btn bg-mint px-4 py-2 text-xs rounded-full"
              >
                Live Price on BikeDekho <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>

            {ride.source && (
              <p className="text-[11px] font-mono text-neutral-500 text-center">
                Data note: {ride.source}. Prices & specs are illustrative estimates; verify with local dealership.
              </p>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
