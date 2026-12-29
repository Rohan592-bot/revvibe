/**
 * Client-side recommendation engine that matches bikes & scooters
 * to user preferences with transparent score breakdowns and playful explanations.
 */

export const WEIGHTS = {
  vehicleType: 22,
  budget: 24,
  fuelType: 12,
  dailyDistance: 12,
  priorities: 18,
  useCase: 8,
  experience: 4,
};

export const DEFAULT_PREFERENCES = {
  vehicleType: 'either',
  fuelType: 'either',
  budgetMin: 60000,
  budgetMax: 160000,
  primaryUse: 'commuting',
  dailyDistance: 20,
  priorities: 'lowCost',
  experience: 'beginner',
  includeUpcoming: true,
};

const PRIORITY_KEYWORDS = {
  lowCost: ['low-cost', 'eco'],
  comfort: ['comfort', 'practical'],
  performance: ['performance', 'sporty'],
  style: ['style', 'premium', 'sporty', 'aggressive', 'classic'],
  storage: ['storage', 'practical'],
  eco: ['eco', 'tech'],
};

const USE_CASE_KEYWORDS = {
  commuting: ['low-cost', 'eco', 'comfort'],
  campus: ['storage', 'practical', 'sporty', 'low-cost'],
  leisure: ['style', 'premium', 'comfort', 'performance'],
  delivery: ['storage', 'practical', 'low-cost'],
  mixed: ['comfort', 'practical', 'eco'],
};

const EXPERIENCE_TIPS = {
  beginner: (v) => v.weight <= 135 && v.price <= 160000,
  intermediate: (v) => v.weight <= 170,
  pro: (v) => v.topSpeed >= 100 || v.performance.includes('performance'),
};

