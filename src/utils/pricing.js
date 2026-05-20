/**
 * Cozy Haven Stay — Room Pricing Logic
 *
 * SINGLE BED: max 2 people. From person 2:  adult +40%, child +20%
 * DOUBLE BED:  max 4 people. From person 3:  adult +40%, child +20%
 * KING SIZE:   max 6 people. From person 5:  adult +40%, child +20%
 */

export const BED_TYPE_CONFIG = {
  SINGLE: { label: 'Single Bed', maxPeople: 2, freeGuests: 1 },
  DOUBLE: { label: 'Double Bed', maxPeople: 4, freeGuests: 2 },
  KING:   { label: 'King Size',  maxPeople: 6, freeGuests: 4 },
};

/**
 * Detect bed type from bedType string returned by backend
 */
export function getBedTypeKey(bedType = '') {
  const bt = bedType.toUpperCase();
  if (bt.includes('KING')) return 'KING';
  if (bt.includes('DOUBLE')) return 'DOUBLE';
  return 'SINGLE';
}

/**
 * Calculate total room fare
 * @param {number} baseFare    - per night base price
 * @param {string} bedType     - "SINGLE" | "DOUBLE" | "KING"
 * @param {number} adults      - number of adults (age > 14)
 * @param {number} children    - number of children
 * @param {number} nights      - number of nights
 */
export function calculateFare(baseFare, bedType, adults, children, nights = 1) {
  const key = getBedTypeKey(bedType);
  const config = BED_TYPE_CONFIG[key] || BED_TYPE_CONFIG.SINGLE;

  const totalGuests = (adults || 0) + (children || 0);
  const freeSlots   = config.freeGuests;

  // Extra adults = adults beyond free slots
  const extraAdults   = Math.max(0, adults - freeSlots);
  // Extra children fill remaining free slots
  const usedByAdults  = Math.min(adults, freeSlots);
  const remainingFree = Math.max(0, freeSlots - usedByAdults);
  const extraChildren = Math.max(0, children - remainingFree);

  const adultSurchargePerNight   = extraAdults   * 0.40 * baseFare;
  const childSurchargePerNight   = extraChildren * 0.20 * baseFare;
  const totalSurchargePerNight   = adultSurchargePerNight + childSurchargePerNight;

  const baseFareTotal  = baseFare * nights;
  const surchargeTotal = totalSurchargePerNight * nights;
  const totalAmount    = baseFareTotal + surchargeTotal;

  return {
    baseFare,
    baseFareTotal,
    surchargeTotal,
    totalAmount,
    nights,
    extraAdults,
    extraChildren,
    adultSurchargePerNight,
    childSurchargePerNight,
    config,
    totalGuests,
  };
}

/**
 * Number of nights between two date strings
 */
export function getNights(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0;
  const diff = new Date(checkOut) - new Date(checkIn);
  return Math.max(1, Math.round(diff / (1000 * 60 * 60 * 24)));
}

/**
 * Format as Indian currency
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
  }).format(amount || 0);
}

/**
 * Format date for display  e.g. "15 May 2026"
 */
export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
  });
}

/**
 * Today as YYYY-MM-DD
 */
export function today() {
  return new Date().toISOString().split('T')[0];
}

/**
 * Tomorrow as YYYY-MM-DD
 */
export function tomorrow() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}