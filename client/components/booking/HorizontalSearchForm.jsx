"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import AirportSearchField from "@/components/booking/AirportSearchField";
import { queryKeys } from "@/lib/query-keys";
import { publicGet } from "@/lib/public-api";
import { earliestBookableISO } from "@/lib/booking-dates";
import { parsePassengerCount } from "@/lib/packages";

export default function HorizontalSearchForm({ defaultAirport, defaultAirportObj }) {
  const router = useRouter();

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    defaultValues: {
      airport: defaultAirport || "",
      serviceType: "",
      date: "",
      returnDate: "",
      tripType: "one-way",
      direction: "Arrival",
      passengers: "1",
      email: ""
    }
  });

  const {
    data: packagesData = [],
    isPending: packagesPending,
  } = useQuery({
    queryKey: queryKeys.packages.all,
    queryFn: () => publicGet("/api/packages"),
  });

  const {
    data: locations = [],
    isPending: locationsPending,
  } = useQuery({
    queryKey: queryKeys.locations.all,
    queryFn: () => publicGet("/api/locations"),
  });

  const isLoadingOptions = packagesPending || locationsPending;

  const servicePackages = useMemo(
    () => (Array.isArray(packagesData) ? packagesData.filter((p) => !!p.isActive) : []),
    [packagesData]
  );

  useEffect(() => {
    // If slug passes a default airport name dynamically
    if (defaultAirport) {
        setValue("airport", defaultAirport, { shouldValidate: true });
    }
  }, [defaultAirport, setValue]);

  const selectedAirportName = watch("airport");

  // Dynamic IATA code extraction
  const getIataCode = (airportName) => {
    if (!airportName) return "";
    const parts = airportName.split(',');
    if (parts.length > 1) {
      return parts[parts.length - 1].trim();
    }
    const spaceParts = airportName.split(' ');
    if (spaceParts[spaceParts.length - 1].length === 3) {
      return spaceParts[spaceParts.length - 1].toUpperCase();
    }
    return "SXM"; // Default fallback keeping original UI flavor
  };
  const iataCode = getIataCode(selectedAirportName);

  // Filter packages based on selected airport
  const filteredPackages = useMemo(() => {
    if (!selectedAirportName || locations.length === 0) return servicePackages;

    let airportObj = null;
    for (const country of locations) {
      const match = country.airports.find(a => a.name === selectedAirportName);
      if (match) {
        airportObj = match;
        break;
      }
    }

    if (!airportObj || !airportObj.excludedPackages || airportObj.excludedPackages.length === 0) {
      return servicePackages;
    }

    return servicePackages.filter(p => !airportObj.excludedPackages.includes(p.id));
  }, [selectedAirportName, locations, servicePackages]);

  useEffect(() => {
    const currentService = watch("serviceType");
    if (filteredPackages.length > 0) {
      if (!currentService || !filteredPackages.find(p => p.name === currentService)) {
        setValue("serviceType", filteredPackages[0].name);
      }
    }
  }, [filteredPackages, setValue, watch]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (data) => {
    if (!data.airport) {
      return;
    }
    setIsSubmitting(true);
    if (data.email) {
      try {
        await fetch(`/api/leads`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
      } catch (err) {
        console.error('Failed to capture lead:', err);
      }
    }

    const query = new URLSearchParams({
      airport: data.airport,
      service: data.serviceType,
      date: data.date,
      passengers: String(parsePassengerCount(data.passengers)),
      email: data.email,
      trip: data.tripType,
      direction: data.direction,
    });
    if (data.tripType === "round-trip" && data.returnDate) {
      query.set("returnDate", data.returnDate);
    }

    router.push(`/booking?${query.toString()}`);
  };

  return (
    <form className="w-full max-w-5xl mx-auto flex flex-col gap-4 mt-8" onSubmit={handleSubmit(onSubmit)}>
      {/* Horizontal Input Row */}
      <div className="flex flex-col md:flex-row w-full bg-white rounded-lg shadow-lg overflow-hidden divide-y md:divide-y-0 md:divide-x divide-gray-200">
        
        {/* Airport Field */}
        <div className="flex-1 relative flex items-center px-4 py-3 min-h-[56px] text-gray-700 bg-white">
          <AirportSearchField
            selectedAirport={selectedAirportName}
            onSelect={(name) => setValue("airport", name, { shouldValidate: true })}
          />
        </div>

        {/* Service Type Dropdown */}
        <div className="flex-1 relative flex items-center px-4 py-3 min-h-[56px] text-gray-700 bg-white">
          <select
            {...register("serviceType")}
            disabled={isLoadingOptions}
            className="w-full appearance-none bg-transparent border-none focus:ring-0 outline-none font-medium text-sm text-gray-500 placeholder-gray-400 cursor-pointer disabled:cursor-wait"
          >
            {isLoadingOptions ? (
              <option value="">Loading services...</option>
            ) : (
              <>
                <option value="" disabled>Service type</option>
                {filteredPackages.map((p) => (
                  <option key={p.id || p._id} value={p.name}>{p.name}</option>
                ))}
              </>
            )}
          </select>
          {isLoadingOptions ? (
            <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#ea580c] animate-spin pointer-events-none" aria-hidden="true" />
          ) : (
            <svg className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          )}
        </div>

        {/* Date Field */}
        <div className="flex-1 relative flex items-center px-4 py-3 min-h-[56px] text-gray-700 bg-white">
          <input
            type="date"
            min={earliestBookableISO()}
            {...register("date", { required: true })}
            placeholder="Service date"
            className="w-full appearance-none bg-transparent border-none focus:ring-0 outline-none font-medium text-sm text-gray-500 placeholder-gray-400 cursor-text"
            required
          />
        </div>

        {/* Passengers */}
        <div className="flex-1 relative flex items-center px-4 py-3 min-h-[56px] text-gray-700 bg-white">
          <input
            type="number"
            min="1"
            {...register("passengers")}
            placeholder="Passengers"
            className="w-full bg-transparent border-none focus:ring-0 outline-none font-medium text-sm text-gray-500 placeholder-gray-400"
          />
          <svg className="w-5 h-5 text-gray-400 ml-2 shrink-0 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
        </div>

        {/* Email */}
        <div className="flex-1 relative flex items-center px-4 py-3 min-h-[56px] text-gray-700 bg-white md:border-r-0">
          <input
            type="email"
            {...register("email")}
            placeholder="Email"
            className="w-full bg-transparent border-none focus:ring-0 outline-none font-medium text-sm text-gray-700 placeholder-gray-400"
          />
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-3">
        <select {...register("tripType")} className="flex-1 h-12 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-700">
          <option value="one-way">One way</option>
          <option value="round-trip">Roundtrip</option>
        </select>
        <select {...register("direction")} className="flex-1 h-12 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-700">
          <option value="Arrival">Arrival</option>
          <option value="Connection">Connection</option>
          <option value="Departure">Departure</option>
        </select>
        {watch("tripType") === "round-trip" ? (
          <input
            type="date"
            min={watch("date") || earliestBookableISO()}
            {...register("returnDate", { required: true })}
            className="flex-1 h-12 rounded-lg border border-gray-200 px-3 text-sm font-medium text-gray-700"
            required
          />
        ) : null}
      </div>

      {/* Submit Button */}
      <div className="w-full mt-2">
        <button
          type="submit"
          disabled={isSubmitting || isLoadingOptions}
          className="w-full bg-[#3b5bdb] hover:bg-[#324db0] text-white font-bold py-4 rounded-lg transition-colors shadow-md flex justify-center items-center gap-2 disabled:opacity-70"
        >
          {(isSubmitting || isLoadingOptions) && <Loader2 className="w-5 h-5 animate-spin" />}
          {isLoadingOptions ? "Loading..." : "Check Price"}
        </button>
        <p className="text-center text-xs text-gray-300 font-medium mt-3">
          By clicking "Check Price" you agree to receive email notifications.
        </p>
      </div>
    </form>
  );
}
