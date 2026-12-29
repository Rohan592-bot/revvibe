import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Compass,
  Flame,
  Clock,
  Zap,
  ArrowRight,
  Swords,
  ShieldCheck,
  Rocket,
  ChevronRight,
} from 'lucide-react';
import BikeVisual from '../components/BikeVisual';
import RideCard from '../components/RideCard';
import MemeWall from '../components/MemeWall';
import { formatINR } from '../catalog';
import { useAppState } from '../context/AppStateContext';

const TICKER_ITEMS = [
  '⚡ NEW: Honda Activa e: is finally here!',
  '🔥 Ather Rizta boot = basically a 1BHK',
  '🚀 Ultraviolette Tesseract coming early 2027',
  '💸 Dad approved: Splendor+ XTEC 2026 (~70 km/l)',
  '💥 Battle 3 bikes head-to-head',
  '😂 Red light GP champion energy',
  '🌙 Honda ADV 160 eats monsoon potholes',
  '✨ Find your dream ride in 60 seconds',
];

const VIBE_TILES = [
  { label: 'Fresh 2026 Drops', filter: 'new', bg: 'bg-lime', desc: 'Just landed in India', icon: Flame },
  { label: 'Upcoming Hype', filter: 'upcoming', bg: 'bg-grape text-white', desc: '2026–27 radar', icon: Clock },
  { label: 'Electric Ninjas', filter: 'ev', bg: 'bg-sky', desc: 'Zero petrol bills', icon: Zap },
  { label: 'Under ₹1 Lakh', filter: 'budget', bg: 'bg-sunny', desc: 'Student-wallet safe', icon: ShieldCheck },
  { label: 'Sporty Bikes', filter: 'bike', bg: 'bg-coral text-white', desc: 'Main character energy', icon: Rocket },
  { label: 'Comfy Scootys', filter: 'scooter', bg: 'bg-pink', desc: 'Twist, zip, repeat', icon: Compass },
];

