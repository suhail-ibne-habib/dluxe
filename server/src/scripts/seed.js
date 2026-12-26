require('dotenv').config();
const { connectMongo } = require('../config/mongo');
const { initAuth, getAuth } = require('../auth');
const {
  Package,
  Location,
  Airport,
  Setting,
  Testimonial,
  CarServiceVehicle,
  RentalCar,
  RentalLocation,
  Tour,
  Airline,
} = require('../models');
const {
  sampleFleet,
  sampleRentalCars,
  sampleRentalLocations,
  sampleTours,
  sampleAirlines,
  seedIfEmpty,
} = require('../data/sampleCatalog');

async function seed() {
  const { client, db } = await connectMongo();
  await initAuth(db, client);
  const auth = getAuth();

  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@dluxe.local';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const adminName = process.env.SEED_ADMIN_NAME || "D'LUXE Admin";

  if (!adminPassword || String(adminPassword).length < 10) {
    console.error('SEED_ADMIN_PASSWORD must be set in the environment (min 10 characters).');
    process.exit(1);
  }

  console.log('Seeding admin user...');
  try {
    await auth.api.signUpEmail({
      body: {
        email: adminEmail,
        password: adminPassword,
        name: adminName,
      },
    });
  } catch (e) {
    console.log('Admin signup skipped (may already exist):', e?.message || e);
  }

  // Promote to admin via direct Mongo update (reliable for bootstrap)
  await db.collection('user').updateOne(
    { email: adminEmail },
    { $set: { role: 'admin', banned: false } }
  );

  if ((await Package.countDocuments()) === 0) {
    console.log('Seeding packages...');
    await Package.insertMany([
      {
        name: 'VIP Meet & Greet',
        basePrice: 395,
        description: 'Essential airport meet and greet.',
        features: ['Meet and greet', 'Fast-track assistance'],
        isActive: true,
        isPopular: false,
        rankOrder: 1,
      },
      {
        name: 'VIP Terminal',
        basePrice: 1280,
        description: 'Standalone VIP terminal with tarmac transfer.',
        features: ['Private terminal', 'Tarmac transfer', 'Lounge access'],
        isActive: true,
        isPopular: true,
        rankOrder: 2,
      },
      {
        name: 'VIP Private Suite',
        basePrice: 1280,
        description: 'A secluded private suite with personal service.',
        features: ['Private suite', 'Personalized butler service', 'En-suite facilities'],
        isActive: true,
        isPopular: false,
        rankOrder: 3,
      },
    ]);
  }

  if ((await Location.countDocuments()) === 0) {
    console.log('Seeding locations...');
    const sxm = await Location.create({
      countryName: 'Sint Maarten',
      flagIcon: '🇸🇽',
    });
    await Airport.create({
      locationId: sxm._id,
      name: 'Princess Juliana International Airport (SXM)',
      link: '/airport/sxm',
      note: 'Caribbean gateway',
      excludedPackages: [],
      customPricing: [],
    });

    const sbh = await Location.create({
      countryName: 'Saint Barthélemy',
      flagIcon: 'blm',
    });
    await Airport.create({
      locationId: sbh._id,
      name: 'Gustaf III Airport (SBH)',
      link: '/airport/sbh',
      note: 'St. Barths',
      excludedPackages: [],
      customPricing: [],
    });
  }

  if ((await Setting.countDocuments()) === 0) {
    await Setting.insertMany([
      { key: 'whatsapp_number', value: '+590 690 69 50 79' },
      { key: 'logo', value: '/logo.png' },
    ]);
  }

  if ((await Testimonial.countDocuments()) === 0) {
    await Testimonial.create({
      authorName: 'Alex Morgan',
      authorTitle: 'Frequent Flyer',
      content: 'Seamless VIP arrival experience from curb to gate.',
      rating: 5,
      isFeatured: true,
      isPublished: true,
    });
  }

  await seedIfEmpty(CarServiceVehicle, 'car service fleet', sampleFleet);
  await seedIfEmpty(RentalCar, 'rental cars', sampleRentalCars);
  await seedIfEmpty(RentalLocation, 'rental locations', sampleRentalLocations);
  await seedIfEmpty(Tour, 'tours', sampleTours);
  await seedIfEmpty(Airline, 'airlines', sampleAirlines);

  console.log('Seed complete.');
  console.log(`Admin login: ${adminEmail} / ${adminPassword}`);
  await client.close();
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
