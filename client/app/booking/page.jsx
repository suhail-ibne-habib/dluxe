"use client";

import React, { useState, useEffect, useMemo, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQuery } from '@tanstack/react-query';
import { z } from 'zod';

import BookingHeader from '@/components/booking/BookingHeader';
import ProgressBar from '@/components/booking/ProgressBar';
import QuoteSidebar from '@/components/booking/QuoteSidebar';

import BookingDetails from '@/components/booking/BookingDetails';
import Step2FlightInfo from '@/components/booking/Step2FlightInfo';
import Step3Passengers from '@/components/booking/Step3Passengers';
import Step4Additional from '@/components/booking/Step4Additional';
import Step5Contact from '@/components/booking/Step5Contact';

import { submitBooking } from '@/app/actions/booking';
import { queryKeys } from '@/lib/query-keys';
import { publicGet } from '@/lib/public-api';
import { bookingTotal, matchPackage, parsePassengerCount } from '@/lib/packages';

const bookingSchema = z.object({
  airline: z.string().min(1, 'Airline is required'),
  flightNumber: z.string().min(1, 'Flight number is required'),
  passengerCount: z.number().min(1),
  passengerType: z.string().default('Adult'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  dobMonth: z.string().min(1, 'Required'),
  dobDay: z.string().min(1, 'Required'),
  dobYear: z.string().min(4, 'Required'),
  travelClass: z.string().optional(),
  email: z.string().email('Invalid email address'),
  phone: z.string().min(7, 'Phone number is too short').max(25, 'Phone number is too long'),
  phoneCode: z.string().optional(),
  contactPhoneCode: z.string().optional(),
  wheelchairRequested: z.boolean().optional(),
  bagCount: z.number().optional(),
  specialRequirements: z.string().optional(),
  driverInformation: z.string().optional(),
  travelingWithPets: z.boolean().optional(),
  sameAsPassenger: z.boolean().optional(),
  contactFirstName: z.string().optional(),
  contactLastName: z.string().optional(),
  contactEmail: z.string().optional(),
  contactPhone: z.string().optional(),
});

function BookingContent() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(1);
  const [airport, setAirport] = useState('');
  const [date, setDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [tripType, setTripType] = useState('one-way');
  const [serviceDirection, setServiceDirection] = useState('Arrival');
  const [activeService, setActiveService] = useState('');
  const [requestedService, setRequestedService] = useState(searchParams.get('service') || '');
  const [stepError, setStepError] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const hydratedRef = useRef(false);
  const appliedServiceParamRef = useRef(null);

  const methods = useForm({
    resolver: zodResolver(bookingSchema),
    defaultValues: {
      airline: '',
      flightNumber: '',
      passengerCount: 1,
      passengerType: 'Adult',
      firstName: '',
      lastName: '',
      dobMonth: '',
      dobDay: '',
      dobYear: '',
      travelClass: '',
      email: '',
      phone: '',
      phoneCode: '+1',
      contactPhoneCode: '+1',
      wheelchairRequested: false,
      bagCount: 0,
      specialRequirements: '',
      driverInformation: '',
      travelingWithPets: false,
      sameAsPassenger: false,
      contactFirstName: '',
      contactLastName: '',
      contactEmail: '',
      contactPhone: ''
    }
  });

  const passengers = methods.watch('passengerCount') || 1;

  const { data: packagesData = [] } = useQuery({
    queryKey: queryKeys.packages.all,
    queryFn: () => publicGet('/api/packages'),
  });

  const { data: locations = [] } = useQuery({
    queryKey: queryKeys.locations.all,
    queryFn: () => publicGet('/api/locations'),
  });

  const availablePackages = useMemo(
    () => (Array.isArray(packagesData) ? packagesData.filter((p) => p.isActive) : []),
    [packagesData]
  );

  useEffect(() => {
    if (!locations.length) return;
    if (searchParams.get('airport')) return;
    if (airport) return;

    let defaultAirport = null;
    for (const country of locations) {
      if (country.countryName && country.countryName.toLowerCase().includes('maarten')) {
        defaultAirport = country.airports[0];
        break;
      }
      const sxmMatch = country.airports.find((a) => a.name.toLowerCase().includes('sxm'));
      if (sxmMatch) {
        defaultAirport = sxmMatch;
        break;
      }
    }
    if (defaultAirport) {
      setAirport(defaultAirport.name);
    } else {
      setAirport('Princess Juliana International Airport, SXM');
    }
  }, [locations, searchParams, airport]);

  useEffect(() => {
    const serviceParam = searchParams.get('service') || '';
    setRequestedService(serviceParam);

    if (!hydratedRef.current) {
      if (searchParams.get('airport')) {
        setAirport(searchParams.get('airport'));
      }
      setDate(searchParams.get('date') || '');
      setReturnDate(searchParams.get('returnDate') || '');
      const tripParam = (searchParams.get('trip') || 'one-way').toLowerCase();
      setTripType(tripParam === 'round-trip' || tripParam === 'roundtrip' ? 'round-trip' : 'one-way');
      const directionParam = searchParams.get('direction') || 'Arrival';
      setServiceDirection(['Arrival', 'Connection', 'Departure'].includes(directionParam) ? directionParam : 'Arrival');

      const emailParam = searchParams.get('email');
      if (emailParam) {
        methods.setValue('email', emailParam);
        methods.setValue('contactEmail', emailParam);
      }

      const passengersParam = searchParams.get('passengers');
      if (passengersParam) {
        methods.setValue('passengerCount', parsePassengerCount(passengersParam));
      }
      hydratedRef.current = true;
    }

    if (availablePackages.length > 0) {
      const matched = matchPackage(availablePackages, serviceParam);
      if (matched && appliedServiceParamRef.current !== serviceParam) {
        appliedServiceParamRef.current = serviceParam;
        setActiveService(matched.name);
      } else if (!serviceParam) {
        setActiveService((current) => current || availablePackages[0].name);
      }
    }
  }, [searchParams, methods, availablePackages]);

  const handleSelectService = (name) => {
    setActiveService(name);
    appliedServiceParamRef.current = name;
    const params = new URLSearchParams(searchParams.toString());
    params.set('service', name);
    router.replace(`/booking?${params.toString()}`, { scroll: false });
  };

  const validateStepOne = () => {
    if (!airport) {
      setStepError('Please select an airport.');
      return false;
    }
    if (!date) {
      setStepError('Please select a service date.');
      return false;
    }
    if (tripType === 'round-trip' && !returnDate) {
      setStepError('Please select a return date.');
      return false;
    }
    if (tripType === 'round-trip' && returnDate < date) {
      setStepError('Return date must be on or after the outbound date.');
      return false;
    }
    if (!activeService) {
      setStepError('Please select a service package.');
      return false;
    }
    setStepError('');
    return true;
  };

  const handleNextStep = () => {
    if (currentStep === 1 && !validateStepOne()) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setCurrentStep(prev => Math.min(prev + 1, 5));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const selectedPkg = availablePackages.find(p => p.name === activeService) || matchPackage(availablePackages, requestedService);
  let computedPrice = selectedPkg?.basePrice || 0;

  if (selectedPkg && airport && locations.length > 0) {
    let matchedAirport = null;
    for (const country of locations) {
      const match = country.airports.find(a => a.name === airport);
      if (match) {
        matchedAirport = match;
        break;
      }
    }

    if (matchedAirport && matchedAirport.customPricing) {
      const customRule = matchedAirport.customPricing.find(cp => String(cp.package_id) === String(selectedPkg._id || selectedPkg.id));
      if (customRule && customRule.custom_price) {
        computedPrice = parseFloat(customRule.custom_price);
      }
    }
  }

  const onSubmit = async (data) => {
    if (!validateStepOne()) {
      setCurrentStep(1);
      return;
    }
    if (!acceptedTerms) {
      setStepError('Please accept the terms and conditions before payment.');
      return;
    }

    setIsSubmitting(true);

    const unitPrice = computedPrice;
    const phoneCode = data.phoneCode || '+1';
    const mainPhone = data.phone || '';
    const combinedPhone = mainPhone.startsWith('+') ? mainPhone : `${phoneCode}${mainPhone}`;

    const contactPhoneCode = data.contactPhoneCode || '+1';
    const mainContactPhone = data.contactPhone || '';
    const combinedContactPhone = mainContactPhone ? (mainContactPhone.startsWith('+') ? mainContactPhone : `${contactPhoneCode}${mainContactPhone}`) : '';

    const finalData = {
      ...data,
      phone: combinedPhone,
      contactPhone: combinedContactPhone,
      airport,
      date,
      returnDate: tripType === 'round-trip' ? returnDate : '',
      tripType,
      serviceDirection,
      serviceType: activeService,
      packageId: selectedPkg?._id || selectedPkg?.id,
      pricePerPassenger: unitPrice,
      totalPrice: bookingTotal(unitPrice, passengers, tripType)
    };

    try {
      const response = await submitBooking(finalData);

      if (response.success) {
        router.push('/booking/thank-you');
      } else {
        alert("There was an error submitting your booking: " + response.message);
      }
    } catch (error) {
      console.error(error);
      alert("Failed to submit booking.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] text-gray-900 font-sans pb-20">
      <BookingHeader />
      <ProgressBar currentStep={currentStep} />

      <FormProvider {...methods}>
        <main className="max-w-7xl mx-auto px-4 md:px-12 py-6 flex flex-col lg:flex-row gap-8">
          <div className="lg:w-2/3">
            {currentStep > 1 && (
              <button
                type="button"
                onClick={handlePrevStep}
                className="mb-6 flex items-center gap-2 text-sm font-bold text-gray-500 hover:text-[#2a3bb1] transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
                Back to previous step
              </button>
            )}

            <form id="booking-form" onSubmit={methods.handleSubmit(onSubmit)} className={isSubmitting ? 'opacity-50 pointer-events-none' : ''}>

              <div className={currentStep === 1 ? 'block' : 'hidden'}>
                <BookingDetails
                  airport={airport}
                  setAirport={setAirport}
                  date={date}
                  setDate={setDate}
                  returnDate={returnDate}
                  setReturnDate={setReturnDate}
                  tripType={tripType}
                  setTripType={setTripType}
                  serviceDirection={serviceDirection}
                  setServiceDirection={setServiceDirection}
                  passengers={passengers.toString()}
                  activeService={activeService}
                  setActiveService={handleSelectService}
                  requestedService={requestedService}
                  stepError={stepError}
                />
                <button
                  type="button"
                  onClick={handleNextStep}
                  className="mt-6 w-full bg-[#2a3bb1] hover:bg-[#202d8f] text-white font-bold py-4 rounded-lg shadow-sm transition-colors text-sm tracking-wide"
                >
                  Confirm & Continue to next step
                </button>
              </div>

              <div className={currentStep === 2 ? 'block' : 'hidden'}>
                <Step2FlightInfo onNext={handleNextStep} serviceDirection={serviceDirection} tripType={tripType} />
              </div>

              <div className={currentStep === 3 ? 'block' : 'hidden'}>
                <Step3Passengers onNext={handleNextStep} />
              </div>

              <div className={currentStep === 4 ? 'block' : 'hidden'}>
                <Step4Additional onNext={handleNextStep} />
              </div>

              <div className={currentStep === 5 ? 'block' : 'hidden'}>
                <Step5Contact
                  airport={airport}
                  date={date}
                  returnDate={returnDate}
                  tripType={tripType}
                  serviceDirection={serviceDirection}
                  activeService={activeService}
                  passengers={passengers}
                  unitPrice={computedPrice}
                  acceptedTerms={acceptedTerms}
                  setAcceptedTerms={setAcceptedTerms}
                  stepError={stepError}
                />
              </div>

            </form>
          </div>

          <div className="lg:w-1/3">
            <div className="sticky top-10">
              <QuoteSidebar
                airport={airport}
                passengers={passengers.toString()}
                activeService={activeService || requestedService || 'VIP service'}
                unitPrice={computedPrice}
                selectedPkg={selectedPkg}
                date={date}
                returnDate={returnDate}
                tripType={tripType}
                serviceDirection={serviceDirection}
              />
            </div>
          </div>
        </main>
      </FormProvider>
    </div>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-white flex items-center justify-center text-indigo-900 font-bold">Loading...</div>}>
      <BookingContent />
    </Suspense>
  );
}