export const calculateMatchScore = (vehicleList, preferences) => {
  const prefs = { ...DEFAULT_PREFERENCES, ...preferences };

  const filtered = vehicleList.filter((v) => {
    if (!prefs.includeUpcoming && v.status === 'upcoming') return false;
    if (prefs.fuelType !== 'either' && v.fuelType !== prefs.fuelType) return false;
    return true;
  });

  // Fall back to full list (with upcoming filter) only if fuel filter leaves zero matches
  const pool =
    filtered.length > 0
      ? filtered
      : prefs.includeUpcoming
      ? vehicleList
      : vehicleList.filter((v) => v.status !== 'upcoming');

  return pool
    .map((vehicle) => {
      const breakdown = [];
      const matches = [];
      let total = 0;

      // 1. Vehicle type
      const typeMatch = prefs.vehicleType === 'either' || vehicle.type === prefs.vehicleType;
      const typePts = typeMatch ? WEIGHTS.vehicleType : 0;
      total += typePts;
      if (typeMatch) matches.push('type');
      breakdown.push({ label: 'Type', score: typePts, max: WEIGHTS.vehicleType });

      // 2. Budget
      let budgetPts = 0;
      if (vehicle.price >= prefs.budgetMin && vehicle.price <= prefs.budgetMax) {
        budgetPts = WEIGHTS.budget;
        matches.push('budget');
      } else if (vehicle.price > prefs.budgetMax && vehicle.price <= prefs.budgetMax * 1.15) {
        budgetPts = Math.round(WEIGHTS.budget * 0.55);
        matches.push('budget-close');
      } else if (vehicle.price < prefs.budgetMin && vehicle.price >= prefs.budgetMin * 0.8) {
        budgetPts = Math.round(WEIGHTS.budget * 0.7);
        matches.push('budget-under');
      }
      total += budgetPts;
      breakdown.push({ label: 'Budget', score: budgetPts, max: WEIGHTS.budget });

      // 3. Fuel type
      const fuelMatch = prefs.fuelType === 'either' || vehicle.fuelType === prefs.fuelType;
      const fuelPts = fuelMatch ? WEIGHTS.fuelType : 0;
      total += fuelPts;
      if (fuelMatch) matches.push('fuel');
      breakdown.push({ label: 'Fuel', score: fuelPts, max: WEIGHTS.fuelType });

      // 4. Daily distance / range
      let distPts = 0;
      const effectiveRange =
        vehicle.fuelType === 'electric' ? vehicle.range : vehicle.range * 2;
      if (effectiveRange >= prefs.dailyDistance * 1.5) {
        distPts = WEIGHTS.dailyDistance;
        matches.push('distance');
      } else if (effectiveRange >= prefs.dailyDistance) {
        distPts = Math.round(WEIGHTS.dailyDistance * 0.65);
      }
      total += distPts;
      breakdown.push({ label: 'Range', score: distPts, max: WEIGHTS.dailyDistance });

      // 5. Priority match
      const tags = [...(vehicle.comfort || []), ...(vehicle.performance || []), ...(vehicle.style || [])];
      const pKeys = PRIORITY_KEYWORDS[prefs.priorities] || [];
      const pHits = pKeys.filter((k) => tags.includes(k)).length;
      const priorityPts = pHits > 0 ? Math.min(WEIGHTS.priorities, Math.round(WEIGHTS.priorities * (pHits >= 2 ? 1 : 0.8))) : 0;
      total += priorityPts;
      if (pHits > 0) matches.push('priority');
      breakdown.push({ label: 'Vibe', score: priorityPts, max: WEIGHTS.priorities });

      // 6. Use case
      const bestForMatch = Array.isArray(vehicle.bestFor) && vehicle.bestFor.includes(prefs.primaryUse);
      const uKeys = USE_CASE_KEYWORDS[prefs.primaryUse] || [];
      const uTagMatch = uKeys.some((k) => tags.includes(k));
      const usePts = bestForMatch ? WEIGHTS.useCase : uTagMatch ? Math.round(WEIGHTS.useCase * 0.6) : 0;
      total += usePts;
      if (usePts > 0) matches.push('useCase');
      breakdown.push({ label: 'Use', score: usePts, max: WEIGHTS.useCase });

      // 7. Experience level
      const expChecker = EXPERIENCE_TIPS[prefs.experience] || (() => true);
      const expPts = expChecker(vehicle) ? WEIGHTS.experience : Math.round(WEIGHTS.experience * 0.4);
      total += expPts;
      breakdown.push({ label: 'Skill', score: expPts, max: WEIGHTS.experience });

      const matchScore = Math.min(100, Math.round(total));

      return {
        vehicle,
        matchScore,
        breakdown,
        matches,
        reason: generateExplanation(vehicle, matches, prefs),
      };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
};

const PRIORITY_NAMES = {
  lowCost: 'saving cash & fuel',
  comfort: 'cloud-like comfort',
  performance: 'pure throttle thrills',
  style: 'turning heads everywhere',
  storage: 'carrying your whole life',
  eco: 'clean electric vibes',
};

const generateExplanation = (vehicle, matches, prefs) => {
  const parts = [];

  if (vehicle.status === 'new') {
    parts.push(`Fresh ${vehicle.launchDate} launch!`);
  } else if (vehicle.status === 'upcoming') {
    parts.push(`Upcoming hype drop (${vehicle.launchDate}).`);
  }

  if (matches.includes('budget')) {
    parts.push('Sits right inside your budget.');
  } else if (matches.includes('budget-under')) {
    parts.push('Leaves extra cash for a killer helmet.');
  } else if (matches.includes('budget-close')) {
    parts.push('Just a tiny stretch above budget—kinda worth it.');
  } else if (vehicle.price > prefs.budgetMax) {
    parts.push('Over budget, so treat it as dream-garage inspo.');
  }

  if (matches.includes('fuel') && prefs.fuelType === 'electric') {
    parts.push('Zero petrol bills, instant torque.');
  }

  if (matches.includes('priority')) {
    parts.push(`Built for ${PRIORITY_NAMES[prefs.priorities] || 'your vibe'}.`);
  }

  if (matches.includes('distance')) {
    parts.push(`Easily covers ${prefs.dailyDistance} km/day.`);
  }

  return parts.join(' ');
};
