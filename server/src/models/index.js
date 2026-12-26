const mongoose = require('mongoose');
const { Schema } = mongoose;

const packageSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    basePrice: { type: Number, required: true },
    description: String,
    features: { type: Schema.Types.Mixed, default: [] },
    isActive: { type: Boolean, default: true },
    isPopular: { type: Boolean, default: false },
    rankOrder: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const airportSchema = new Schema(
  {
    locationId: { type: Schema.Types.ObjectId, ref: 'Location', required: true, index: true },
    name: { type: String, required: true },
    link: String,
    note: String,
    // Preserved from pre-Mongoose embedded airports for page remaps / idempotent migrate
    legacyId: { type: Number, index: true, sparse: true },
    excludedPackages: [{ type: Schema.Types.ObjectId, ref: 'Package' }],
    customPricing: [
      {
        packageId: { type: Schema.Types.ObjectId, ref: 'Package' },
        customPrice: Number,
      },
    ],
  },
  { timestamps: true }
);

const locationSchema = new Schema(
  {
    countryName: { type: String, required: true },
    flagIcon: { type: String, required: true },
  },
  { timestamps: true }
);

const reservationSchema = new Schema(
  {
    customerName: { type: String, required: true },
    customerEmail: { type: String, required: true, index: true },
    customerPhone: { type: String, required: true },
    fromLocationId: { type: Schema.Types.ObjectId, ref: 'Location' },
    fromAirport: { type: String, required: true },
    toLocationId: { type: Schema.Types.ObjectId, ref: 'Location' },
    toAirport: String,
    departureDate: { type: Date, required: true },
    returnDate: Date,
    tripType: { type: String, default: 'one-way' },
    serviceDirection: { type: String, default: 'Arrival' },
    passengers: { type: Number, default: 1 },
    serviceLevel: {
      type: String,
      enum: ['Standard', 'Premium', 'VIP'],
      required: true,
    },
    packageId: { type: Schema.Types.ObjectId, ref: 'Package' },
    status: {
      type: String,
      enum: ['Pending', 'Confirmed', 'Cancelled', 'Completed'],
      default: 'Pending',
    },
    totalAmount: { type: Number, required: true },
    paymentStatus: {
      type: String,
      enum: ['Unpaid', 'Paid', 'Refunded'],
      default: 'Unpaid',
    },
    notes: String,
    userId: { type: String },
  },
  { timestamps: true }
);

const transactionSchema = new Schema(
  {
    reservationId: { type: Schema.Types.ObjectId, ref: 'Reservation', required: true },
    amount: { type: Number, required: true },
    currency: { type: String, default: 'EUR' },
    status: {
      type: String,
      enum: ['Succeeded', 'Failed', 'Refunded'],
      required: true,
    },
    type: {
      type: String,
      enum: ['Payment', 'Refund'],
      required: true,
    },
    paymentMethod: { type: String, default: 'Card' },
    externalId: { type: String, unique: true, sparse: true },
    metadata: Schema.Types.Mixed,
  },
  { timestamps: true }
);

const leadSchema = new Schema(
  {
    email: { type: String, required: true },
    airport: String,
    serviceType: String,
    date: Date,
    passengers: Number,
    status: {
      type: String,
      enum: ['Inquiry', 'Booked', 'Contacted'],
      default: 'Inquiry',
    },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

const settingSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    value: { type: String, required: true },
  },
  { timestamps: true }
);

const airportPageSchema = new Schema(
  {
    slug: { type: String, required: true, unique: true },
    pageTitle: { type: String, required: true },
    metaDescription: String,
    heroImageUrl: String,
    content: String,
    isPublished: { type: Boolean, default: true },
    airportId: { type: Schema.Types.ObjectId, ref: 'Airport', default: null },
    faqs: { type: Schema.Types.Mixed, default: [] },
    // Legacy snake_case fields from pre-Mongoose documents
    page_title: String,
    meta_description: String,
    hero_image_url: String,
    is_published: Boolean,
    airport_id: Schema.Types.Mixed,
  },
  { timestamps: true, collection: 'airport_pages' }
);

