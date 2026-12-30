import { motion } from 'framer-motion';
import { Heart, Swords, Sparkles, Zap, Flame, Clock, Eye } from 'lucide-react';
import BikeVisual from './BikeVisual';
import { formatINR } from '../catalog';
import { useAppState } from '../context/AppStateContext';

const STATUS_BADGES = {
  new: { label: 'NEW 2026', bg: 'bg-lime text-ink', icon: Flame },
  upcoming: { label: 'COMING SOON', bg: 'bg-grape text-white', icon: Clock },
  discontinued: { label: 'DISCONTINUED', bg: 'bg-ink text-sunny', icon: Clock },
};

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

export default function RideCard({ ride, matchScore, reason, isBest = false, index = 0 }) {
  const { garageIds, toggleGarage, compareIds, toggleCompare, setSelectedRide } = useAppState();
  const isSaved = garageIds.includes(ride.id);
  const isComparing = compareIds.includes(ride.id);
  const statusBadge = STATUS_BADGES[ride.status];
  const heroTint = BG_TINTS[ride.color] || 'bg-cream';

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.32) }}
      whileHover={{ y: -6, transition: { duration: 0.16 } }}
      className={`pop-card flex flex-col overflow-hidden group relative ${
        isBest ? 'ring-4 ring-coral ring-offset-2 ring-offset-cream' : ''
      }`}
    >
      {/* Top art stage */}
      <div
        onClick={() => setSelectedRide({ ride, matchScore, reason })}
        className={`relative p-4 pt-12 pb-3 cursor-pointer border-b-[2.5px] border-ink overflow-hidden striped-bg ${heroTint}`}
      >
        {/* Status & Best Match stickers */}
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
          {isBest && (
            <span className="sticker bg-coral text-white text-[10px] py-1 px-2.5 -rotate-2">
              <Sparkles className="w-3 h-3" /> #1 MATCH
            </span>
          )}
          {statusBadge && (
            <span className={`sticker ${statusBadge.bg} text-[10px] py-1 px-2.5 rotate-1`}>
              <statusBadge.icon className="w-3 h-3" />
              {statusBadge.label}
            </span>
          )}
          {ride.fuelType === 'electric' && (
            <span className="sticker bg-sunny text-ink text-[10px] py-1 px-2">
              <Zap className="w-3 h-3 fill-ink" /> EV
            </span>
          )}
        </div>

        {/* Save heart */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleGarage(ride.id);
          }}
          aria-label={isSaved ? `Remove ${ride.model} from garage` : `Save ${ride.model} to garage`}
          aria-pressed={isSaved}
          className={`absolute top-3 right-3 z-10 w-9 h-9 rounded-full border-2 border-ink flex items-center justify-center shadow-pop-sm transition-transform hover:scale-110 active:scale-95 ${
            isSaved ? 'bg-pink text-white' : 'bg-white text-ink hover:bg-pink/20'
          }`}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-white' : ''}`} />
        </button>

        {/* Model visual */}
        <motion.div
          className="h-36 sm:h-40 flex items-center justify-center"
          whileHover={{ scale: 1.04, x: 4 }}
          transition={{ type: 'spring', stiffness: 300, damping: 18 }}
        >
          <BikeVisual
            ride={ride}
            className="w-full h-full max-w-[320px] drop-shadow-sm"
          />
        </motion.div>

        {/* Meme tag ribbon */}
        {ride.memeTag && (
          <div className="mt-1 flex items-center justify-between gap-2">
            <span className="inline-block px-2.5 py-0.5 rounded-md bg-ink text-lime font-mono font-bold text-[10px] tracking-wider uppercase">
              {ride.memeTag}
            </span>
            <span className="text-[11px] font-bold text-ink/70 uppercase tracking-wide">
              {ride.type} · {ride.engine}
            </span>
          </div>
        )}
      </div>

      {/* Body */}
      <div className="p-4 flex flex-col flex-1 gap-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[11px] font-mono font-bold uppercase tracking-wider text-neutral-500">
              {ride.brand} · {ride.launchDate}
            </p>
            <h3 className="font-display font-extrabold text-lg sm:text-xl leading-tight mt-0.5">
              {ride.model}
            </h3>
          </div>
          <div className="text-right shrink-0">
            <p className="font-display font-extrabold text-lg sm:text-xl text-ink leading-none">
              {formatINR(ride.price)}
            </p>
            <p className="text-[11px] font-mono text-neutral-500 mt-0.5">
              {ride.status === 'upcoming' ? 'expected' : 'ex-showroom'}
            </p>
          </div>
        </div>

        {/* Stat pills */}
        <div className="flex flex-wrap gap-1.5">
          <span className="pop-chip bg-sky/30 text-ink font-mono">
            {ride.range} {ride.rangeUnit || 'km'}
          </span>
          <span className="pop-chip bg-sunny/50 text-ink font-mono">
            {ride.topSpeed} km/h
          </span>
          <span className="pop-chip bg-cream text-ink">
            {ride.vibe}
          </span>
        </div>

        {/* Match score bar (on quiz results) */}
        {typeof matchScore === 'number' && (
          <div className="p-2.5 rounded-2xl bg-cream border-2 border-ink">
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span>Match Vibe</span>
              <span className="font-mono text-sm font-extrabold">{matchScore}%</span>
            </div>
            <div className="h-3 w-full rounded-full bg-white border-2 border-ink overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${matchScore}%` }}
                transition={{ duration: 0.7, ease: 'easeOut', delay: 0.15 }}
                className="h-full bg-gradient-to-r from-lime via-sunny to-coral"
              />
            </div>
            {reason && <p className="text-xs text-neutral-700 mt-1.5 leading-snug">{reason}</p>}
          </div>
        )}

        {/* Meme roast / caption */}
        {ride.memeCaption && (
          <p className="text-xs italic text-neutral-600 bg-pink/10 border-l-4 border-pink px-3 py-2 rounded-r-xl leading-snug">
            “{ride.memeCaption}”
          </p>
        )}

        {/* Actions */}
        <div className="mt-auto pt-2 flex gap-2">
          <button
            type="button"
            onClick={() => setSelectedRide({ ride, matchScore, reason })}
            className="pop-btn flex-1 bg-cream text-ink py-2 px-3 text-xs sm:text-sm"
          >
            <Eye className="w-4 h-4" />
            Deets
          </button>
          <button
            type="button"
            onClick={() => toggleCompare(ride.id)}
            aria-pressed={isComparing}
            className={`pop-btn flex-1 py-2 px-3 text-xs sm:text-sm ${
              isComparing ? 'bg-grape text-white' : 'bg-lime text-ink'
            }`}
          >
            <Swords className="w-4 h-4" />
            {isComparing ? 'In Ring ✓' : 'Battle'}
          </button>
        </div>
      </div>
    </motion.article>
  );
}
