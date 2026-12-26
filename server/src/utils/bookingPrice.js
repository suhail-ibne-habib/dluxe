function parsePassengerCount(value) {
  const n = parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

function isRoundTrip(tripType) {
  const value = String(tripType || '').toLowerCase();
  return value === 'round-trip' || value === 'roundtrip' || value === 'round trip';
}

function tripMultiplier(tripType) {
  return isRoundTrip(tripType) ? 2 : 1;
}

function bookingTotal(unitPrice, passengers, tripType) {
  return (Number(unitPrice) || 0) * parsePassengerCount(passengers) * tripMultiplier(tripType);
}

module.exports = {
  parsePassengerCount,
  isRoundTrip,
  tripMultiplier,
  bookingTotal,
};