const testimonialSchema = new Schema(
  {
    authorName: { type: String, required: true },
    authorTitle: String,
    authorImageUrl: String,
    // Legacy snake_case fields kept so older Mongo docs still load.
    author_name: String,
    author_title: String,
    author_image_url: String,
    is_featured: Boolean,
    is_published: Boolean,
    content: { type: String, required: true },
    rating: { type: Number, default: 5 },
    isFeatured: { type: Boolean, default: false },
    isPublished: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const requestStatus = {
  type: String,
  enum: ['Inquiry', 'Confirmed', 'Cancelled'],
  default: 'Inquiry',
};

const airlineSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
    code: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const rentalLocationSchema = new Schema(
  {
    name: { type: String, required: true, unique: true },
  },
  { timestamps: true }
);

const rentalCarSchema = new Schema(
  {
    name: { type: String, required: true },
    category: { type: String, default: '' },
    seats: { type: Number, default: 4 },
    transmission: { type: String, default: 'Automatic' },
    pricePerDay: { type: Number, default: 0 },
    imageUrl: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const carServiceVehicleSchema = new Schema(
  {
    name: { type: String, required: true },
    category: { type: String, default: '' },
    capacity: { type: Number, default: 3 },
    price: { type: Number, default: 0 },
    description: { type: String, default: '' },
    imageUrl: String,
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const tourSchema = new Schema(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true },
    category: { type: String, default: '' },
    summary: { type: String, default: '' },
    description: { type: String, default: '' },
    duration: { type: String, default: '' },
    price: { type: Number, default: 0 },
    imageUrl: String,
    isActive: { type: Boolean, default: true },
    isPopular: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const rentalRequestSchema = new Schema(
  {
    carName: { type: String, default: 'Placeholder car' },
    pickupLocation: { type: String, required: true },
    returnLocation: { type: String, required: true },
    pickupDate: { type: String, required: true },
    pickupTime: { type: String, default: '' },
    returnDate: { type: String, required: true },
    returnTime: { type: String, default: '' },
    flightNumber: { type: String, required: true },
    placeOfStay: { type: String, required: true },
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    status: requestStatus,
  },
  { timestamps: true }
);

const carServiceRequestSchema = new Schema(
  {
    vehicleName: { type: String, default: 'Car service' },
    pickupLocation: { type: String, required: true },
    dropoffLocation: { type: String, required: true },
    serviceDate: { type: String, required: true },
    serviceTime: { type: String, default: '' },
    flightNumber: { type: String, default: '' },
    placeOfStay: { type: String, default: '' },
    passengers: { type: Number, default: 1 },
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    phone: { type: String, default: '' },
    notes: { type: String, default: '' },
    status: requestStatus,
  },
  { timestamps: true }
);

const tourBookingSchema = new Schema(
  {
    tourId: { type: Schema.Types.ObjectId, ref: 'Tour', required: true },
    tourName: { type: String, required: true },
    date: { type: String, required: true },
    guests: { type: Number, default: 1 },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: '' },
    notes: { type: String, default: '' },
    status: requestStatus,
  },
  { timestamps: true }
);

const charterRequestSchema = new Schema(
  {
    tripType: { type: String, required: true },
    departureCountry: String,
    destinationCountry: String,
    fromAirport: String,
    toAirport: String,
    departureDate: { type: String, required: true },
    departureTime: { type: String, default: '' },
    returnDate: { type: String, default: '' },
    returnTime: { type: String, default: '' },
    passengers: { type: Number, default: 1 },
    aircraftType: { type: String, default: '' },
    hasConnection: { type: Boolean, default: false },
    connectionFlight: { type: String, default: '' },
    notes: { type: String, default: '' },
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, default: '' },
    status: requestStatus,
  },
  { timestamps: true }
);

function withId(doc) {
  if (!doc) return doc;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : { ...doc };
  obj.id = String(obj._id);
  return obj;
}

module.exports = {
  Package: mongoose.models.Package || mongoose.model('Package', packageSchema),
  Location: mongoose.models.Location || mongoose.model('Location', locationSchema),
  Airport: mongoose.models.Airport || mongoose.model('Airport', airportSchema),
  Reservation: mongoose.models.Reservation || mongoose.model('Reservation', reservationSchema),
  Transaction: mongoose.models.Transaction || mongoose.model('Transaction', transactionSchema),
  Lead: mongoose.models.Lead || mongoose.model('Lead', leadSchema),
  Setting: mongoose.models.Setting || mongoose.model('Setting', settingSchema),
  AirportPage: mongoose.models.AirportPage || mongoose.model('AirportPage', airportPageSchema),
  Testimonial: mongoose.models.Testimonial || mongoose.model('Testimonial', testimonialSchema),
  Airline: mongoose.models.Airline || mongoose.model('Airline', airlineSchema),
  RentalLocation: mongoose.models.RentalLocation || mongoose.model('RentalLocation', rentalLocationSchema),
  RentalCar: mongoose.models.RentalCar || mongoose.model('RentalCar', rentalCarSchema),
  CarServiceVehicle: mongoose.models.CarServiceVehicle || mongoose.model('CarServiceVehicle', carServiceVehicleSchema),
  Tour: mongoose.models.Tour || mongoose.model('Tour', tourSchema),
  RentalRequest: mongoose.models.RentalRequest || mongoose.model('RentalRequest', rentalRequestSchema),
  CarServiceRequest: mongoose.models.CarServiceRequest || mongoose.model('CarServiceRequest', carServiceRequestSchema),
  TourBooking: mongoose.models.TourBooking || mongoose.model('TourBooking', tourBookingSchema),
  CharterRequest: mongoose.models.CharterRequest || mongoose.model('CharterRequest', charterRequestSchema),
  withId,
};
