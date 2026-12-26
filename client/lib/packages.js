export function parsePassengerCount(value) {
  const digits = String(value ?? "").replace(/[^\d]/g, "");
  const n = parseInt(digits, 10);
  return Number.isFinite(n) && n > 0 ? n : 1;
}

export function isRoundTrip(tripType) {
  const value = String(tripType || "").toLowerCase();
  return value === "round-trip" || value === "roundtrip" || value === "round trip";
}

export function tripMultiplier(tripType) {
  return isRoundTrip(tripType) ? 2 : 1;
}

export function passengerRate(unitPrice, tripType) {
  return (Number(unitPrice) || 0) * tripMultiplier(tripType);
}

export function bookingTotal(unitPrice, passengers, tripType) {
  return passengerRate(unitPrice, tripType) * parsePassengerCount(passengers);
}

export function matchPackage(packages, requestedName) {
  const list = Array.isArray(packages) ? packages : [];
  const needle = String(requestedName || "").trim().toLowerCase();
  if (!needle || needle === "meet-greet") return null;

  const exact = list.find((pkg) => String(pkg.name || "").toLowerCase() === needle);
  if (exact) return exact;

  const contains = list.find((pkg) => {
    const name = String(pkg.name || "").toLowerCase();
    return name.includes(needle) || needle.includes(name);
  });
  if (contains) return contains;

  if (needle.includes("suite")) {
    return list.find((pkg) => /suite/i.test(pkg.name || "")) || null;
  }
  if (needle.includes("terminal")) {
    return list.find((pkg) => /terminal/i.test(pkg.name || "")) || null;
  }
  if (needle.includes("meet") || needle.includes("greet")) {
    return list.find((pkg) => /meet|greet/i.test(pkg.name || "")) || null;
  }
  return null;
}
