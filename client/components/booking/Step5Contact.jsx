import React from 'react';
import Link from 'next/link';
import { useFormContext } from 'react-hook-form';
import { formatMoney } from '@/lib/currency';
import { bookingTotal } from '@/lib/packages';

export default function Step5Contact({
  airport,
  date,
  returnDate,
  tripType,
  serviceDirection,
  activeService,
  passengers,
  unitPrice,
  acceptedTerms,
  setAcceptedTerms,
  stepError,
}) {
  const { register, watch, formState: { errors } } = useFormContext();
  
  const isSameAsPassenger = watch('sameAsPassenger') || false;
  const count = parseInt(passengers || 1, 10) || 1;
  const total = bookingTotal(unitPrice, count, tripType);

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-8 shadow-sm flex flex-col gap-6 w-full">
      <div className="mb-2">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Contact Information</h2>
        <p className="text-sm text-gray-500 font-medium tracking-wide">The best point of contact for this reservation.</p>
      </div>

      <div className="mb-4">
        <label className="flex items-center gap-3 cursor-pointer">
          <input type="checkbox" {...register('sameAsPassenger')} className="w-5 h-5 border-gray-300 rounded text-[#2a3bb1] focus:ring-[#2a3bb1]" />
          <span className="text-sm font-semibold text-gray-700">Same as a primary passenger</span>
        </label>
      </div>

      {!isSameAsPassenger && (
        <>
          <div className="flex items-center my-2">
            <div className="flex-1 h-px bg-gray-100"></div>
            <span className="px-4 text-xs font-semibold text-gray-400">OR</span>
            <div className="flex-1 h-px bg-gray-100"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-800">First Name <span className="text-red-500">*</span></label>
              <input 
                {...register('contactFirstName')} 
                className={`w-full border ${errors.contactFirstName ? 'border-red-500 bg-red-50 focus:ring-red-200' : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'} rounded-lg px-4 py-3 outline-none focus:ring-2 transition-all`} 
              />
              {errors.contactFirstName && <span className="text-red-500 text-xs font-semibold">{errors.contactFirstName.message}</span>}
            </div>
            
            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-800">Last Name <span className="text-red-500">*</span></label>
              <input 
                {...register('contactLastName')} 
                className={`w-full border ${errors.contactLastName ? 'border-red-500 bg-red-50 focus:ring-red-200' : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'} rounded-lg px-4 py-3 outline-none focus:ring-2 transition-all`} 
              />
              {errors.contactLastName && <span className="text-red-500 text-xs font-semibold">{errors.contactLastName.message}</span>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-800">Email <span className="text-red-500">*</span></label>
              <input 
                type="email"
                {...register('contactEmail')} 
                className={`w-full border ${errors.contactEmail ? 'border-red-500 bg-red-50 focus:ring-red-200' : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'} rounded-lg px-4 py-3 outline-none focus:ring-2 transition-all`} 
              />
              {errors.contactEmail && <span className="text-red-500 text-xs font-semibold">{errors.contactEmail.message}</span>}
            </div>

            <div className="flex flex-col gap-2">
              <label className="text-sm font-bold text-gray-800">Phone number <span className="text-red-500">*</span></label>
              <div className="flex">
                <select 
                  {...register('contactPhoneCode')}
                  className="border border-r-0 border-gray-200 rounded-l-lg px-3 bg-gray-50 text-gray-700 outline-none text-sm cursor-pointer"
                >
                  <option value="+1">🇺🇸 +1</option>
                  <option value="+590">🇫🇷 +590</option>
                  <option value="+1721">🇸🇽 +1-721</option>
                  <option value="+44">🇬🇧 +44</option>
                  <option value="+33">🇫🇷 +33</option>
                  <option value="+49">🇩🇪 +49</option>
                  <option value="+31">🇳🇱 +31</option>
                  <option value="+39">🇮🇹 +39</option>
                  <option value="+34">🇪🇸 +34</option>
                  <option value="+41">🇨🇭 +41</option>
                  <option value="+1264">🇦🇮 +1-264</option>
                  <option value="+1268">🇦🇬 +1-268</option>
                  <option value="+1869">🇰🇳 +1-869</option>
                </select>
                <input 
                  type="tel"
                  {...register('contactPhone')} 
                  className={`w-full border ${errors.contactPhone ? 'border-red-500 bg-red-50 focus:ring-red-200' : 'border-gray-200 focus:border-blue-500 focus:ring-blue-100'} rounded-r-lg px-4 py-3 outline-none focus:ring-2 transition-all`} 
                  placeholder="--- --- ----" 
                />
              </div>
              <span className="text-[11px] text-gray-500 mt-1 leading-tight w-2/3">By adding your number you agree to receive text messages.</span>
              {errors.contactPhone && <span className="text-red-500 text-xs font-semibold mt-0">{errors.contactPhone.message}</span>}
            </div>
          </div>
        </>
      )}

      <div className="mt-4 rounded-xl border border-gray-200 bg-gray-50 p-5">
        <h3 className="text-sm font-black uppercase tracking-widest text-gray-500 mb-4">Booking overview</h3>
        <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
          <div><dt className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Service</dt><dd className="font-bold text-gray-900">{activeService}</dd></div>
          <div><dt className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Airport</dt><dd className="font-bold text-gray-900">{airport}</dd></div>
          <div><dt className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Service type</dt><dd className="font-bold text-gray-900">{serviceDirection}</dd></div>
          <div><dt className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Trip</dt><dd className="font-bold text-gray-900">{tripType === 'round-trip' ? 'Roundtrip' : 'One way'}</dd></div>
          <div><dt className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Date</dt><dd className="font-bold text-gray-900">{date}{tripType === 'round-trip' ? ` → ${returnDate}` : ''}</dd></div>
          <div><dt className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Passengers</dt><dd className="font-bold text-gray-900">{count}</dd></div>
          <div className="sm:col-span-2"><dt className="text-gray-400 font-bold uppercase text-[10px] tracking-widest">Price</dt><dd className="font-black text-xl text-gray-900">{formatMoney(total, { withCode: true })}</dd></div>
        </dl>
      </div>

      <div className="flex items-start gap-3">
        <input
          id="accept-terms"
          type="checkbox"
          checked={acceptedTerms}
          onChange={(e) => setAcceptedTerms(e.target.checked)}
          className="mt-1 w-5 h-5 border-gray-300 rounded text-[#2a3bb1] focus:ring-[#2a3bb1]"
        />
        <p className="text-sm text-gray-600">
          <label htmlFor="accept-terms" className="cursor-pointer">
            I agree with D&apos;LUXE{" "}
          </label>
          <Link href="/terms" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#2a3bb1] underline underline-offset-2">
            Terms &amp; Conditions
          </Link>{" "}
          and{" "}
          <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="font-semibold text-[#2a3bb1] underline underline-offset-2">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
      {stepError ? <p className="text-sm font-semibold text-red-600">{stepError}</p> : null}

      <button 
        type="submit"
        disabled={!acceptedTerms}
        className="mt-2 w-full bg-[#2a3bb1] hover:bg-[#202d8f] disabled:opacity-50 text-white font-bold py-4 rounded-lg shadow-sm transition-colors text-sm tracking-wide"
      >
        Proceed to Pay
      </button>
    </div>
  );
}
