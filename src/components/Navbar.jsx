import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Heart, Swords, Sparkles, Compass, Menu, X, Zap, Bot } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAppState } from '../context/AppStateContext';

const links = [
  { to: '/explore', label: 'Explore', icon: Compass, color: 'bg-sky' },
  { to: '/questionnaire', label: 'Vibe Quiz', icon: Sparkles, color: 'bg-pink' },
  { to: '/ai', label: 'Bike Bro AI', icon: Bot, color: 'bg-lime' },
  { to: '/comparison', label: 'Battle', icon: Swords, color: 'bg-sunny' },
  { to: '/garage', label: 'Garage', icon: Heart, color: 'bg-mint' },
];

export default function Navbar() {
  const { garageIds, compareIds } = useAppState();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 px-3 sm:px-6 pt-3">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-3 bg-white/95 backdrop-blur border-[2.5px] border-ink rounded-full shadow-pop px-3 sm:px-5 py-2">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group" onClick={() => setOpen(false)}>
          <motion.span
            whileHover={{ rotate: 12, scale: 1.08 }}
            className="w-10 h-10 rounded-full bg-lime border-[2.5px] border-ink flex items-center justify-center shadow-pop-sm"
          >
            <Zap className="w-5 h-5 fill-ink text-ink" />
          </motion.span>
          <span className="font-display font-extrabold text-xl sm:text-2xl tracking-tight">
            Rev<span className="text-coral">Vibe</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-2" aria-label="Main navigation">
          {links.map(({ to, label, icon: Icon, color }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `relative inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-display font-bold text-sm border-2 transition-all ${
                  isActive
                    ? `${color} border-ink shadow-pop-sm -translate-y-0.5`
                    : 'border-transparent hover:border-ink hover:bg-cream'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
              {to === '/garage' && garageIds.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 text-[10px] leading-none rounded-full bg-ink text-lime font-mono">
                  {garageIds.length}
                </span>
              )}
              {to === '/comparison' && compareIds.length > 0 && (
                <span className="ml-0.5 px-1.5 py-0.5 text-[10px] leading-none rounded-full bg-coral text-white font-mono">
                  {compareIds.length}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Right CTA */}
        <div className="hidden md:flex items-center gap-2">
          <Link to="/questionnaire" className="pop-btn bg-coral text-white px-4 py-2 text-sm rounded-full">
            Find My Ride
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-label="Toggle menu"
          className="md:hidden pop-btn bg-sunny p-2 rounded-full"
        >
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -10, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -10, scale: 0.96 }}
            className="md:hidden max-w-7xl mx-auto mt-2 pop-card p-3 flex flex-col gap-2"
            aria-label="Mobile navigation"
          >
            {links.map(({ to, label, icon: Icon, color }) => (
              <NavLink
                key={to}
                to={to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between px-4 py-3 rounded-2xl border-2 font-display font-bold ${
                    isActive ? `${color} border-ink shadow-pop-sm` : 'border-transparent hover:bg-cream'
                  }`
                }
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-4 h-4" />
                  {label}
                </span>
                {to === '/garage' && garageIds.length > 0 && (
                  <span className="px-2 py-0.5 text-xs rounded-full bg-ink text-lime font-mono">
                    {garageIds.length}
                  </span>
                )}
                {to === '/comparison' && compareIds.length > 0 && (
                  <span className="px-2 py-0.5 text-xs rounded-full bg-coral text-white font-mono">
                    {compareIds.length}
                  </span>
                )}
              </NavLink>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
