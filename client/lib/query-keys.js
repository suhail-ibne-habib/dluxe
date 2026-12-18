export const queryKeys = {
  dashboard: ["dashboard"],
  settings: ["settings"],
  reservations: {
    all: ["reservations"],
    detail: (id) => ["reservations", id],
  },
  leads: {
    all: ["leads"],
    detail: (id) => ["leads", id],
  },
  customers: {
    all: ["customers"],
  },
  transactions: {
    all: ["transactions"],
  },
  locations: {
    all: ["locations"],
    detail: (id) => ["locations", id],
  },
  packages: {
    all: ["packages"],
    detail: (id) => ["packages", id],
  },
  tours: {
    all: ["tours"],
    bySlug: (slug) => ["tours", "slug", slug],
  },
  pages: {
    all: ["pages"],
  },
  testimonials: {
    all: ["testimonials"],
  },
  airlines: {
    all: ["airlines"],
  },
  rentalLocations: {
    all: ["rental-locations"],
  },
  rentalCars: {
    all: ["rental-cars"],
  },
  carServiceFleet: {
    all: ["car-service-fleet"],
  },
  rentals: {
    all: ["rentals"],
  },
  carServiceRequests: {
    all: ["car-service-requests"],
  },
  tourBookings: {
    all: ["tour-bookings"],
  },
  charters: {
    all: ["charters"],
  },
  airports: {
    bySlug: (slug) => ["airports", "slug", slug],
  },
  userReservations: {
    all: ["user-reservations"],
  },
};
