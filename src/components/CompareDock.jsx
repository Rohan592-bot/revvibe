import { AnimatePresence, motion } from 'framer-motion';
import { Swords, X, ArrowRight } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppState } from '../context/AppStateContext';

export default function CompareDock() {
  const { compareIds, catalog, toggleCompare, clearCompare } = useAppState();
  const navigate = useNavigate();
  const location = useLocation();

  if (compareIds.length === 0 || location.pathname === '/comparison') {
    return null;
  }

  const rides = compareIds
    .map((id) => catalog.find((v) => v.id === id))
    .filter(Boolean);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ y: 120, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 120, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className="fixed bottom-4 inset-x-3 z-50 flex justify-center pointer-events-none"
      >
        <div className="pointer-events-auto bg-ink text-cream border-[3px] border-lime rounded-full shadow-pop-lg px-4 py-2.5 flex items-center gap-3 max-w-full overflow-x-auto">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-lime font-display font-extrabold text-xs uppercase tracking-wider shrink-0">
            <Swords className="w-4 h-4" />
            Battle Ring ({rides.length}/3)
          </span>

          <div className="flex items-center gap-2 shrink-0">
            {rides.map((r) => (
              <span
                key={r.id}
                className="inline-flex items-center gap-1.5 pl-3 pr-1.5 py-1 rounded-full bg-white text-ink text-xs font-bold border-2 border-ink"
              >
                <span className="truncate max-w-[100px] sm:max-w-[130px]">{r.model}</span>
                <button
                  type="button"
                  onClick={() => toggleCompare(r.id)}
                  aria-label={`Remove ${r.model} from compare`}
                  className="p-0.5 rounded-full hover:bg-coral hover:text-white transition"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
            ))}
          </div>

          <button
            type="button"
            onClick={() => navigate(`/comparison?vehicles=${compareIds.join(',')}`)}
            className="shrink-0 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-lime text-ink font-display font-extrabold text-xs sm:text-sm border-2 border-ink hover:bg-sunny transition"
          >
            {rides.length >= 2 ? 'Compare Now' : 'View Ring'}
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={clearCompare}
            aria-label="Clear comparison"
            className="shrink-0 text-xs text-cream/70 hover:text-coral transition font-bold px-1"
          >
            Clear
          </button>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
