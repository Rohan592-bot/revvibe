import { useState, useMemo, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Sparkles, Flame, Clock, Zap, SlidersHorizontal, X, Bot } from 'lucide-react';
import RideCard from '../components/RideCard';
import { useAppState } from '../context/AppStateContext';

const FILTERS = [
  { id: 'all', label: 'All Rides', bg: 'bg-white' },
  { id: 'new', label: '🔥 New 2026', bg: 'bg-lime' },
  { id: 'upcoming', label: '⏳ Upcoming', bg: 'bg-grape text-white' },
  { id: 'discontinued', label: '🏛️ Discontinued', bg: 'bg-ink text-sunny' },
  { id: 'ev', label: '⚡ Electric EVs', bg: 'bg-sunny' },
  { id: 'bike', label: '🏍️ Bikes', bg: 'bg-coral text-white' },
  { id: 'scooter', label: '🛵 Scootys', bg: 'bg-sky' },
  { id: 'budget', label: '💸 Under ₹1L', bg: 'bg-mint' },
  { id: 'mileage', label: '⛽ Range / Mileage Kings', bg: 'bg-pink' },
];

export default function ExplorePage() {
  const { catalog } = useAppState();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialFilter = searchParams.get('filter') || 'all';

  const [activeFilter, setActiveFilter] = useState(initialFilter);
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState('featured');
  const [visibleCount, setVisibleCount] = useState(24);

  useEffect(() => {
    const f = searchParams.get('filter');
    if (f && FILTERS.some((x) => x.id === f)) {
      setActiveFilter(f);
    }
  }, [searchParams]);

  const handleFilterChange = (id) => {
    setActiveFilter(id);
    setVisibleCount(24);
    if (id === 'all') {
      searchParams.delete('filter');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ filter: id }, { replace: true });
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = catalog.filter((v) => {
      if (activeFilter === 'new' && v.status !== 'new') return false;
      if (activeFilter === 'upcoming' && v.status !== 'upcoming') return false;
      if (activeFilter === 'discontinued' && v.status !== 'discontinued') return false;
      if (activeFilter === 'ev' && v.fuelType !== 'electric') return false;
      if (activeFilter === 'bike' && v.type !== 'bike') return false;
      if (activeFilter === 'scooter' && v.type !== 'scooter') return false;
      if (activeFilter === 'budget' && v.price > 100000) return false;
      if (activeFilter === 'mileage') {
        const isHighPetrol = v.fuelType === 'petrol' && v.range >= 55;
        const isHighEV = v.fuelType === 'electric' && v.range >= 150;
        if (!isHighPetrol && !isHighEV) return false;
      }
      if (q) {
        const hay = `${v.model} ${v.brand} ${v.vibe} ${v.memeTag} ${v.engine} ${v.type} ${v.fuelType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'speed') return [...list].sort((a, b) => b.topSpeed - a.topSpeed);
    if (sortBy === 'range') return [...list].sort((a, b) => b.range - a.range);

    // Featured puts new launches first, then upcoming, then classics
    const order = { new: 0, upcoming: 1, available: 2 };
    return [...list].sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9));
  }, [catalog, activeFilter, query, sortBy]);

  const newCount = catalog.filter((v) => v.status === 'new').length;
  const upcomingCount = catalog.filter((v) => v.status === 'upcoming').length;
  const evCount = catalog.filter((v) => v.fuelType === 'electric').length;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Header */}
      <div className="pop-card-lg bg-sky/30 p-6 sm:p-8 mb-8 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <span className="sticker bg-sunny text-ink mb-3 -rotate-1">
              Showroom Mode · {catalog.length} Rides
            </span>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-none">
              Explore every ride
            </h1>
            <p className="text-sm sm:text-base font-medium text-neutral-700 mt-2 max-w-xl">
              Scroll, filter, peek meme verdicts, park favorites in your Garage, or toss up to 3 bikes into the Battle Ring.
            </p>
            <div className="flex flex-wrap gap-2 mt-4">
              <span className="pop-chip bg-lime"><Flame className="w-3.5 h-3.5" /> {newCount} New 2026</span>
              <span className="pop-chip bg-grape text-white"><Clock className="w-3.5 h-3.5" /> {upcomingCount} Upcoming</span>
              <span className="pop-chip bg-white"><Zap className="w-3.5 h-3.5 fill-sunny" /> {evCount} Electric</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 shrink-0">
            <Link to="/ai" className="pop-btn bg-lime text-ink px-5 py-3 rounded-2xl text-sm">
              <Bot className="w-5 h-5" /> Lookup Any Bike (AI)
            </Link>
            <Link to="/questionnaire" className="pop-btn bg-coral text-white px-5 py-3 rounded-2xl text-sm">
              <Sparkles className="w-5 h-5" /> Take Quiz
            </Link>
          </div>
        </div>
      </div>

      {/* Search & Sort Bar */}
      <div className="flex flex-col sm:flex-row gap-3 mb-5">
        <div className="relative flex-1">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search brand, model, 'mileage', 'electric', 'Activa'..."
            className="w-full pl-12 pr-10 py-3.5 rounded-2xl bg-white border-[2.5px] border-ink shadow-pop-sm font-semibold text-sm focus:outline-none focus:ring-4 focus:ring-lime"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-cream"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 bg-white border-[2.5px] border-ink rounded-2xl shadow-pop-sm px-3">
          <SlidersHorizontal className="w-4 h-4 text-ink shrink-0" />
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort rides"
            className="bg-transparent py-3 pr-2 font-display font-bold text-sm focus:outline-none cursor-pointer"
          >
            <option value="featured">Sort: Fresh Launches First</option>
            <option value="price-asc">Price: Low → High</option>
            <option value="price-desc">Price: High → Low</option>
            <option value="speed">Top Speed: Fastest First</option>
            <option value="range">Mileage / Range: Highest</option>
          </select>
        </div>
      </div>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2 mb-7">
        {FILTERS.map((f) => {
          const active = activeFilter === f.id;
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => handleFilterChange(f.id)}
              className={`px-4 py-2 rounded-full border-[2.5px] border-ink font-display font-bold text-xs sm:text-sm transition-all ${
                active
                  ? `${f.bg} shadow-pop-sm -translate-y-0.5 ring-2 ring-ink`
                  : 'bg-white/80 hover:bg-white text-ink'
              }`}
            >
              {f.label}
            </button>
          );
        })}
      </div>

      {/* Results count */}
      <p className="font-mono text-xs font-bold uppercase tracking-wider text-neutral-500 mb-4">
        Showing {Math.min(visibleCount, filtered.length)} of {filtered.length} matching rides ({catalog.length} total)
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="pop-card bg-white p-10 text-center"
        >
          <p className="text-5xl mb-3">🕵️‍♂️</p>
          <h2 className="font-display font-extrabold text-2xl">
            No ride matched that search, bro!
          </h2>
          <p className="text-neutral-600 text-sm mt-1">
            Try clearing the filter or searching for &ldquo;Ather&rdquo;, &ldquo;Hero&rdquo;, or &ldquo;EV&rdquo;.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-5">
            <Link to={`/ai`} className="pop-btn bg-coral text-white px-6 py-2.5 text-sm rounded-full">
              <Bot className="w-4 h-4" /> Ask Bike Bro AI
            </Link>
            <button
              type="button"
              onClick={() => {
                setQuery('');
                handleFilterChange('all');
              }}
              className="pop-btn bg-lime px-6 py-2.5 text-sm rounded-full"
            >
              Reset Showroom
            </button>
          </div>
        </motion.div>
      ) : (
        <>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.slice(0, visibleCount).map((ride, i) => (
              <RideCard key={ride.id} ride={ride} index={i} />
            ))}
          </div>
          {filtered.length > visibleCount && (
            <div className="text-center mt-8">
              <button
                type="button"
                onClick={() => setVisibleCount((c) => c + 24)}
                className="pop-btn bg-sunny px-8 py-3 text-sm rounded-full"
              >
                Show More ({filtered.length - visibleCount} left) ↓
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
