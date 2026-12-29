import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ArrowRight, RotateCcw, Sparkles } from 'lucide-react';
import { DEFAULT_PREFERENCES } from '../recommendation';
import { formatINR } from '../catalog';
import { useAppState } from '../context/AppStateContext';

const STEP_META = [
  { label: 'Ride Type', color: 'bg-sky' },
  { label: 'Fuel Vibe', color: 'bg-lime' },
  { label: 'Budget', color: 'bg-sunny' },
  { label: 'Use Case', color: 'bg-pink' },
  { label: 'Daily km', color: 'bg-mint' },
  { label: 'Top Vibe', color: 'bg-coral' },
];

const BUDGET_PRESETS = [
  { label: 'Student Saver', min: 60000, max: 95000, desc: 'Under ₹95k' },
  { label: 'Sweet Spot', min: 90000, max: 150000, desc: '₹90k – ₹1.5L' },
  { label: 'Flex Mode', min: 140000, max: 250000, desc: '₹1.4L – ₹2.5L' },
  { label: 'Dream Garage', min: 60000, max: 750000, desc: 'Sky is the limit' },
];

const distanceHumor = (km) => {
  if (km <= 10) return 'Chill chai & college runs ☕';
  if (km <= 25) return 'Solid daily city hustle 🚦';
  if (km <= 45) return 'Half your life is in traffic jams 😅';
  return 'Basically a professional road warrior 🏁';
};

