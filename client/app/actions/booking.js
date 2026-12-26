"use server";

import { fetchAPI } from '@/lib/api';

function formatToMySQLDate(dateStr) {
  if (!dateStr) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return dateStr;

  const date = new Date(dateStr);
  if (!isNaN(date.getTime())) {
    return date.toISOString().split('T')[0];
  }
  return dateStr;
}

export async function submitBooking(data, existingId = null) {
  try {
    const airportParts = (data.airport || '').split(',').map((p) => p.trim());
    const searchTarget = airportParts.length > 1 ? airportParts[1] : airportParts[0];

    let fromLocationId = null;
    try {
      const locations = await fetchAPI('/locations');
      const matchedLocation = locations.find(
        (loc) =>
          loc.countryName.toLowerCase() === airportParts[0].toLowerCase() ||
          loc.airports?.some((a) => a.name.toLowerCase().includes(searchTarget.toLowerCase()))
      );
      if (matchedLocation) {
        fromLocationId = matchedLocation.id;
      }
    } catch (locError) {
      console.error('[API] Failed to fetch locations for mapping:', locError);
    }

    // Price/status are computed and forced server-side — do not send client totals.
    const reservationData = {
      customerName: `${data.firstName || ''} ${data.lastName || ''}`.trim() || 'Guest User',
      customerEmail: data.email,
      customerPhone: data.phone || 'N/A',
      fromLocationId,
      fromAirport: data.airport,
      toLocationId: null,
      toAirport: null,
      departureDate: formatToMySQLDate(data.date),
      returnDate: data.tripType === 'round-trip' ? formatToMySQLDate(data.returnDate) : null,
      tripType: data.tripType || 'one-way',
      serviceDirection: data.serviceDirection || 'Arrival',
      passengers: parseInt(data.passengerCount, 10) || 1,
      serviceLevel: data.serviceType || 'Premium',
      packageId: data.packageId || null,
      notes: [
        `Trip: ${data.tripType || 'one-way'}`,
        `Service type: ${data.serviceDirection || 'Arrival'}`,
        `Package: ${data.serviceType || 'N/A'}`,
        `Airline: ${data.airline || 'N/A'}`,
        `Flight: ${data.flightNumber || 'N/A'}`,
        data.returnDate ? `Return date: ${data.returnDate}` : null,
        data.specialRequirements || '',
      ].filter(Boolean).join('. '),
    };

    let bookingResult;
    if (existingId) {
      bookingResult = await fetchAPI(`/reservations/${existingId}`, {
        method: 'PUT',
        body: JSON.stringify(reservationData),
      });
    } else {
      bookingResult = await fetchAPI('/reservations', {
        method: 'POST',
        body: JSON.stringify(reservationData),
      });
    }

    const bookingId = existingId || bookingResult.id;

    return {
      success: true,
      message: existingId ? 'Booking updated successfully' : 'Booking received successfully',
      bookingId: String(bookingId),
    };
  } catch (error) {
    console.error('Booking Action Error:', error);
    return {
      success: false,
      message: error.message || 'Unknown error occurred during booking.',
    };
  }
}
