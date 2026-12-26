"use client";

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { publicGet } from '@/lib/public-api';
import { formatMoney } from '@/lib/currency';
import { bookingTotal, passengerRate } from '@/lib/packages';

export default function QuoteSidebar({
  airport,
  passengers,
  activeService,
  unitPrice,
  selectedPkg,
  date,
  returnDate,
  tripType,
  serviceDirection,
}) {
  const { data: settings } = useQuery({
    queryKey: queryKeys.settings,
    queryFn: () => publicGet('/api/settings'),
  });

  const whatsappNumber = settings?.whatsapp_number;
  const phoneNumber = whatsappNumber
    ? whatsappNumber.replace(/[^\d+]/g, '')
    : '590690695079';
  const displayNumber = whatsappNumber || '+590 690 69 50 79';
  const contactEmail = String(settings?.contact_email || '').trim();

  const waLink = phoneNumber ? `https://wa.me/${phoneNumber.replace('+', '')}` : '#';

  const price = passengerRate(unitPrice || selectedPkg?.basePrice || 474, tripType);
  const count = parseInt(passengers || '1');
  const total = bookingTotal(unitPrice || selectedPkg?.basePrice || 474, count, tripType);

  return (
    <div className="flex flex-col gap-6">
      {/* Quote Box */}
      <div className="bg-[#f8fafc] rounded-xl p-8 shadow-sm border border-gray-100">
        <h3 className="text-xl font-bold text-gray-900 mb-1">Quote for {activeService}</h3>
        <p className="text-sm text-gray-500 font-medium mb-4">at {airport || 'Select an airport'}</p>
        <div className="text-xs font-semibold text-gray-500 space-y-1 mb-8 pb-6 border-b border-gray-200">
          <p>{serviceDirection || 'Arrival'} · {tripType === 'round-trip' ? 'Roundtrip' : 'One way'}</p>
          <p>Date: {date || 'Select a date'}{tripType === 'round-trip' ? ` · Return: ${returnDate || 'Select a return date'}` : ''}</p>
        </div>
        
        <div className="space-y-4 text-sm font-semibold mb-6">
          <div className="flex justify-between text-gray-500">
            <span className="uppercase text-[10px] tracking-widest font-black">Passengers (x{count})</span>
            <span className="text-gray-900">{formatMoney(price * count, { withCode: true })}</span>
          </div>
          <div className="flex justify-between text-gray-400 border-t border-gray-100 pt-3">
            <span className="text-[10px] uppercase font-bold tracking-widest">Rate per passenger</span>
            <span>{formatMoney(price, { withCode: true })}</span>
          </div>
        </div>
        
        <div className="flex justify-between items-baseline pt-6 border-t border-gray-200">
          <span className="text-xs font-black uppercase text-gray-400 tracking-tighter self-end mb-1">Final Total</span>
          <span className="text-4xl font-black text-gray-900 tracking-tight">{formatMoney(total, { withCode: true })}</span>
        </div>
      </div>

      {/* Contact Box */}
      <div className="bg-white rounded-xl p-8 shadow-sm border border-gray-100 flex flex-col gap-6">
        <div>
          <h3 className="text-lg font-bold text-gray-900 mb-2">Any questions left?</h3>
          <p className="text-sm text-gray-500">Feel free to reach out, our team of professionals is online 24/7 and ready to help!</p>
        </div>

        <div className="flex flex-col gap-4 text-sm font-bold text-gray-800">
          <a href={`tel:${phoneNumber}`} className="flex items-center gap-3 hover:text-[#ea580c] transition-colors">
            <svg className="w-6 h-6 text-[#ea580c] bg-orange-50 p-1 rounded" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>
            {displayNumber}
          </a>
          {contactEmail ? (
            <a href={`mailto:${contactEmail}`} className="flex items-center gap-3 hover:text-[#ea580c] transition-colors">
              <svg className="w-6 h-6 text-[#ea580c] bg-orange-50 p-1 rounded" fill="currentColor" viewBox="0 0 20 20"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>
              {contactEmail}
            </a>
          ) : null}
        </div>

        <a href={waLink} target="_blank" rel="noopener noreferrer" className="flex items-center justify-center gap-2 border border-gray-200 bg-white text-gray-800 w-full py-3 rounded-lg font-bold hover:bg-gray-50 hover:border-gray-300 transition-all font-sm mt-2 shadow-sm">
          <svg className="w-5 h-5 text-green-500" fill="currentColor" viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 00-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
          Contact us via WhatsApp
        </a>
      </div>
    </div>
  );
}
