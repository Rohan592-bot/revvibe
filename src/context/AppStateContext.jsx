import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { loadCatalog, vehicles as initialVehicles } from '../catalog';
import { DEFAULT_PREFERENCES } from '../recommendation';

const AppStateContext = createContext(null);

const readJSON = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
};

export function AppStateProvider({ children }) {
  const [baseCatalog, setBaseCatalog] = useState(initialVehicles);
  const [aiRides, setAiRides] = useState(() => readJSON('revvibe_ai_rides', []));
  const [catalogSource, setCatalogSource] = useState('bundled');
  const [preferences, setPreferences] = useState(() =>
    readJSON('revvibe_prefs', DEFAULT_PREFERENCES)
  );
  const [garageIds, setGarageIds] = useState(() =>
    readJSON('revvibe_garage', ['tvs-raider-125', 'ather-rizta'])
  );
  const [compareIds, setCompareIds] = useState(() =>
    readJSON('revvibe_compare', [])
  );
  const [selectedRide, setSelectedRide] = useState(null);
  const [toast, setToast] = useState(null);

  // Merge curated catalog with any bikes the user discovered via Bike Bro AI
  const catalog = useMemo(() => {
    const seen = new Set(baseCatalog.map((v) => v.id));
    const extras = aiRides.filter((r) => r && r.id && !seen.has(r.id));
    return [...extras, ...baseCatalog];
  }, [baseCatalog, aiRides]);

  useEffect(() => {
    let active = true;
    loadCatalog().then((res) => {
      if (active) {
        setBaseCatalog(res.vehicles);
        setCatalogSource(res.source);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('revvibe_ai_rides', JSON.stringify(aiRides.slice(0, 30)));
    } catch {
      // ignore
    }
  }, [aiRides]);

  useEffect(() => {
    try {
      localStorage.setItem('revvibe_prefs', JSON.stringify(preferences));
    } catch {
      // ignore
    }
  }, [preferences]);

  useEffect(() => {
    try {
      localStorage.setItem('revvibe_garage', JSON.stringify(garageIds));
    } catch {
      // ignore
    }
  }, [garageIds]);

  useEffect(() => {
    try {
      localStorage.setItem('revvibe_compare', JSON.stringify(compareIds));
    } catch {
      // ignore
    }
  }, [compareIds]);

  const showToast = useCallback((message, tone = 'lime') => {
    const id = Date.now();
    setToast({ id, message, tone });
    setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 2400);
  }, []);

  const addAiRide = useCallback(
    (ride) => {
      if (!ride?.id) return;
      setAiRides((prev) => {
        const filtered = prev.filter((x) => x.id !== ride.id);
        return [ride, ...filtered].slice(0, 30);
      });
      showToast(`Added ${ride.model} to RevVibe!`, 'lime');
    },
    [showToast]
  );

  const toggleGarage = useCallback(
    (id) => {
      setGarageIds((prev) => {
        const exists = prev.includes(id);
        const ride = catalog.find((v) => v.id === id);
        if (exists) {
          showToast(`Removed ${ride?.brand || 'ride'} from garage`, 'coral');
          return prev.filter((x) => x !== id);
        }
        showToast(`Parked ${ride?.brand || 'ride'} in your garage!`, 'lime');
        return [...prev, id];
      });
    },
    [catalog, showToast]
  );

  const toggleCompare = useCallback(
    (id) => {
      setCompareIds((prev) => {
        if (prev.includes(id)) {
          showToast('Dropped from battle ring', 'sky');
          return prev.filter((x) => x !== id);
        }
        if (prev.length >= 3) {
          showToast('Max 3 rides in the battle ring, bro!', 'sunny');
          return prev;
        }
        const ride = catalog.find((v) => v.id === id);
        showToast(`Added ${ride?.brand || 'ride'} to compare!`, 'pink');
        return [...prev, id];
      });
    },
    [catalog, showToast]
  );

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    showToast('Comparison cleared', 'sky');
  }, [showToast]);

  const resetPreferences = useCallback(() => {
    setPreferences(DEFAULT_PREFERENCES);
  }, []);

  const value = {
    catalog,
    aiRides,
    addAiRide,
    catalogSource,
    preferences,
    setPreferences,
    resetPreferences,
    garageIds,
    toggleGarage,
    compareIds,
    setCompareIds,
    toggleCompare,
    clearCompare,
    selectedRide,
    setSelectedRide,
    showToast,
  };

  const toneMap = {
    lime: 'bg-lime text-ink',
    coral: 'bg-coral text-white',
    sky: 'bg-sky text-ink',
    pink: 'bg-pink text-ink',
    sunny: 'bg-sunny text-ink',
  };

  return (
    <AppStateContext.Provider value={value}>
      {children}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -24, scale: 0.9, rotate: -2 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, y: -24, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 420, damping: 24 }}
            className={`fixed top-20 right-4 z-[80] px-4 py-2.5 rounded-2xl border-[2.5px] border-ink shadow-pop font-display font-bold text-sm pointer-events-none ${
              toneMap[toast.tone] || toneMap.lime
            }`}
            role="status"
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </AppStateContext.Provider>
  );
}

export const useAppState = () => {
  const ctx = useContext(AppStateContext);
  if (!ctx) throw new Error('useAppState must be used inside AppStateProvider');
  return ctx;
};
