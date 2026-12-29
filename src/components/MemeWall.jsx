import { useState } from 'react';
import { motion } from 'framer-motion';
import { Laugh, Flame } from 'lucide-react';

const MEMES = [
  {
    id: 'm1',
    tag: 'POV: PETROL PUMP',
    bg: 'bg-sunny',
    rotate: '-1.5deg',
    top: 'Me pulling up on my 199cc bike for ₹100 petrol',
    bottom: 'Attendant: "Bhaiya, bas hawa bhar du ya tank bhi dikha du?"',
    punch: '😭 35 km/l life hits different',
  },
  {
    id: 'm2',
    tag: 'DAD CHECKLIST',
    bg: 'bg-lime',
    rotate: '1.2deg',
    top: 'Me: "Papa, dual-channel ABS, 4-valve liquid-cooled..."',
    bottom: 'Dad: "Mileage kitna deti hai?"',
    punch: '🏆 Splendor stays undefeated',
  },
  {
    id: 'm3',
    tag: 'EV PLOT TWIST',
    bg: 'bg-sky',
    rotate: '-1deg',
    top: 'Buying an EV scooter to save ₹2,000/month on petrol',
    bottom: 'Spending ₹2,500/month ordering iced coffee with the "savings"',
    punch: '⚡ Boy math = Biker math',
  },
  {
    id: 'm4',
    tag: 'CLASSIC 350 SYNDROME',
    bg: 'bg-pink',
    rotate: '1.5deg',
    top: 'Day 1: "I just need something chill for college."',
    bottom: 'Day 4: Buys saddlebags, fog lights & starts calling highways "the mountains."',
    punch: '🏔️ Ladakh trip loading…',
  },
];

export default function MemeWall() {
  const [likes, setLikes] = useState({ m1: 142, m2: 289, m3: 176, m4: 234 });
  const [liked, setLiked] = useState({});

  const toggleLike = (id) => {
    setLiked((prev) => {
      const next = !prev[id];
      setLikes((l) => ({ ...l, [id]: l[id] + (next ? 1 : -1) }));
      return { ...prev, [id]: next };
    });
  };

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="sticker bg-pink text-ink mb-3 -rotate-1">
            <Laugh className="w-4 h-4" /> Biker Meme Wall
          </span>
          <h2 className="font-display font-extrabold text-3xl sm:text-5xl tracking-tight leading-none">
            If you know, you <span className="bg-sunny px-2 border-2 border-ink inline-block -rotate-1">know</span>
          </h2>
        </div>
        <p className="text-sm font-semibold text-neutral-600 max-w-sm">
          Real truths every Indian bike &amp; scooty lover argues about in the group chat at 1 AM.
        </p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {MEMES.map((m, idx) => (
          <motion.div
            key={m.id}
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.35, delay: idx * 0.06 }}
            whileHover={{ rotate: 0, scale: 1.03, y: -4 }}
            style={{ rotate: m.rotate }}
            className={`${m.bg} border-[3px] border-ink rounded-3xl shadow-pop p-5 flex flex-col justify-between gap-4 transition-shadow hover:shadow-pop-lg`}
          >
            <div>
              <span className="inline-block px-2.5 py-1 rounded-full bg-ink text-white font-mono text-[10px] font-bold tracking-widest mb-3">
                {m.tag}
              </span>
              <p className="font-display font-extrabold text-base sm:text-lg leading-snug text-ink">
                {m.top}
              </p>
              <div className="my-2.5 border-t-2 border-dashed border-ink/40" />
              <p className="font-semibold text-sm text-ink/90 leading-snug">
                {m.bottom}
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2">
              <span className="text-xs font-bold bg-white/80 border-2 border-ink rounded-full px-2.5 py-1">
                {m.punch}
              </span>
              <button
                type="button"
                onClick={() => toggleLike(m.id)}
                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border-2 border-ink font-mono text-xs font-bold transition ${
                  liked[m.id] ? 'bg-coral text-white scale-105' : 'bg-white text-ink hover:bg-cream'
                }`}
                aria-label="React to meme"
              >
                <Flame className={`w-3.5 h-3.5 ${liked[m.id] ? 'fill-white' : ''}`} />
                {likes[m.id]}
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
