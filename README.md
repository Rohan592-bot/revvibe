# RevVibe — Colorful Gen-Z Bike & Scooty Finder

A bright, playful, animated React + Tailwind CSS + Framer Motion web app for Indian two-wheeler lovers. Features biker memes, bespoke colorful SVG bike art, fresh 2026 launches, an upcoming EV/bike radar, a 6-step vibe quiz, head-to-head spec battles, a monthly fuel-vs-EV calculator, and a saved Dream Garage.

## Run Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## What's Inside

- **Landing Page (`/`)**: Kinetic neo-brutalist hero with auto-cycling spotlight bike card, scrolling meme & launch ticker, quick vibe portals, Fresh 2026 Launches, Upcoming Hype Radar, and an interactive **Biker Meme Wall**.
- **Explore Showroom (`/explore`)**: Search & filter all 20 rides by *New 2026*, *Upcoming*, *EV*, *Bikes*, *Scootys*, *Under ₹1L*, or *Range/Mileage Kings*, plus sorting.
- **Vibe Quiz (`/questionnaire`)**: Animated 6-step card-deck quiz (Type, Fuel, Budget presets, Use Case, Daily km + XP level, Top Priority + Include Upcoming toggle). Remembers your answers when clicking **Edit Quiz**.
- **Match Results (`/results`)**: Playful revving loader → #1 Hero Match spotlight with score breakdown pills → ranked cards with match % bars.
- **Battle Ring (`/comparison`)**: Compare up to 3 rides side-by-side with animated stat races, winner trophy badges, spec table, and a quick "Add a challenger" picker.
- **Dream Garage (`/garage`)**: Favorites saved locally in `localStorage` with one-click battle launch.
- **Ride Detail Modal**: Full specs, pros/cons, biker meme verdict, and interactive **Monthly Pocket Damage Estimator** (petrol vs home EV charging).

## Keeping Newly Launched Bikes & Scooters Updated

The app loads its catalog dynamically from `public/catalog.json` (with a bundled fallback in `src/catalog.js`). To add newly launched or upcoming bikes without changing any React code:

1. Add an entry to `public/catalog.json` (or host the JSON externally and set `VITE_CATALOG_URL` in `.env`).
2. Set `status` to `"new"`, `"upcoming"`, or `"available"` and set `launchDate` (e.g., `"2026"` or `"Early 2027"`).
3. Choose an `illustration` variant: `"sport"`, `"commuter"`, `"cruiser"`, `"adventure"`, `"scooter"`, or `"ev-scooter"`.
4. Add a `memeTag`, `memeCaption`, `color`, and `accent` hex so it pops on the showroom grid.

> **Note:** Prices, mileage/range, and upcoming launch dates are illustrative estimates for exploration and fun. Always verify final specs and on-road prices at your local dealership.
