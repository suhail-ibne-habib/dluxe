const { Package } = require('../models');

async function ensureCatalogPackages() {
  const suite = await Package.findOne({ name: { $regex: /suite/i } });
  if (suite) return;

  await Package.create({
    name: 'VIP Private Suite',
    basePrice: 1280,
    description: 'A secluded private suite with personal service before departure.',
    features: ['Private suite', 'Personalized butler service', 'En-suite facilities'],
    isActive: true,
    isPopular: false,
    rankOrder: 3,
  });
  console.log('Created missing VIP Private Suite package');
}

module.exports = { ensureCatalogPackages };
