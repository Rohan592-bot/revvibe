import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  Search,
  Sparkles,
  Send,
  ExternalLink,
  Heart,
  Swords,
  Eye,
  Flame,
  Loader2,
  AlertCircle,
  MessageSquare,
} from 'lucide-react';
import { useAppState } from '../context/AppStateContext';
import BikeVisual from '../components/BikeVisual';
import { formatINR } from '../catalog';

const LOOKUP_CHIPS = [
  'Royal Enfield Hunter 350',
  'KTM Duke 250',
  'TVS Ntorq 125',
  'Yamaha R15 V4',
  'Bajaj Chetak 3501',
  'Aprilia RS 457',
  'Honda SP 125',
  'Kawasaki Ninja 300',
];

const CHAT_CHIPS = [
  'Best mileage bike under ₹1.2L in India?',
  'Hunter 350 vs TVS Ronin vs Classic 350',
  'Is a used 2020 Yamaha R15 V3 worth buying?',
  'Top electric scooters for Bengaluru traffic',
  'Best beginner bike for college students?',
];

function renderMarkdownLite(text = '') {
  return text.split('\n').map((line, i) => {
    const trimmed = line.trim();
    if (!trimmed) return <div key={i} className="h-2" />;
    const isBullet = /^[-*•]\s+/.test(trimmed);
    const content = isBullet ? trimmed.replace(/^[-*•]\s+/, '') : trimmed;
    const parts = content.split(/(\*\*[^*]+\*\*)/g);
    const rendered = parts.map((p, idx) =>
      p.startsWith('**') && p.endsWith('**') ? (
        <strong key={idx} className="font-extrabold">
          {p.slice(2, -2)}
        </strong>
      ) : (
        <span key={idx}>{p}</span>
      )
    );
    if (isBullet) {
      return (
        <li key={i} className="ml-4 list-disc leading-relaxed">
          {rendered}
        </li>
      );
    }
    return (
      <p key={i} className="leading-relaxed">
        {rendered}
      </p>
    );
  });
}

