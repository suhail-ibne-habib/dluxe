const { db, nextId } = require('./db');

async function seedTestimonials() {
  const count = await db().collection('testimonials').countDocuments();
  if (count > 0) return;
  const samples = [
    {
      author_name: 'Amelia Brooks',
      author_title: 'Private traveler',
      author_image_url: 'https://i.pravatar.cc/150?img=5',
      content: 'From the moment we landed at SXM, everything felt handled. Fast track, luggage, and a calm handoff to our driver.',
      rating: 5,
      is_featured: true,
      is_published: true,
    },
    {
      author_name: 'James Ortega',
      author_title: 'Family vacation',
      author_image_url: 'https://i.pravatar.cc/150?img=12',
      content: 'Our charter and car service were coordinated perfectly. The team answered every message and made the trip effortless.',
      rating: 5,
      is_featured: false,
      is_published: true,
    },
    {
      author_name: 'Sophie Laurent',
      author_title: 'Saint Barths guest',
      author_image_url: 'https://i.pravatar.cc/150?img=32',
      content: 'VIP meet and greet was seamless. Clear communication, polished service, and no waiting in lines.',
      rating: 5,
      is_featured: false,
      is_published: true,
    },
    {
      author_name: 'Daniel Hayes',
      author_title: 'Business traveler',
      author_image_url: 'https://i.pravatar.cc/150?img=15',
      content: 'Booked the hourly car service for meetings around the island. The BMW was clean, on time, and exactly as described.',
      rating: 5,
      is_featured: false,
      is_published: true,
    },
    {
      author_name: 'Chloe Nguyen',
      author_title: 'Honeymoon',
      author_image_url: 'https://i.pravatar.cc/150?img=47',
      content: 'The scooter tour and airport VIP package made our first day special. Highly recommend D\'LUXE for arrivals.',
      rating: 5,
      is_featured: false,
      is_published: true,
    },
  ];
  let id = await nextId('testimonials');
  const docs = samples.map((item, index) => ({
    ...item,
    id: id + index,
    created_at: new Date(),
  }));
  if (docs.length > 1) {
    await db().collection('counters').updateOne({ _id: 'testimonials' }, { $set: { seq: id + docs.length - 1 } });
  }
  await db().collection('testimonials').insertMany(docs);
}

async function ensureSchema() {
  const database = db();
  await Promise.all([
    database.collection('locations').createIndex({ id: 1 }, { unique: true }),
    database.collection('packages').createIndex({ id: 1 }, { unique: true }),
    database.collection('airport_pages').createIndex({ slug: 1 }, { unique: true }),
    database.collection('airlines').createIndex({ name: 1 }, { unique: true }),
    database.collection('settings').createIndex({ key: 1 }, { unique: true }),
    database.collection('users').createIndex({ email: 1 }, { unique: true }),
    database.collection('rental_locations').createIndex({ id: 1 }, { unique: true }),
    database.collection('rental_cars').createIndex({ id: 1 }, { unique: true }),
    database.collection('tours').createIndex({ id: 1 }, { unique: true }),
    database.collection('tours').createIndex({ slug: 1 }, { unique: true }),
    database.collection('tour_bookings').createIndex({ id: 1 }, { unique: true }),
    database.collection('charter_requests').createIndex({ id: 1 }, { unique: true }),
    database.collection('car_service_vehicles').createIndex({ id: 1 }, { unique: true }),
    database.collection('car_service_requests').createIndex({ id: 1 }, { unique: true }),
    database.collection('testimonials').createIndex({ id: 1 }, { unique: true }),
  ]);

  const locations = await database.collection('locations').countDocuments();
  if (locations === 0) {
    const { seed } = require('../scripts/seed');
    await seed();
  }
  const { seedTours } = require('../routes/tours');
  await seedTours();
  const { seedRentalCars } = require('../routes/rental_cars');
  await seedRentalCars();
  const { seedCarServiceVehicles } = require('../routes/car_service');
  await seedCarServiceVehicles();
  await seedTestimonials();
}

module.exports = { ensureSchema };
