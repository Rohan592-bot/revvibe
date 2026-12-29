import { Link } from 'react-router-dom';
import { Zap } from 'lucide-react';
import { useAppState } from '../context/AppStateContext';

export default function Footer() {
  const { catalog, catalogSource } = useAppState();
  const newCount = catalog.filter((v) => v.status === 'new').length;
  const upcomingCount = catalog.filter((v) => v.status === 'upcoming').length;

  return (
    <footer className="mt-16 border-t-[3px] border-ink bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="w-8 h-8 rounded-full bg-lime border-2 border-ink flex items-center justify-center">
              <Zap className="w-4 h-4 fill-ink text-ink" />
            </span>
            <span className="font-display font-extrabold text-xl">
              Rev<span className="text-coral">Vibe</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-neutral-600 max-w-md">
            Tracking <strong>{catalog.length}</strong> rides ({newCount} fresh launches, {upcomingCount}{' '}
            upcoming) via <code className="px-1.5 py-0.5 rounded bg-cream border border-ink/20 font-mono text-[11px]">{catalogSource === 'live' ? '/catalog.json (live)' : 'bundled catalog'}</code>.
            Prices &amp; specs are illustrative—always double-check your local showroom before booking!
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-sm font-display font-bold">
          <Link to="/explore" className="pop-btn bg-sky px-4 py-2 rounded-full">
            Explore
          </Link>
          <Link to="/questionnaire" className="pop-btn bg-pink px-4 py-2 rounded-full">
            Vibe Quiz
          </Link>
          <Link to="/ai" className="pop-btn bg-lime px-4 py-2 rounded-full">
            Bike Bro AI
          </Link>
          <Link to="/comparison" className="pop-btn bg-sunny px-4 py-2 rounded-full">
            Battle
          </Link>
          <Link to="/garage" className="pop-btn bg-mint px-4 py-2 rounded-full">
            Garage
          </Link>
        </div>
      </div>
    </footer>
  );
}
