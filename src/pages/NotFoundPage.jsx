import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Home, Compass } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <section className="max-w-2xl mx-auto px-4 py-16 text-center">
      <motion.div
        initial={{ scale: 0.9, rotate: -2 }}
        animate={{ scale: 1, rotate: 0 }}
        className="pop-card-lg bg-sunny p-10 sm:p-12"
      >
        <p className="text-7xl mb-4">🚧</p>
        <span className="sticker bg-coral text-white mb-3">Error 404</span>
        <h1 className="font-display font-extrabold text-4xl sm:text-5xl mt-2">
          Wrong turn, bro!
        </h1>
        <p className="text-neutral-800 font-medium mt-3">
          Even Google Maps gave up on this road. Let&apos;s U-turn back to the showroom.
        </p>
        <div className="flex flex-wrap justify-center gap-3 mt-7">
          <Link to="/" className="pop-btn bg-lime px-6 py-3 rounded-2xl text-sm">
            <Home className="w-4 h-4" /> Back Home
          </Link>
          <Link to="/explore" className="pop-btn bg-white px-6 py-3 rounded-2xl text-sm">
            <Compass className="w-4 h-4" /> Explore Rides
          </Link>
        </div>
      </motion.div>
    </section>
  );
}