export default function AiBikeHubPage() {
  const { addAiRide, aiRides, toggleGarage, garageIds, toggleCompare, compareIds, setSelectedRide } =
    useAppState();
  const [tab, setTab] = useState('lookup');

  // Lookup state
  const [query, setQuery] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState('');
  const [foundRide, setFoundRide] = useState(null);

  // Chat state
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      text: "Yo! I'm **Bike Bro AI** powered by Gemini. Ask me about **any new, old, used, or upcoming** bike or scooty in India — specs, prices, comparisons, or honest 'should I buy it?' verdicts!",
      sources: [],
    },
  ]);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatLoading]);

  const runLookup = async (rawQuery) => {
    const q = (rawQuery ?? query).trim();
    if (!q) return;
    setQuery(q);
    setLookupError('');
    setLookupLoading(true);
    try {
      const res = await fetch('/api/bike-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'lookup', query: q }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      setFoundRide(data.ride);
      addAiRide(data.ride);
    } catch (err) {
      setLookupError(err.message || 'Could not reach Bike Bro AI.');
    } finally {
      setLookupLoading(false);
    }
  };

  const sendChat = async (rawText) => {
    const text = (rawText ?? chatInput).trim();
    if (!text || chatLoading) return;
    setChatInput('');
    const nextHistory = [...messages, { role: 'user', text }];
    setMessages(nextHistory);
    setChatLoading(true);
    try {
      const res = await fetch('/api/bike-ai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: 'chat',
          messages: nextHistory.map(({ role, text: t }) => ({ role, text: t })),
        }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: data.reply,
          sources: data.sources || [],
          grounded: data.grounded,
          model: data.model,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: `Oops, hit a speed breaker: ${err.message || 'API error'}. Try again!`,
          isError: true,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Header */}
      <div className="pop-card-lg bg-lime p-6 sm:p-8 mb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <span className="sticker bg-ink text-lime mb-3 -rotate-1">
              <Bot className="w-4 h-4" /> Powered by Gemini AI
            </span>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl tracking-tight leading-none">
              Bike Bro AI Hub
            </h1>
            <p className="text-sm sm:text-base font-semibold text-ink/80 mt-2 max-w-2xl">
              Search <strong>any</strong> new, old, used, or upcoming Indian bike &amp; scooty — even if it&apos;s not in our showroom yet. Save results straight to your Garage or Battle Ring!
            </p>
          </div>

          <div className="flex gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTab('lookup')}
              className={`pop-btn px-5 py-2.5 text-sm rounded-full ${
                tab === 'lookup' ? 'bg-coral text-white' : 'bg-white text-ink'
              }`}
            >
              <Search className="w-4 h-4" /> Bike Lookup
            </button>
            <button
              type="button"
              onClick={() => setTab('chat')}
              className={`pop-btn px-5 py-2.5 text-sm rounded-full ${
                tab === 'chat' ? 'bg-grape text-white' : 'bg-white text-ink'
              }`}
            >
              <MessageSquare className="w-4 h-4" /> Ask AI Chat
            </button>
          </div>
        </div>
      </div>

      <AnimatePresence mode="wait">
        {tab === 'lookup' ? (
          <motion.div
            key="lookup-tab"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-6"
          >
            {/* Search form */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runLookup();
              }}
              className="pop-card bg-white p-5 sm:p-6"
            >
              <label htmlFor="ai-lookup-input" className="block font-display font-extrabold text-xl mb-3">
                Type literally any bike or scooty in India 👇
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500" />
                  <input
                    id="ai-lookup-input"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="e.g. Royal Enfield Hunter 350, 2018 Duke 200, Aprilia RS 457..."
                    className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-cream border-[2.5px] border-ink font-semibold text-sm sm:text-base focus:outline-none focus:ring-4 focus:ring-lime"
                  />
                </div>
                <button
                  type="submit"
                  disabled={lookupLoading || !query.trim()}
                  className="pop-btn bg-coral text-white px-7 py-3.5 rounded-2xl text-sm sm:text-base disabled:opacity-50 shrink-0"
                >
                  {lookupLoading ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" /> Fetching…
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5" /> Get Full Specs
                    </>
                  )}
                </button>
              </div>

              <div className="flex flex-wrap gap-2 mt-4">
                {LOOKUP_CHIPS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => runLookup(c)}
                    disabled={lookupLoading}
                    className="px-3 py-1.5 rounded-full bg-cream border-2 border-ink font-display font-bold text-xs hover:bg-sunny transition disabled:opacity-50"
                  >
                    {c}
                  </button>
                ))}
              </div>
            </form>

            {/* Error */}
            {lookupError && (
              <div className="pop-card bg-coral/15 border-coral p-4 flex items-center gap-3 text-sm font-bold text-ink">
                <AlertCircle className="w-5 h-5 text-coral shrink-0" />
                <span>{lookupError}</span>
              </div>
            )}

            {/* Found Ride Rich Card */}
            {foundRide && !lookupLoading && (
              <motion.div
                initial={{ opacity: 0, scale: 0.97, y: 16 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                className="pop-card-lg bg-white overflow-hidden"
              >
                <div className="p-6 bg-sky/25 border-b-[3px] border-ink striped-bg grid md:grid-cols-12 gap-6 items-center">
                  <div className="md:col-span-7">
                    <div className="flex flex-wrap gap-2 mb-3">
                      <span className="sticker bg-ink text-lime">
                        <Sparkles className="w-3.5 h-3.5" /> AI SPEC CARD
                      </span>
                      <span className="sticker bg-sunny text-ink">{foundRide.memeTag}</span>
                      <span className="sticker bg-white text-ink">{foundRide.launchDate}</span>
                    </div>
                    <p className="font-mono text-xs font-bold uppercase text-neutral-600">
                      {foundRide.brand} · {foundRide.fuelType} {foundRide.type}
                    </p>
                    <h2 className="font-display font-extrabold text-3xl sm:text-4xl leading-tight mt-0.5">
                      {foundRide.model}
                    </h2>
                    <div className="flex flex-wrap items-baseline gap-3 mt-2">
                      <p className="font-display font-extrabold text-3xl">{formatINR(foundRide.price)}</p>
                      {foundRide.onRoadEstimate && (
                        <span className="font-mono text-xs font-bold bg-white border-2 border-ink rounded-full px-2.5 py-1">
                          ~{formatINR(foundRide.onRoadEstimate)} on-road est.
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-mono text-neutral-600 mt-1">{foundRide.priceNote}</p>
                    <p className="text-sm font-medium mt-3">{foundRide.reason}</p>
                    <p className="text-xs italic bg-pink/20 border-l-4 border-pink px-3 py-2 rounded-r-xl mt-3">
                      “{foundRide.memeCaption}”
                    </p>
                  </div>

                  <div className="md:col-span-5 h-48 sm:h-56 flex items-center justify-center">
                    <BikeVisual ride={foundRide} className="w-full h-full max-w-[340px]" />
                  </div>
                </div>

                <div className="p-6 space-y-5">
                  {/* Specs Grid */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {[
                      { k: 'Engine / Motor', v: foundRide.engine, bg: 'bg-sunny/40' },
                      { k: foundRide.fuelType === 'electric' ? 'Range' : 'Mileage', v: `${foundRide.range} ${foundRide.rangeUnit}`, bg: 'bg-lime/50' },
                      { k: 'Power', v: foundRide.power || '—', bg: 'bg-coral/25' },
                      { k: 'Torque', v: foundRide.torque || '—', bg: 'bg-sky/35' },
                      { k: 'Gearbox', v: foundRide.transmission || '—', bg: 'bg-mint/35' },
                      { k: 'Brakes / ABS', v: foundRide.brakes || '—', bg: 'bg-pink/25' },
                      { k: 'Top Speed', v: `${foundRide.topSpeed} km/h`, bg: 'bg-cream' },
                      { k: 'Weight / Seat', v: `${foundRide.weight}kg · ${foundRide.seatHeight}mm`, bg: 'bg-cream' },
                    ].map((s) => (
                      <div key={s.k} className={`${s.bg} p-3 rounded-2xl border-2 border-ink`}>
                        <p className="text-[10px] font-mono font-bold uppercase text-neutral-600">{s.k}</p>
                        <p className="font-display font-extrabold text-sm mt-0.5 leading-snug">{s.v}</p>
                      </div>
                    ))}
                  </div>

                  {/* Variants & Rivals */}
                  {(foundRide.variants?.length > 0 || foundRide.rivals?.length > 0) && (
                    <div className="grid sm:grid-cols-2 gap-4">
                      {foundRide.variants?.length > 0 && (
                        <div className="p-4 rounded-2xl bg-cream border-2 border-ink">
                          <h3 className="font-display font-extrabold text-sm mb-2">Variants</h3>
                          <ul className="space-y-1 text-xs sm:text-sm font-semibold">
                            {foundRide.variants.map((v) => (
                              <li key={v}>• {v}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                      {foundRide.rivals?.length > 0 && (
                        <div className="p-4 rounded-2xl bg-cream border-2 border-ink">
                          <h3 className="font-display font-extrabold text-sm mb-2">Key Rivals</h3>
                          <div className="flex flex-wrap gap-2">
                            {foundRide.rivals.map((r) => (
                              <button
                                key={r}
                                type="button"
                                onClick={() => runLookup(r)}
                                className="px-3 py-1 rounded-full bg-white border-2 border-ink text-xs font-bold hover:bg-lime transition"
                              >
                                {r} →
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {/* Actions + live BikeWale/BikeDekho links */}
                  <div className="flex flex-wrap gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => setSelectedRide({ ride: foundRide })}
                      className="pop-btn bg-white px-5 py-2.5 text-sm rounded-2xl"
                    >
                      <Eye className="w-4 h-4" /> Pocket Damage Calc
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleGarage(foundRide.id)}
                      className={`pop-btn px-5 py-2.5 text-sm rounded-2xl ${
                        garageIds.includes(foundRide.id) ? 'bg-pink text-white' : 'bg-sunny text-ink'
                      }`}
                    >
                      <Heart className={`w-4 h-4 ${garageIds.includes(foundRide.id) ? 'fill-white' : ''}`} />
                      {garageIds.includes(foundRide.id) ? 'In Garage' : 'Park in Garage'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleCompare(foundRide.id)}
                      className={`pop-btn px-5 py-2.5 text-sm rounded-2xl ${
                        compareIds.includes(foundRide.id) ? 'bg-grape text-white' : 'bg-lime text-ink'
                      }`}
                    >
                      <Swords className="w-4 h-4" />
                      {compareIds.includes(foundRide.id) ? 'In Battle Ring ✓' : 'Add to Battle'}
                    </button>
                    {foundRide.externalLinks?.bikewale && (
                      <a
                        href={foundRide.externalLinks.bikewale}
                        target="_blank"
                        rel="noreferrer"
                        className="pop-btn bg-sky px-4 py-2.5 text-xs sm:text-sm rounded-2xl"
                      >
                        BikeWale Live <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {foundRide.externalLinks?.bikedekho && (
                      <a
                        href={foundRide.externalLinks.bikedekho}
                        target="_blank"
                        rel="noreferrer"
                        className="pop-btn bg-mint px-4 py-2.5 text-xs sm:text-sm rounded-2xl"
                      >
                        BikeDekho Live <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>

                  <p className="text-[11px] font-mono text-neutral-500">
                    Source: {foundRide.source}.
                    {!foundRide.grounded &&
                      ' (Tip: verify final live on-road price via the BikeWale / BikeDekho buttons above.)'}
                  </p>
                </div>
              </motion.div>
            )}

            {/* Recent AI lookups */}
            {aiRides.length > 0 && (
              <div className="pt-2">
                <h3 className="font-display font-extrabold text-xl mb-3 flex items-center gap-2">
                  <Flame className="w-5 h-5 text-coral" /> Recently looked up ({aiRides.length})
                </h3>
                <div className="flex flex-wrap gap-2">
                  {aiRides.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setFoundRide(r)}
                      className="pop-btn bg-white px-4 py-2 text-xs sm:text-sm rounded-full"
                    >
                      {r.model} · <span className="font-mono text-coral">{formatINR(r.price)}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="chat-tab"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="pop-card-lg bg-white flex flex-col overflow-hidden min-h-[540px]"
          >
            {/* Starter chips */}
            <div className="p-4 border-b-2 border-ink bg-cream flex flex-wrap gap-2">
              {CHAT_CHIPS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => sendChat(c)}
                  disabled={chatLoading}
                  className="px-3 py-1.5 rounded-full bg-white border-2 border-ink text-xs font-display font-bold hover:bg-sunny transition disabled:opacity-50"
                >
                  {c}
                </button>
              ))}
            </div>

            {/* Messages */}
            <div className="flex-1 p-5 space-y-4 overflow-y-auto max-h-[460px]">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] p-4 rounded-3xl border-[2.5px] border-ink shadow-pop-sm text-sm space-y-1.5 ${
                      m.role === 'user'
                        ? 'bg-coral text-white'
                        : m.isError
                        ? 'bg-coral/20 text-ink'
                        : 'bg-cream text-ink'
                    }`}
                  >
                    {m.role === 'assistant' && (
                      <p className="font-mono text-[10px] font-bold uppercase tracking-widest opacity-60">
                        Bike Bro AI {m.model ? `· ${m.model}` : ''}
                      </p>
                    )}
                    <div className="space-y-1">{renderMarkdownLite(m.text)}</div>
                    {m.sources?.length > 0 && (
                      <div className="pt-2 flex flex-wrap gap-1.5">
                        {m.sources.map((s) => (
                          <a
                            key={s.url}
                            href={s.url}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-ink text-[11px] font-bold hover:bg-lime"
                          >
                            {s.title} <ExternalLink className="w-3 h-3" />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="flex justify-start">
                  <div className="px-4 py-3 rounded-3xl border-[2.5px] border-ink bg-lime font-display font-bold text-sm inline-flex items-center gap-2 shadow-pop-sm">
                    <Loader2 className="w-4 h-4 animate-spin" /> Revving Gemini…
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendChat();
              }}
              className="p-4 border-t-[2.5px] border-ink bg-cream flex gap-3"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about any bike, mileage, used price, comparison..."
                className="flex-1 px-4 py-3 rounded-2xl bg-white border-[2.5px] border-ink font-semibold text-sm focus:outline-none focus:ring-4 focus:ring-lime"
              />
              <button
                type="submit"
                disabled={chatLoading || !chatInput.trim()}
                className="pop-btn bg-grape text-white px-5 py-3 rounded-2xl disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
