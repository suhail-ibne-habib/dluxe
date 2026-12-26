require('dotenv').config();
const { connectMongo } = require('../config/mongo');
const {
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

async function seedCatalog() {
  const { client } = await connectMongo();

  await seedIfEmpty(CarServiceVehicle, 'car service fleet', sampleFleet);
  await seedIfEmpty(RentalCar, 'rental cars', sampleRentalCars);
  await seedIfEmpty(RentalLocation, 'rental locations', sampleRentalLocations);
  await seedIfEmpty(Tour, 'tours', sampleTours);
  await seedIfEmpty(Airline, 'airlines', sampleAirlines);

  console.log('Catalog seed complete.');
  await client.close();
  process.exit(0);
}

seedCatalog().catch((err) => {
  console.error(err);
  process.exit(1);
});