export default function Questionnaire() {
  const { preferences, setPreferences, resetPreferences } = useAppState();
  const location = useLocation();
  const navigate = useNavigate();

  const [form, setForm] = useState(() => ({
    ...DEFAULT_PREFERENCES,
    ...(location.state?.preferences || preferences),
  }));
  const [step, setStep] = useState(1);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    if (location.state?.preferences) {
      setForm({ ...DEFAULT_PREFERENCES, ...location.state.preferences });
    }
  }, [location.state]);

  const update = (key, val) => setForm((prev) => ({ ...prev, [key]: val }));
  const hasBudgetError = form.budgetMin > form.budgetMax;

  const next = () => {
    if (step === 3 && hasBudgetError) return;
    setDirection(1);
    setStep((s) => Math.min(STEP_META.length, s + 1));
  };

  const prev = () => {
    setDirection(-1);
    setStep((s) => Math.max(1, s - 1));
  };

  const handleReset = () => {
    resetPreferences();
    setForm(DEFAULT_PREFERENCES);
    setDirection(-1);
    setStep(1);
  };

  const submit = () => {
    if (hasBudgetError) return;
    setPreferences(form);
    navigate('/results', { state: { preferences: form } });
  };

  const variants = {
    enter: (dir) => ({ opacity: 0, x: dir > 0 ? 50 : -50, rotate: dir > 0 ? 1 : -1 }),
    center: { opacity: 1, x: 0, rotate: 0 },
    exit: (dir) => ({ opacity: 0, x: dir > 0 ? -50 : 50, rotate: dir > 0 ? -1 : 1 }),
  };

  const currentColor = STEP_META[step - 1].color;

  return (
    <section className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
      <div className="flex items-center justify-between gap-3 mb-5">
        <span className={`sticker ${currentColor} text-ink`}>
          Step {step} / {STEP_META.length} · {STEP_META[step - 1].label}
        </span>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 text-xs font-display font-bold px-3 py-1.5 rounded-full bg-white border-2 border-ink hover:bg-cream transition"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset Quiz
        </button>
      </div>

      {/* Progress pills */}
      <div className="grid grid-cols-6 gap-2 mb-6" aria-label="Quiz progress">
        {STEP_META.map((m, i) => (
          <button
            key={m.label}
            type="button"
            onClick={() => {
              setDirection(i + 1 > step ? 1 : -1);
              setStep(i + 1);
            }}
            aria-label={`Go to step ${i + 1}: ${m.label}`}
            className={`h-3.5 rounded-full border-2 border-ink transition-all ${
              i + 1 <= step ? m.color : 'bg-white'
            } ${i + 1 === step ? 'scale-y-125 shadow-pop-sm' : ''}`}
          />
        ))}
      </div>

      {/* Card deck */}
      <div className="pop-card-lg bg-white p-6 sm:p-10 min-h-[380px] flex flex-col justify-between overflow-hidden">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={step}
            custom={direction}
            variants={variants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ duration: 0.25, ease: 'easeOut' }}
            className="flex-1"
          >
            {step === 1 && (
              <div>
                <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight mb-2">
                  Two wheels, what&apos;s the flavor?
                </h1>
                <p className="text-neutral-600 text-sm sm:text-base mb-6">
                  Gears for the thrill, twist-and-go for the chill, or show us both!
                </p>
                <div className="grid sm:grid-cols-3 gap-4">
                  {[
                    { id: 'bike', emoji: '🏍️', title: 'Bike', desc: 'Gears, roar & highway aura', bg: 'bg-coral/25' },
                    { id: 'scooter', emoji: '🛵', title: 'Scooty', desc: 'Easy park, boot space & chai bags', bg: 'bg-sky/35' },
                    { id: 'either', emoji: '🤷', title: 'Either!', desc: 'Surprise me with the best vibe', bg: 'bg-lime/50' },
                  ].map((opt) => {
                    const active = form.vehicleType === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => update('vehicleType', opt.id)}
                        className={`p-5 rounded-3xl border-[2.5px] border-ink text-left transition-all ${
                          active
                            ? `${opt.bg} shadow-pop -translate-y-1 ring-2 ring-ink`
                            : 'bg-cream hover:bg-white shadow-pop-sm'
                        }`}
                      >
                        <span className="text-4xl block mb-3">{opt.emoji}</span>
                        <p className="font-display font-extrabold text-xl">{opt.title}</p>
                        <p className="text-xs font-medium text-neutral-700 mt-1">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 2 && (
              <div>
                <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight mb-2">
                  Petrol roar or silent EV?
                </h1>
                <p className="text-neutral-600 text-sm sm:text-base mb-6">
                  Pick your team—zero judgment (well, maybe slight EV bragging rights).
                </p>
                <div className="grid sm:grid-cols-3 gap-4">
                  {[
                    { id: 'electric', emoji: '⚡', title: 'Electric EV', desc: 'Say bye to petrol pumps forever', bg: 'bg-lime/60' },
                    { id: 'petrol', emoji: '⛽', title: 'Petrol', desc: 'Classic exhaust & instant refill', bg: 'bg-sunny/60' },
                    { id: 'either', emoji: '🤝', title: 'Open to Both', desc: 'Best deal wins, simple.', bg: 'bg-pink/35' },
                  ].map((opt) => {
                    const active = form.fuelType === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => update('fuelType', opt.id)}
                        className={`p-5 rounded-3xl border-[2.5px] border-ink text-left transition-all ${
                          active
                            ? `${opt.bg} shadow-pop -translate-y-1 ring-2 ring-ink`
                            : 'bg-cream hover:bg-white shadow-pop-sm'
                        }`}
                      >
                        <span className="text-4xl block mb-3">{opt.emoji}</span>
                        <p className="font-display font-extrabold text-xl">{opt.title}</p>
                        <p className="text-xs font-medium text-neutral-700 mt-1">{opt.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 3 && (
              <div>
                <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight mb-2">
                  How much damage to the wallet?
                </h1>
                <p className="text-neutral-600 text-sm sm:text-base mb-5">
                  Tap a quick preset or dial in your exact ex-showroom budget (INR).
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-6">
                  {BUDGET_PRESETS.map((p) => {
                    const active = form.budgetMin === p.min && form.budgetMax === p.max;
                    return (
                      <button
                        key={p.label}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, budgetMin: p.min, budgetMax: p.max }))}
                        className={`p-3 rounded-2xl border-2 border-ink text-left transition ${
                          active ? 'bg-sunny shadow-pop-sm -translate-y-0.5' : 'bg-cream hover:bg-white'
                        }`}
                      >
                        <p className="font-display font-extrabold text-xs sm:text-sm leading-tight">{p.label}</p>
                        <p className="font-mono text-[11px] text-neutral-600 mt-0.5">{p.desc}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-2xl bg-cream border-2 border-ink">
                    <label htmlFor="budget-min" className="block font-mono text-[11px] font-bold uppercase tracking-wider mb-1.5">
                      Min Budget (₹)
                    </label>
                    <input
                      id="budget-min"
                      type="number"
                      min={0}
                      step={5000}
                      value={form.budgetMin}
                      onChange={(e) => update('budgetMin', Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border-2 border-ink font-display font-extrabold text-lg focus:outline-none focus:ring-4 focus:ring-sunny"
                    />
                  </div>
                  <div className="p-4 rounded-2xl bg-cream border-2 border-ink">
                    <label htmlFor="budget-max" className="block font-mono text-[11px] font-bold uppercase tracking-wider mb-1.5">
                      Max Budget (₹)
                    </label>
                    <input
                      id="budget-max"
                      type="number"
                      min={0}
                      step={5000}
                      value={form.budgetMax}
                      onChange={(e) => update('budgetMax', Math.max(0, Number(e.target.value)))}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border-2 border-ink font-display font-extrabold text-lg focus:outline-none focus:ring-4 focus:ring-sunny"
                    />
                  </div>
                </div>
                <p className="font-mono text-xs font-bold mt-3 text-neutral-600">
                  Selected zone: <span className="text-ink">{formatINR(form.budgetMin)} → {formatINR(form.budgetMax)}</span>
                </p>
                {hasBudgetError && (
                  <p className="mt-2 text-sm font-bold text-coral">
                    Whoa! Minimum budget can&apos;t be bigger than max budget 😅
                  </p>
                )}
              </div>
            )}

            {step === 4 && (
              <div>
                <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight mb-2">
                  Where&apos;s this ride taking you?
                </h1>
                <p className="text-neutral-600 text-sm sm:text-base mb-6">
                  Be honest—even if &ldquo;Ladakh&rdquo; really means Starbucks &amp; back.
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {[
                    { id: 'commuting', label: '🏢 Daily Office / Work', desc: 'Survive bumper-to-bumper chaos', bg: 'bg-sky/35' },
                    { id: 'campus', label: '🎓 College / Campus', desc: 'Parking ease + main character looks', bg: 'bg-pink/35' },
                    { id: 'leisure', label: '🌄 Weekend & Road Trips', desc: 'Twisties, coffee rides & highway thump', bg: 'bg-sunny/50' },
                    { id: 'delivery', label: '📦 Heavy Hustle / Carry Stuff', desc: 'Big boot space & low running cost', bg: 'bg-mint/45' },
                    { id: 'mixed', label: '⚡ Everything Everywhere', desc: 'One trusty all-rounder for life', bg: 'bg-lime/55' },
                  ].map((u) => {
                    const active = form.primaryUse === u.id;
                    return (
                      <button
                        key={u.id}
                        type="button"
                        onClick={() => update('primaryUse', u.id)}
                        className={`p-4 rounded-2xl border-[2.5px] border-ink text-left transition-all ${
                          active ? `${u.bg} shadow-pop -translate-y-0.5 ring-2 ring-ink` : 'bg-cream hover:bg-white'
                        }`}
                      >
                        <p className="font-display font-extrabold text-base">{u.label}</p>
                        <p className="text-xs font-medium text-neutral-700 mt-0.5">{u.desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {step === 5 && (
              <div>
                <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight mb-2">
                  How many km a day, boss?
                </h1>
                <p className="text-neutral-600 text-sm sm:text-base mb-8">
                  Drag the slider to match your typical daily spin.
                </p>

                <div className="p-6 rounded-3xl bg-mint/25 border-[2.5px] border-ink text-center">
                  <p className="font-display font-extrabold text-6xl text-ink leading-none">
                    {form.dailyDistance}
                    <span className="text-2xl ml-1 text-neutral-700">km/day</span>
                  </p>
                  <p className="inline-block mt-3 px-3.5 py-1 rounded-full bg-white border-2 border-ink font-bold text-sm shadow-pop-sm">
                    {distanceHumor(form.dailyDistance)}
                  </p>

                  <input
                    type="range"
                    min={5}
                    max={80}
                    step={5}
                    value={form.dailyDistance}
                    onChange={(e) => update('dailyDistance', Number(e.target.value))}
                    className="w-full pop-range mt-7"
                  />
                  <div className="flex justify-between font-mono text-[11px] font-bold text-neutral-600 mt-2">
                    <span>5 km</span>
                    <span>40 km</span>
                    <span>80 km</span>
                  </div>
                </div>

                {/* Experience toggle bonus */}
                <div className="mt-6">
                  <p className="font-mono text-xs font-bold uppercase tracking-wider text-neutral-600 mb-2">
                    Your rider XP level:
                  </p>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'beginner', label: '🐣 Freshie' },
                      { id: 'intermediate', label: '😎 Confident' },
                      { id: 'pro', label: '🏁 Throttle Pro' },
                    ].map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => update('experience', lvl.id)}
                        className={`py-2.5 px-3 rounded-2xl border-2 border-ink font-display font-bold text-xs sm:text-sm transition ${
                          form.experience === lvl.id ? 'bg-sunny shadow-pop-sm -translate-y-0.5' : 'bg-cream hover:bg-white'
                        }`}
                      >
                        {lvl.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {step === 6 && (
              <div>
                <h1 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight mb-2">
                  Pick your #1 non-negotiable
                </h1>
                <p className="text-neutral-600 text-sm sm:text-base mb-5">
                  The one thing that makes you brag about your ride to friends.
                </p>
                <div className="grid sm:grid-cols-2 gap-3">
                  {[
                    { id: 'lowCost', label: '💸 Dad-Approved Mileage & Cost', bg: 'bg-lime/60' },
                    { id: 'comfort', label: '🛋️ Cloud-Like Comfort', bg: 'bg-sky/40' },
                    { id: 'performance', label: '🚀 Red-Light GP Speed', bg: 'bg-coral/35' },
                    { id: 'style', label: '✨ Pure Aura & Style', bg: 'bg-pink/40' },
                    { id: 'storage', label: '🧳 1BHK Boot Space', bg: 'bg-sunny/55' },
                    { id: 'eco', label: '🌿 Silent Eco / Smart EV', bg: 'bg-mint/50' },
                  ].map((p) => {
                    const active = form.priorities === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => update('priorities', p.id)}
                        className={`p-4 rounded-2xl border-[2.5px] border-ink text-left font-display font-bold text-sm sm:text-base transition-all ${
                          active ? `${p.bg} shadow-pop -translate-y-0.5 ring-2 ring-ink` : 'bg-cream hover:bg-white'
                        }`}
                      >
                        {p.label}
                      </button>
                    );
                  })}
                </div>

                <label className="mt-5 flex items-center gap-3 p-3.5 rounded-2xl bg-grape/15 border-2 border-ink cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.includeUpcoming}
                    onChange={(e) => update('includeUpcoming', e.target.checked)}
                    className="w-5 h-5 accent-grape cursor-pointer"
                  />
                  <span className="text-sm font-bold">
                    Include upcoming 2026–2027 hype drops in my matches
                  </span>
                </label>
              </div>
            )}
          </motion.div>
        </AnimatePresence>

        {/* Bottom nav */}
        <div className="flex items-center justify-between gap-3 pt-7 mt-7 border-t-2 border-dashed border-ink/25">
          {step > 1 ? (
            <button type="button" onClick={prev} className="pop-btn bg-white px-5 py-3 text-sm rounded-2xl">
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < STEP_META.length ? (
            <button
              type="button"
              onClick={next}
              disabled={step === 3 && hasBudgetError}
              className="pop-btn bg-lime px-7 py-3 text-sm sm:text-base rounded-2xl disabled:opacity-40"
            >
              Next <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={submit}
              className="pop-btn bg-coral text-white px-8 py-3.5 text-sm sm:text-base rounded-2xl shadow-pop"
            >
              <Sparkles className="w-5 h-5" /> Reveal My Matches!
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
