import { useState, useEffect, useMemo } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, RotateCcw, SlidersHorizontal, Swords, Heart, Eye } from 'lucide-react';
import { calculateMatchScore, DEFAULT_PREFERENCES } from '../recommendation';
import { formatINR } from '../catalog';
import { useAppState } from '../context/AppStateContext';
import BikeVisual from '../components/BikeVisual';
import RideCard from '../components/RideCard';

const PRIORITY_LABELS = {
  lowCost: 'Low Cost & Mileage',
  comfort: 'Comfort',
  performance: 'Speed & Thrills',
  style: 'Aura & Style',
  storage: 'Big Storage',
  eco: 'Eco / EV Tech',
};

const LOADING_QUIPS = [
  'Bribing the petrol pump guy for opinions…',
  'Checking if dad approves the mileage…',
  'Revving the algorithm to 11,000 RPM…',
];

export default function ResultsPage() {
  const { catalog, preferences, setPreferences, setSelectedRide, toggleGarage, garageIds, toggleCompare, compareIds } =
    useAppState();
  const location = useLocation();
  const navigate = useNavigate();

  const activePrefs = useMemo(
    () => ({ ...DEFAULT_PREFERENCES, ...(location.state?.preferences || preferences) }),
    [location.state, preferences]
  );

  const [includeUpcoming, setIncludeUpcoming] = useState(activePrefs.includeUpcoming);
  const [isCalculating, setIsCalculating] = useState(true);
  const [quipIdx, setQuipIdx] = useState(0);

  useEffect(() => {
    setIsCalculating(true);
    const qTimer = setInterval(() => setQuipIdx((i) => (i + 1) % LOADING_QUIPS.length), 320);
    const doneTimer = setTimeout(() => {
      setIsCalculating(false);
      clearInterval(qTimer);
    }, 850);
    return () => {
      clearInterval(qTimer);
      clearTimeout(doneTimer);
    };
  }, [activePrefs]);

  const ranked = useMemo(
    () => calculateMatchScore(catalog, { ...activePrefs, includeUpcoming }),
    [catalog, activePrefs, includeUpcoming]
  );

  const editPreferences = () => {
    setPreferences({ ...activePrefs, includeUpcoming });
    navigate('/questionnaire', { state: { preferences: { ...activePrefs, includeUpcoming } } });
  };

  if (isCalculating) {
    return (
      <section className="min-h-[70vh] flex flex-col items-center justify-center px-6 text-center">
        <motion.div
          animate={{ rotate: [-6, 6, -6], scale: [1, 1.06, 1] }}
          transition={{ repeat: Infinity, duration: 0.45 }}
          className="w-24 h-24 rounded-full bg-lime border-[3px] border-ink shadow-pop flex items-center justify-center text-5xl mb-6"
        >
          🏍️
        </motion.div>
        <p className="font-display font-extrabold text-3xl sm:text-4xl">
          Tuning your dream matches…
        </p>
        <p className="font-mono text-sm font-bold text-neutral-600 mt-2">
          {LOADING_QUIPS[quipIdx]}
        </p>
      </section>
    );
  }

  const best = ranked[0];
  const rest = ranked.slice(1, 12);

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="sticker bg-lime text-ink mb-3 -rotate-1">
            <Sparkles className="w-4 h-4" /> Match Report Ready
          </span>
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-none">
            Your top two-wheeler soulmates
          </h1>
          <div className="flex flex-wrap gap-2 mt-4">
            <span className="pop-chip bg-white">
              {activePrefs.vehicleType === 'either' ? 'Any Type' : activePrefs.vehicleType}
            </span>
            <span className="pop-chip bg-white">
              {activePrefs.fuelType === 'either' ? 'Petrol or EV' : activePrefs.fuelType}
            </span>
            <span className="pop-chip bg-sunny/60">
              {formatINR(activePrefs.budgetMin)} – {formatINR(activePrefs.budgetMax)}
            </span>
            <span className="pop-chip bg-sky/40">{activePrefs.dailyDistance} km/day</span>
            <span className="pop-chip bg-pink/40">{PRIORITY_LABELS[activePrefs.priorities]}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setIncludeUpcoming((v) => !v)}
            className={`pop-btn px-4 py-2 text-xs sm:text-sm rounded-full ${
              includeUpcoming ? 'bg-grape text-white' : 'bg-white text-ink'
            }`}
          >
            {includeUpcoming ? 'Upcoming: ON' : 'Upcoming: OFF'}
          </button>
          <button
            type="button"
            onClick={editPreferences}
            className="pop-btn bg-sky px-4 py-2 text-xs sm:text-sm rounded-full"
          >
            <SlidersHorizontal className="w-4 h-4" /> Edit Quiz
          </button>
          <Link to="/questionnaire" className="pop-btn bg-white px-4 py-2 text-xs sm:text-sm rounded-full">
            <RotateCcw className="w-4 h-4" /> Start Over
          </Link>
        </div>
      </div>

      {/* #1 Hero Match Spotlight */}
      {best && (
        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="pop-card-lg bg-lime p-6 sm:p-8 mb-10 relative overflow-hidden"
        >
          <div className="grid lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="sticker bg-coral text-white -rotate-2">
                  👑 #1 ULTIMATE MATCH
                </span>
                <span className="sticker bg-ink text-sunny">
                  {best.matchScore}% VIBE MATCH
                </span>
                {best.vehicle.status !== 'available' && (
                  <span className="sticker bg-white text-ink">
                    {best.vehicle.status === 'new' ? 'NEW 2026' : `UPCOMING ${best.vehicle.launchDate}`}
                  </span>
                )}
              </div>

              <h2 className="font-display font-extrabold text-3xl sm:text-5xl leading-none">
                {best.vehicle.model}
              </h2>
              <p className="font-display font-extrabold text-2xl sm:text-3xl mt-2">
                {formatINR(best.vehicle.price)}{' '}
                <span className="font-mono text-xs font-bold text-ink/70">
                  · {best.vehicle.range} {best.vehicle.rangeUnit} · {best.vehicle.topSpeed} km/h
                </span>
              </p>

              <p className="text-sm sm:text-base font-semibold text-ink/90 mt-3 max-w-2xl">
                {best.reason}
              </p>
              <p className="text-sm italic font-medium bg-white/80 border-2 border-ink rounded-2xl px-4 py-2.5 mt-3 max-w-xl">
                “{best.vehicle.memeCaption}”
              </p>

              {/* Score breakdown pills */}
              <div className="flex flex-wrap gap-2 mt-4">
                {best.breakdown.map((b) => (
                  <span
                    key={b.label}
                    className="px-2.5 py-1 rounded-xl bg-white border-2 border-ink font-mono text-[11px] font-bold"
                  >
                    {b.label}: {b.score}/{b.max}
                  </span>
                ))}
              </div>

              <div className="flex flex-wrap gap-3 mt-6">
                <button
                  type="button"
                  onClick={() => setSelectedRide({ ride: best.vehicle, matchScore: best.matchScore, reason: best.reason })}
                  className="pop-btn bg-white px-5 py-3 text-sm rounded-2xl"
                >
                  <Eye className="w-4 h-4" /> Full Specs &amp; Cost Calc
                </button>
                <button
                  type="button"
                  onClick={() => toggleCompare(best.vehicle.id)}
                  className={`pop-btn px-5 py-3 text-sm rounded-2xl ${
                    compareIds.includes(best.vehicle.id) ? 'bg-grape text-white' : 'bg-coral text-white'
                  }`}
                >
                  <Swords className="w-4 h-4" />
                  {compareIds.includes(best.vehicle.id) ? 'In Battle Ring ✓' : 'Add to Battle'}
                </button>
                <button
                  type="button"
                  onClick={() => toggleGarage(best.vehicle.id)}
                  className={`pop-btn px-4 py-3 text-sm rounded-2xl ${
                    garageIds.includes(best.vehicle.id) ? 'bg-pink text-white' : 'bg-sunny text-ink'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${garageIds.includes(best.vehicle.id) ? 'fill-white' : ''}`} />
                </button>
              </div>
            </div>

            <div className="lg:col-span-5 flex items-center justify-center">
              <div className="w-full max-w-sm bg-cream border-[3px] border-ink rounded-3xl shadow-pop p-5 striped-bg">
                <BikeVisual
                  ride={best.vehicle}
                  className="w-full h-52"
                />
                <div className="mt-3 text-center">
                  <span className="inline-block px-3 py-1 rounded-full bg-ink text-lime font-mono text-xs font-bold">
                    {best.vehicle.memeTag}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Other ranked matches */}
      <h3 className="font-display font-extrabold text-2xl sm:text-3xl mb-5">
        Strong runners-up ({rest.length})
      </h3>
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        {rest.map((item, i) => (
          <RideCard
            key={item.vehicle.id}
            ride={item.vehicle}
            matchScore={item.matchScore}
            reason={item.reason}
            index={i}
          />
        ))}
      </div>
    </section>
  );
}
