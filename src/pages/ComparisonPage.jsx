import { useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Swords, Trophy, Trash2, Plus, X, ArrowRight, Sparkles } from 'lucide-react';
import { formatINR } from '../catalog';
import { calculateMatchScore } from '../recommendation';
import { useAppState } from '../context/AppStateContext';
import BikeVisual from '../components/BikeVisual';

const WINNER_QUIPS = [
  'Throw hands (politely) in the comment section.',
  'Both are solid—pick the one that makes you look back after parking!',
  'Your wallet and your adrenaline are fighting right now.',
];

export default function ComparisonPage() {
  const { catalog, compareIds, setCompareIds, toggleCompare, clearCompare, preferences, setSelectedRide } =
    useAppState();
  const [searchParams, setSearchParams] = useSearchParams();

  // Sync from URL param on load if provided
  useEffect(() => {
    const param = searchParams.get('vehicles');
    if (param) {
      const ids = param
        .split(',')
        .map((s) => s.trim())
        .filter((id) => catalog.some((v) => v.id === id))
        .slice(0, 3);
      if (ids.length > 0) {
        setCompareIds(ids);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep URL tidy when compareIds changes
  useEffect(() => {
    if (compareIds.length > 0) {
      setSearchParams({ vehicles: compareIds.join(',') }, { replace: true });
    } else if (searchParams.has('vehicles')) {
      searchParams.delete('vehicles');
      setSearchParams(searchParams, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [compareIds]);

  const rides = useMemo(
    () => compareIds.map((id) => catalog.find((v) => v.id === id)).filter(Boolean),
    [compareIds, catalog]
  );

  const scoredMap = useMemo(() => {
    const res = calculateMatchScore(catalog, { ...preferences, includeUpcoming: true });
    return Object.fromEntries(res.map((r) => [r.vehicle.id, r.matchScore]));
  }, [catalog, preferences]);

  const availableToAdd = catalog.filter((v) => !compareIds.includes(v.id));

  // Winners per metric
  const cheapestPrice = rides.length ? Math.min(...rides.map((r) => r.price)) : 0;
  const maxRange = rides.length ? Math.max(...rides.map((r) => r.range)) : 0;
  const maxSpeed = rides.length ? Math.max(...rides.map((r) => r.topSpeed)) : 0;
  const lightestWeight = rides.length ? Math.min(...rides.map((r) => r.weight)) : 0;
  const highestMatch = rides.length ? Math.max(...rides.map((r) => scoredMap[r.id] || 0)) : 0;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <span className="sticker bg-sunny text-ink mb-3 -rotate-1">
            <Swords className="w-4 h-4" /> Battle Ring (Max 3)
          </span>
          <h1 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-none">
            Head-to-head showdown
          </h1>
          <p className="text-sm sm:text-base font-medium text-neutral-600 mt-2">
            {WINNER_QUIPS[rides.length % WINNER_QUIPS.length]}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {rides.length < 3 && (
            <div className="inline-flex items-center gap-1.5 bg-white border-[2.5px] border-ink rounded-full px-3 shadow-pop-sm">
              <Plus className="w-4 h-4 shrink-0" />
              <select
                defaultValue=""
                onChange={(e) => {
                  if (e.target.value) {
                    toggleCompare(e.target.value);
                    e.target.value = '';
                  }
                }}
                aria-label="Add a vehicle to compare"
                className="bg-transparent py-2 pr-2 font-display font-bold text-xs sm:text-sm focus:outline-none cursor-pointer max-w-[180px]"
              >
                <option value="" disabled>
                  Add a challenger…
                </option>
                {availableToAdd.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.model} ({formatINR(v.price)})
                  </option>
                ))}
              </select>
            </div>
          )}

          {rides.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="pop-btn bg-coral text-white px-4 py-2 text-xs sm:text-sm rounded-full"
            >
              <Trash2 className="w-4 h-4" /> Clear Ring
            </button>
          )}
        </div>
      </div>

      {/* Empty state */}
      {rides.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          className="pop-card-lg bg-sunny/35 p-10 sm:p-14 text-center"
        >
          <p className="text-6xl mb-4">🥊</p>
          <h2 className="font-display font-extrabold text-3xl sm:text-4xl">
            The Battle Ring is empty!
          </h2>
          <p className="text-neutral-700 font-medium mt-2 max-w-md mx-auto">
            Pick up to 3 bikes or scootys to settle who really deserves your hard-earned cash.
          </p>
          <div className="flex flex-wrap justify-center gap-3 mt-6">
            <button
              type="button"
              onClick={() => setCompareIds(['tvs-raider-125', 'ather-rizta', 'honda-adv-160'])}
              className="pop-btn bg-lime px-6 py-3 text-sm rounded-2xl"
            >
              Load Wild 3-Way Matchup
            </button>
            <Link to="/explore" className="pop-btn bg-white px-6 py-3 text-sm rounded-2xl">
              Pick from Showroom <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      ) : (
        <div className="space-y-8">
          {/* Fighter cards */}
          <div
            className={`grid gap-6 ${
              rides.length === 1
                ? 'max-w-md mx-auto'
                : rides.length === 2
                ? 'md:grid-cols-2'
                : 'md:grid-cols-3'
            }`}
          >
            {rides.map((ride, idx) => {
              const score = scoredMap[ride.id] || 0;
              const isChamp = rides.length > 1 && score === highestMatch;
              return (
                <motion.div
                  key={ride.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.08 }}
                  className={`pop-card overflow-hidden relative ${
                    isChamp ? 'ring-4 ring-coral ring-offset-2 ring-offset-cream' : ''
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => toggleCompare(ride.id)}
                    aria-label={`Remove ${ride.model}`}
                    className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white border-2 border-ink flex items-center justify-center hover:bg-coral hover:text-white transition"
                  >
                    <X className="w-4 h-4" />
                  </button>

                  {isChamp && (
                    <span className="sticker bg-coral text-white text-[10px] py-1 px-2.5 absolute top-3 left-3 z-10 -rotate-2">
                      <Trophy className="w-3 h-3" /> YOUR VIBE WINNER
                    </span>
                  )}

                  <div
                    onClick={() => setSelectedRide({ ride, matchScore: score })}
                    className="bg-cream p-5 pt-12 border-b-[2.5px] border-ink striped-bg cursor-pointer"
                  >
                    <BikeVisual
                      ride={ride}
                      className="w-full h-40"
                    />
                  </div>

                  <div className="p-5">
                    <p className="font-mono text-[11px] font-bold uppercase text-neutral-500">
                      {ride.brand} · {ride.fuelType} {ride.type}
                    </p>
                    <h2 className="font-display font-extrabold text-2xl leading-tight mt-0.5">
                      {ride.model}
                    </h2>
                    <p className="font-display font-extrabold text-2xl mt-2">
                      {formatINR(ride.price)}
                    </p>
                    <p className="text-xs italic text-neutral-600 bg-pink/15 border-l-4 border-pink px-3 py-2 rounded-r-xl mt-3">
                      “{ride.memeCaption}”
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Animated Stat Bars */}
          {rides.length >= 2 && (
            <div className="pop-card-lg bg-white p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="font-display font-extrabold text-2xl sm:text-3xl flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-coral" /> Animated Stat Races
                </h2>
                <span className="font-mono text-xs font-bold text-neutral-500">
                  🏆 marks the winner of each round
                </span>
              </div>

              {[
                {
                  label: '💸 Price (Lower = Wallet Happy)',
                  getVal: (r) => r.price,
                  format: (r) => formatINR(r.price),
                  isWinner: (r) => r.price === cheapestPrice,
                  pct: (r) => Math.max(18, (cheapestPrice / r.price) * 100),
                  bar: 'bg-sunny',
                },
                {
                  label: '⛽ Range / Mileage Score',
                  getVal: (r) => r.range,
                  format: (r) => `${r.range} ${r.rangeUnit}`,
                  isWinner: (r) => r.range === maxRange,
                  pct: (r) => (r.range / Math.max(maxRange, 1)) * 100,
                  bar: 'bg-sky',
                },
                {
                  label: '🚀 Top Speed (Claimed)',
                  getVal: (r) => r.topSpeed,
                  format: (r) => `${r.topSpeed} km/h`,
                  isWinner: (r) => r.topSpeed === maxSpeed,
                  pct: (r) => (r.topSpeed / Math.max(maxSpeed, 1)) * 100,
                  bar: 'bg-coral',
                },
                {
                  label: '🪶 Curb Weight (Lighter = Easy Flick)',
                  getVal: (r) => r.weight,
                  format: (r) => `${r.weight} kg`,
                  isWinner: (r) => r.weight === lightestWeight,
                  pct: (r) => Math.max(25, (lightestWeight / r.weight) * 100),
                  bar: 'bg-mint',
                },
                {
                  label: '✨ Quiz Vibe Match %',
                  getVal: (r) => scoredMap[r.id] || 0,
                  format: (r) => `${scoredMap[r.id] || 0}%`,
                  isWinner: (r) => (scoredMap[r.id] || 0) === highestMatch,
                  pct: (r) => scoredMap[r.id] || 0,
                  bar: 'bg-lime',
                },
              ].map((stat) => (
                <div key={stat.label} className="space-y-2.5">
                  <h3 className="font-display font-extrabold text-sm sm:text-base">{stat.label}</h3>
                  <div className="space-y-2">
                    {rides.map((r) => {
                      const win = stat.isWinner(r);
                      return (
                        <div key={r.id} className="grid grid-cols-12 gap-3 items-center">
                          <span className="col-span-4 sm:col-span-3 font-bold text-xs sm:text-sm truncate">
                            {win ? '🏆 ' : ''}
                            {r.model}
                          </span>
                          <div className="col-span-5 sm:col-span-7 h-6 rounded-full bg-cream border-2 border-ink overflow-hidden">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${Math.min(100, stat.pct(r))}%` }}
                              transition={{ duration: 0.65, ease: 'easeOut' }}
                              className={`h-full ${stat.bar} border-r-2 border-ink`}
                            />
                          </div>
                          <span className="col-span-3 sm:col-span-2 text-right font-mono font-bold text-xs sm:text-sm">
                            {stat.format(r)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Side-by-side spec table */}
          <div className="pop-card bg-white overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[540px]">
              <thead>
                <tr className="border-b-[2.5px] border-ink bg-cream">
                  <th className="p-4 font-display font-extrabold text-sm">Spec</th>
                  {rides.map((r) => (
                    <th key={r.id} className="p-4 font-display font-extrabold text-sm">
                      {r.model}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y-2 divide-ink/10 text-sm">
                {[
                  ['Status', (r) => (r.status === 'new' ? '🔥 New 2026' : r.status === 'upcoming' ? `⏳ Upcoming (${r.launchDate})` : 'Available')],
                  ['Engine / Motor', (r) => r.engine],
                  ['Seat Height', (r) => `${r.seatHeight} mm`],
                  ['Vibe', (r) => r.vibe],
                  ['Top Pro', (r) => r.pros?.[0] || '—'],
                  ['Heads-Up', (r) => r.cons?.[0] || '—'],
                ].map(([label, fn]) => (
                  <tr key={label} className="hover:bg-cream/60">
                    <td className="p-4 font-mono text-xs font-bold uppercase text-neutral-500">
                      {label}
                    </td>
                    {rides.map((r) => (
                      <td key={r.id} className="p-4 font-semibold">
                        {fn(r)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
