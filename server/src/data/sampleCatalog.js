const sampleFleet = [
  {
    name: 'Mercedes-Benz E-Class',
    category: 'Sedan',
    capacity: 3,
    price: 120,
    description: 'Executive sedan for airport transfers and private chauffeur rides.',
    imageUrl: 'https://images.unsplash.com/photo-1617531653332-bd46c24f2068?auto=format&fit=crop&w=1400&q=80',
    isActive: true,
  },
  {
    name: 'Cadillac Escalade',
    category: 'SUV',
    capacity: 5,
    price: 190,
    description: 'Spacious luxury SUV with room for passengers and luggage.',
    imageUrl: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=1400&q=80',
    isActive: true,
  },
  {
    name: 'Mercedes-Benz V-Class',
    category: 'Van',
    capacity: 6,
    price: 175,
    description: 'Premium van for families and small groups with extra bags.',
    imageUrl: 'https://images.unsplash.com/photo-1464219789935-c2d9d9aba644?auto=format&fit=crop&w=1400&q=80',
    isActive: true,
  },
  {
    name: 'Mercedes-Benz Sprinter',
    category: 'Minibus',
    capacity: 12,
    price: 260,
    description: 'Group transfer vehicle for hotel, villa, and airport runs.',
    imageUrl: 'https://images.unsplash.com/photo-1570125909232-eb263c188f7e?auto=format&fit=crop&w=1400&q=80',
    isActive: true,
  },
];

const sampleRentalCars = [
  {
    name: 'Mini Car',
    category: 'Mini',
    seats: 5,
    transmission: 'Manual',
    pricePerDay: 35,
    imageUrl: 'https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=900&q=80',
    isActive: true,
  },
  {
    name: 'Economy',
    category: 'Economy',
    seats: 5,
    transmission: 'Automatic',
    pricePerDay: 40,
    imageUrl: 'https://images.unsplash.com/photo-1606664515524-ed2f786a0bd6?auto=format&fit=crop&w=900&q=80',
    isActive: true,
  },
  {
    name: 'Compact',
    category: 'Compact',
    seats: 5,
    transmission: 'Automatic',
    pricePerDay: 45,
    imageUrl: 'https://images.unsplash.com/photo-1619767886558-efdc259cde1a?auto=format&fit=crop&w=900&q=80',
    isActive: true,
  },
  {
    name: 'SUV',
    category: 'SUV',
    seats: 5,
    transmission: 'Automatic',
    pricePerDay: 75,
    imageUrl: 'https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80',
    isActive: true,
  },
];

const sampleRentalLocations = [
  { name: 'Princess Juliana International Airport (SXM)' },
  { name: 'Gustaf III Airport (SBH)' },
  { name: 'Philipsburg' },
  { name: 'Gustavia' },
];

const sampleTours = [
  {
    name: 'Scooter tours',
    slug: 'scooter-tours',
    category: 'Scooter tours',
    summary: 'A guided scooter ride along the coast, with stops for views and photos.',
    description: 'Ride with a guide on an easy island loop. The tour includes the scooter, a helmet, and time at the main lookout points. Riders need a valid license.',
    duration: '3 hours',
    price: 89,
    imageUrl: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1400&q=80',
    isActive: true,
    isPopular: true,
  },
  {
    name: 'Scooter rental',
    slug: 'scooter-rental',
    category: 'Scooter rental',
    summary: 'Take a scooter for the day and explore St. Maarten on your own.',
    description: 'Pick up a scooter in the morning and return it the same day. A helmet is included. This is a self-guided rental, not a guided tour.',
    duration: 'Full day',
    price: 55,
    imageUrl: 'https://images.unsplash.com/photo-1449426468159-d96dbf08f19f?auto=format&fit=crop&w=1400&q=80',
    isActive: true,
    isPopular: false,
  },
  {
    name: 'ATV tours',
    slug: 'atv-tours',
    category: 'ATV tours',
    summary: 'A guided ATV ride on dirt trails, beaches, and hillside tracks.',
    description: 'Follow a guide off the main roads. The tour includes the ATV, a safety briefing, and a helmet. No previous ATV experience is required.',
    duration: '2 hours',
    price: 120,
    imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?auto=format&fit=crop&w=1400&q=80',
    isActive: true,
    isPopular: true,
  },
  {
    name: 'ATV rental',
    slug: 'atv-rental',
    category: 'ATV rental',
    summary: 'Rent an ATV and set your own route for the day.',
    description: 'The rental includes the ATV, fuel for the booked time, and a helmet. A short safety briefing is given at pickup.',
    duration: 'Full day',
    price: 95,
    imageUrl: 'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1400&q=80',
    isActive: true,
    isPopular: false,
  },
  {
    name: 'Hiking tours',
    slug: 'hiking-tours',
    category: 'Hiking tours',
    summary: 'A guided walk with coastal views, shade stops, and a local guide.',
    description: 'Walk a marked island trail with a guide. The pace is moderate. Bring closed shoes and water. Pickup from the hotel can be arranged in the notes.',
    duration: '4 hours',
    price: 75,
    imageUrl: 'https://images.unsplash.com/photo-1551632811-561732d1e306?auto=format&fit=crop&w=1400&q=80',
    isActive: true,
    isPopular: false,
  },
];

const sampleAirlines = [
  { name: 'American Airlines', code: 'AA', isActive: true },
  { name: 'Delta Airlines', code: 'DL', isActive: true },
  { name: 'KLM Royal Dutch Airlines', code: 'KL', isActive: true },
  { name: 'United Airlines', code: 'UA', isActive: true },
];

async function seedIfEmpty(Model, label, rows) {
  if ((await Model.countDocuments()) > 0) return false;
  console.log(`Seeding ${label}...`);
  await Model.insertMany(rows);
  return true;
}

module.exports = {
  sampleFleet,
  sampleRentalCars,
  sampleRentalLocations,
  sampleTours,
  sampleAirlines,
  seedIfEmpty,
};
