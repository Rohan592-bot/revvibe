import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, Swords, Compass } from 'lucide-react';
import RideCard from '../components/RideCard';
import { useAppState } from '../context/AppStateContext';

export default function GaragePage() {
  const { catalog, garageIds, setCompareIds } = useAppState();
  const navigate = useNavigate();

  const saved = garageIds
    .map((id) => catalog.find((v) => v.id === id))
    .filter(Boolean);

  const battleTopThree = () => {
    const ids = saved.slice(0, 3).map((v) => v.id);
    setCompareIds(ids);
    navigate(`/comparison?vehicles=${ids.join(',')}`);
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      <div className="pop-card-lg bg-mint/40 p-6 sm:p-8 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="sticker bg-pink text-ink mb-3 -rotate-1">
            <Heart className="w-4 h-4 fill-ink" /> Dream Garage ({saved.length})
          </span>
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-none">
            Your parked favorites
          </h1>
          <p className="text-sm sm:text-base font-medium text-neutral-700 mt-2">
            Saved locally on your device—no login, no spam, just vibes.
          </p>
        </div>

        {saved.length >= 2 && (
          <button
            type="button"
            onClick={battleTopThree}
            className="pop-btn bg-lime px-5 py-3 text-sm rounded-2xl shrink-0"
          >
            <Swords className="w-4 h-4" /> Battle Top {Math.min(3, saved.length)}
          </button>
        )}
      </div>

      {saved.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="pop-card bg-white p-12 text-center"
        >
          <p className="text-6xl mb-3">🕸️</p>
          <h2 className="font-display font-extrabold text-3xl">Your garage is echoing!</h2>
          <p className="text-neutral-600 text-sm sm:text-base mt-2 max-w-md mx-auto">
            Tap the heart icon on any bike or scooty to park it here while you decide.
          </p>
          <Link to="/explore" className="pop-btn bg-sky px-6 py-3 mt-6 text-sm rounded-2xl">
            <Compass className="w-4 h-4" /> Go Window Shopping
          </Link>
        </motion.div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {saved.map((ride, i) => (
            <RideCard key={ride.id} ride={ride} index={i} />
          ))}
        </div>
      )}
    </section>
  );
}