export default function LandingPage() {
  const { catalog, setSelectedRide } = useAppState();
  const navigate = useNavigate();

  const spotlightPool = catalog.filter((v) =>
    ['tvs-raider-125', 'ather-rizta', 'honda-adv-160', 'ultraviolette-tesseract', 'royal-enfield-classic-350'].includes(v.id)
  );
  const heroSlides = spotlightPool.length > 0 ? spotlightPool : catalog.slice(0, 4);
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setSlideIdx((i) => (i + 1) % heroSlides.length);
    }, 3400);
    return () => clearInterval(timer);
  }, [heroSlides.length]);

  const activeSlide = heroSlides[slideIdx];
  const freshLaunches = catalog.filter((v) => v.status === 'new').slice(0, 3);
  const upcomingDrops = catalog.filter((v) => v.status === 'upcoming').slice(0, 3);

  return (
    <div className="overflow-x-hidden">
      {/* HERO */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-10">
        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          {/* Left Copy */}
          <div className="lg:col-span-7 relative">
            <motion.div
              initial={{ opacity: 0, y: -12, rotate: -3 }}
              animate={{ opacity: 1, y: 0, rotate: -2 }}
              className="sticker bg-sunny text-ink mb-5"
            >
              <Flame className="w-4 h-4 fill-coral text-coral" /> 2026–2027 Launches Live Now
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45 }}
              className="font-display font-extrabold text-5xl sm:text-6xl lg:text-7xl tracking-tight leading-[0.95] text-ink"
            >
              Find the ride that matches your{' '}
              <span className="relative inline-block">
                <span className="relative z-10 text-ink px-2">vibe</span>
                <span className="absolute inset-0 bg-lime border-[3px] border-ink rounded-2xl -rotate-2 shadow-pop-sm" />
              </span>
              , not just your dad&apos;s spreadsheet.
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12 }}
              className="text-base sm:text-xl font-medium text-neutral-700 mt-6 max-w-2xl leading-relaxed"
            >
              Take a spicy 60-second quiz, explore freshly launched &amp; upcoming Indian bikes and scootys,
              laugh at biker truths, and battle your top 3 picks side-by-side.
            </motion.p>

            {/* CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-wrap items-center gap-4 mt-8"
            >
              <Link
                to="/questionnaire"
                className="pop-btn bg-coral text-white px-7 py-4 text-base sm:text-lg rounded-2xl shadow-pop"
              >
                <Sparkles className="w-5 h-5" />
                Start Vibe Quiz
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                to="/explore"
                className="pop-btn bg-sky text-ink px-7 py-4 text-base sm:text-lg rounded-2xl shadow-pop"
              >
                <Compass className="w-5 h-5" />
                Explore Showroom
              </Link>
            </motion.div>

            {/* Mini stat stickers */}
            <div className="flex flex-wrap gap-3 mt-8">
              <span className="pop-chip bg-white py-1.5 px-3 shadow-pop-sm">
                🏍️ {catalog.length} Bikes &amp; Scootys
              </span>
              <span className="pop-chip bg-pink/30 py-1.5 px-3 shadow-pop-sm">
                😂 Certified Meme Mode
              </span>
              <span className="pop-chip bg-mint/40 py-1.5 px-3 shadow-pop-sm">
                ⚔️ 3-Way Spec Battle
              </span>
            </div>
          </div>

          {/* Right Animated Showroom Card */}
          <div className="lg:col-span-5 relative">
            {/* Floating decorative stickers */}
            <motion.span
              animate={{ y: [0, -8, 0] }}
              transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}
              className="hidden sm:inline-flex sticker bg-pink text-ink absolute -top-5 -left-6 z-20 -rotate-12"
            >
              SKRRRRT! 💨
            </motion.span>
            <motion.span
              animate={{ y: [0, 8, 0] }}
              transition={{ repeat: Infinity, duration: 3.8, ease: 'easeInOut' }}
              className="hidden sm:inline-flex sticker bg-sky text-ink absolute -bottom-4 -right-4 z-20 rotate-6"
            >
              NO CAP, REAL PICKS ⚡
            </motion.span>

            <motion.div
              initial={{ opacity: 0, scale: 0.92, rotate: 2 }}
              animate={{ opacity: 1, scale: 1, rotate: 1.5 }}
              whileHover={{ rotate: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="pop-card-lg bg-sunny p-5 sm:p-6 relative overflow-hidden"
            >
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="sticker bg-ink text-lime text-[10px] py-1 px-2.5">
                  NOW SPOTLIGHTING
                </span>
                <span className="font-mono font-bold text-xs bg-white border-2 border-ink rounded-full px-2.5 py-0.5">
                  {slideIdx + 1} / {heroSlides.length}
                </span>
              </div>

              <div
                onClick={() => activeSlide && setSelectedRide({ ride: activeSlide })}
                className="bg-cream border-[2.5px] border-ink rounded-3xl p-4 cursor-pointer striped-bg relative overflow-hidden min-h-[260px] flex flex-col justify-between"
              >
                <AnimatePresence mode="wait">
                  {activeSlide && (
                    <motion.div
                      key={activeSlide.id}
                      initial={{ opacity: 0, x: 40, rotate: 2 }}
                      animate={{ opacity: 1, x: 0, rotate: 0 }}
                      exit={{ opacity: 0, x: -40, rotate: -2 }}
                      transition={{ duration: 0.35 }}
                      className="flex flex-col justify-between flex-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="pop-chip bg-pink text-ink text-[10px]">
                          {activeSlide.memeTag}
                        </span>
                        {activeSlide.status !== 'available' && (
                          <span className={`pop-chip text-[10px] ${activeSlide.status === 'new' ? 'bg-lime' : 'bg-grape text-white'}`}>
                            {activeSlide.status === 'new' ? 'NEW 2026' : 'UPCOMING'}
                          </span>
                        )}
                      </div>

                      <div className="h-44 flex items-center justify-center my-1">
                        <BikeVisual
                          ride={activeSlide}
                          className="w-full h-full max-w-[320px]"
                        />
                      </div>

                      <div className="flex items-end justify-between gap-3">
                        <div>
                          <p className="font-mono text-[11px] font-bold text-neutral-500 uppercase">
                            {activeSlide.brand} · {activeSlide.vibe}
                          </p>
                          <h2 className="font-display font-extrabold text-xl sm:text-2xl leading-tight">
                            {activeSlide.model}
                          </h2>
                        </div>
                        <div className="text-right shrink-0">
                          <p className="font-display font-extrabold text-xl">
                            {formatINR(activeSlide.price)}
                          </p>
                          <p className="font-mono text-[11px] font-bold text-coral">
                            {activeSlide.range} {activeSlide.rangeUnit}
                          </p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* Dots */}
              <div className="flex items-center justify-between mt-4">
                <div className="flex gap-2">
                  {heroSlides.map((s, i) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSlideIdx(i)}
                      aria-label={`Show ${s.model}`}
                      className={`h-3 rounded-full border-2 border-ink transition-all ${
                        i === slideIdx ? 'w-9 bg-coral' : 'w-3 bg-white hover:bg-lime'
                      }`}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => activeSlide && setSelectedRide({ ride: activeSlide })}
                  className="text-xs font-display font-extrabold underline decoration-2 underline-offset-2 hover:text-coral transition"
                >
                  Tap for meme verdict →
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SCROLLING MARQUEE */}
      <div className="border-y-[3px] border-ink bg-ink text-lime py-3 overflow-hidden -rotate-[0.7deg] my-4">
        <div className="marquee-track flex w-max animate-marquee gap-8 font-display font-extrabold text-base sm:text-lg tracking-wide uppercase">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className="inline-flex items-center gap-6 whitespace-nowrap">
              {item}
              <span className="text-pink">★</span>
            </span>
          ))}
        </div>
      </div>

      {/* EXPLORE BY VIBE */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <span className="sticker bg-sky text-ink mb-2">Quick Portal</span>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight leading-none">
              Pick your rabbit hole
            </h2>
          </div>
          <Link to="/explore" className="pop-btn bg-white px-4 py-2 text-sm rounded-full">
            See all {catalog.length} rides <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {VIBE_TILES.map((tile, idx) => (
            <motion.button
              key={tile.filter}
              type="button"
              onClick={() => navigate(`/explore?filter=${tile.filter}`)}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -6, rotate: idx % 2 === 0 ? -1.5 : 1.5 }}
              className={`${tile.bg} border-[2.5px] border-ink rounded-3xl shadow-pop p-4 text-left flex flex-col justify-between min-h-[135px] transition-shadow hover:shadow-pop-lg`}
            >
              <span className="w-10 h-10 rounded-2xl bg-white text-ink border-2 border-ink flex items-center justify-center shadow-pop-sm">
                <tile.icon className="w-5 h-5" />
              </span>
              <div className="mt-4">
                <p className="font-display font-extrabold text-base leading-tight">{tile.label}</p>
                <p className="text-[11px] font-semibold opacity-80 mt-0.5">{tile.desc}</p>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* FRESH 2026 LAUNCHES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
          <div>
            <span className="sticker bg-lime text-ink mb-2 -rotate-1">
              <Flame className="w-4 h-4" /> Just Dropped
            </span>
            <h2 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight leading-none">
              Fresh 2026 launches
            </h2>
          </div>
          <Link to="/explore?filter=new" className="pop-btn bg-lime px-4 py-2 text-sm rounded-full">
            All new drops <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {freshLaunches.map((ride, i) => (
            <RideCard key={ride.id} ride={ride} index={i} />
          ))}
        </div>
      </section>

      {/* UPCOMING RADAR */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
        <div className="pop-card-lg bg-grape/15 p-6 sm:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-7">
            <div>
              <span className="sticker bg-grape text-white mb-2 rotate-1">
                <Clock className="w-4 h-4" /> Hype Radar
              </span>
              <h2 className="font-display font-extrabold text-3xl sm:text-4xl tracking-tight leading-none">
                Upcoming launches to watch
              </h2>
              <p className="text-sm font-medium text-neutral-700 mt-2 max-w-xl">
                Backed by a live JSON feed (<code className="font-mono text-xs bg-white px-1.5 py-0.5 rounded border border-ink/30">/catalog.json</code>) so new launches can drop in without rebuilding the app.
              </p>
            </div>
            <Link to="/explore?filter=upcoming" className="pop-btn bg-grape text-white px-4 py-2 text-sm rounded-full">
              Full radar <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {upcomingDrops.map((ride, i) => (
              <RideCard key={ride.id} ride={ride} index={i} />
            ))}
          </div>
        </div>
      </section>

      {/* MEME WALL */}
      <MemeWall />

      {/* BOTTOM CTA */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
        <motion.div
          whileHover={{ scale: 1.01 }}
          className="pop-card-lg bg-coral text-white p-8 sm:p-12 text-center relative overflow-hidden"
        >
          <span className="sticker bg-sunny text-ink mb-4 -rotate-2">
            <Swords className="w-4 h-4" /> Ready to settle the debate?
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl leading-tight">
            Still confused between Activa, Raider &amp; Ather?
          </h2>
          <p className="text-white/90 font-medium text-base sm:text-lg max-w-xl mx-auto mt-3">
            Let our goofy-smart vibe quiz crunch the numbers and crown your #1 ride in under a minute.
          </p>
          <div className="flex flex-wrap justify-center gap-4 mt-7">
            <Link to="/questionnaire" className="pop-btn bg-lime text-ink px-8 py-4 text-base sm:text-lg rounded-2xl">
              <Sparkles className="w-5 h-5" /> Take the Quiz
            </Link>
            <Link to="/comparison?vehicles=tvs-raider-125,ather-rizta" className="pop-btn bg-white text-ink px-8 py-4 text-base sm:text-lg rounded-2xl">
              <Swords className="w-5 h-5" /> Try Sample Battle
            </Link>
          </div>
        </motion.div>
      </section>
    </div>
  );
}
