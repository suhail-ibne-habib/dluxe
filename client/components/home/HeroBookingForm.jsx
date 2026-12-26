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

export default function HeroBookingForm() {
  const router = useRouter();

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({
    defaultValues: {
      airport: "",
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
    isError: packagesError,
  } = useQuery({
    queryKey: queryKeys.packages.all,
    queryFn: () => publicGet("/api/packages"),
  });

  const {
    data: locations = [],
    isPending: locationsPending,
    isError: locationsError,
  } = useQuery({
    queryKey: queryKeys.locations.all,
    queryFn: () => publicGet("/api/locations"),
  });

  const isLoadingOptions = packagesPending || locationsPending;
  const optionsError = packagesError || locationsError;

  const servicePackages = useMemo(
    () => (Array.isArray(packagesData) ? packagesData.filter((p) => p.isActive) : []),
    [packagesData]
  );

  useEffect(() => {
    if (!locations.length) return;
    if (watch("airport")) return;

    let defaultAirport = null;
    for (const country of locations) {
      if (country.countryName && country.countryName.toLowerCase().includes("maarten")) {
        defaultAirport = country.airports[0];
        break;
      }
      const sxmMatch = country.airports.find((a) => a.name.toLowerCase().includes("sxm"));
      if (sxmMatch) {
        defaultAirport = sxmMatch;
        break;
      }
    }
    if (defaultAirport) {
      setValue("airport", defaultAirport.name, { shouldValidate: true });
    } else {
      setValue("airport", "Princess Juliana International Airport, SXM", { shouldValidate: true });
    }
  }, [locations, setValue, watch]);

  const selectedAirportName = watch("airport");

  // Filter packages based on selected airport
  const filteredPackages = useMemo(() => {
    if (!selectedAirportName || locations.length === 0) return servicePackages;

    // Find the airport object
    let airportObj = null;
    for (const country of locations) {
      const match = country.airports.find((a) => a.name === selectedAirportName);
      if (match) {
        airportObj = match;
        break;
      }
    }

    if (!airportObj || !airportObj.excludedPackages || airportObj.excludedPackages.length === 0) {
      return servicePackages;
    }

    return servicePackages.filter((p) => !airportObj.excludedPackages.includes(p.id));
  }, [selectedAirportName, locations, servicePackages]);

  // Update serviceType if the current one is filtered out
  useEffect(() => {
    const currentService = watch("serviceType");
    if (filteredPackages.length > 0) {
      if (!currentService || !filteredPackages.find((p) => p.name === currentService)) {
        setValue("serviceType", filteredPackages[0].name);
      }
    }
  }, [filteredPackages, setValue, watch]);

  const [isSubmitting, setIsSubmitting] = useState(false);

  const onSubmit = async (data) => {
    setIsSubmitting(true);

    const query = new URLSearchParams({
      airport: data.airport,
      service: data.serviceType,
      date: data.date,
      passengers: data.passengers,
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
    <div className="w-full max-w-md bg-white rounded-xl shadow-2xl p-8 [@media(max-height:800px)]:p-5 text-[#0f172a] border border-gray-100">
      <div className="mb-6 [@media(max-height:800px)]:mb-3">
        <h3 className="text-2xl [@media(max-height:800px)]:text-xl font-black text-gray-900 tracking-tight">Reserve Experience</h3>
        <p className="text-gray-400 text-sm [@media(max-height:800px)]:text-xs mt-1">Book VIP airport services in seconds.</p>
      </div>
      <form className="space-y-5 [@media(max-height:800px)]:space-y-3" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5 md:col-span-2">
            <label className={`text-[10px] font-bold uppercase tracking-widest ${errors.airport ? 'text-red-500' : 'text-gray-400'}`}>
              Select Airport {errors.airport && '*'}
            </label>
            <AirportSearchField
              selectedAirport={selectedAirportName}
              onSelect={(name) => setValue("airport", name, { shouldValidate: true })}
            />
            <input type="hidden" {...register("airport", { required: "Airport is required" })} />
          </div>
          <div className="space-y-1.5 md:col-span-2">
            <label className={`text-[10px] font-bold uppercase tracking-widest ${errors.serviceType ? 'text-red-500' : 'text-gray-400'}`}>
              Service Level {errors.serviceType && '*'}
            </label>
            <div className="relative">
              <select
                {...register("serviceType", { required: "Service Level is required" })}
                disabled={isLoadingOptions}
                className={`w-full appearance-none bg-gray-50 border ${errors.serviceType ? 'border-red-300 ring-1 ring-red-100' : 'border-gray-200'} text-gray-900 rounded-lg px-4 py-3.5 [@media(max-height:800px)]:py-2.5 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-[#ea580c] transition-all disabled:opacity-70 disabled:cursor-wait`}
              >
                {isLoadingOptions && <option value="">Loading services...</option>}
                {!isLoadingOptions && filteredPackages.map((p) => (
                  <option key={p.id || p._id} value={p.name}>{p.name}</option>
                ))}
                {!isLoadingOptions && filteredPackages.length === 0 && (
                  <option value="">{optionsError ? "Failed to load services" : "No services available"}</option>
                )}
              </select>
              {isLoadingOptions ? (
                <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[#ea580c] animate-spin" aria-hidden="true" />
              ) : (
                <svg className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className={`text-xs font-semibold uppercase tracking-wide ${errors.date ? 'text-red-500' : 'text-gray-500'}`}>
              Date {errors.date && '*'}
            </label>
            <input
              type="date"
              min={earliestBookableISO()}
              {...register("date", { required: "Date is required" })}
              className={`w-full bg-gray-50 border ${errors.date ? 'border-red-300 ring-1 ring-red-100' : 'border-gray-200'} text-gray-900 rounded-lg px-4 py-3 [@media(max-height:800px)]:py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#ea580c]`}
            />
          </div>
          <div className="space-y-1.5">
            <label className={`text-xs font-semibold uppercase tracking-wide ${errors.passengers ? 'text-red-500' : 'text-gray-500'}`}>
              Passengers {errors.passengers && '*'}
            </label>
            <input
              type="number"
              min="1"
              {...register("passengers", {
                required: "Passengers are required",
                min: { value: 1, message: "At least 1 passenger" }
              })}
              className={`w-full bg-gray-50 border ${errors.passengers ? 'border-red-300 ring-1 ring-red-100' : 'border-gray-200'} text-gray-900 rounded-lg px-4 py-3 [@media(max-height:800px)]:py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#ea580c]`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">Trip type</label>
            <select
              {...register("tripType")}
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
            >
              <option value="one-way">One way</option>
              <option value="round-trip">Roundtrip</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold uppercase tracking-wide text-gray-500">Service type</label>
            <select
              {...register("direction")}
              className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#ea580c]"
            >
              <option value="Arrival">Arrival</option>
              <option value="Connection">Connection</option>
              <option value="Departure">Departure</option>
            </select>
          </div>
        </div>

        {watch("tripType") === "round-trip" ? (
          <div className="space-y-1.5">
            <label className={`text-xs font-semibold uppercase tracking-wide ${errors.returnDate ? 'text-red-500' : 'text-gray-500'}`}>
              Return date {errors.returnDate && '*'}
            </label>
            <input
              type="date"
              min={watch("date") || earliestBookableISO()}
              {...register("returnDate", { required: "Return date is required for roundtrip" })}
              className={`w-full bg-gray-50 border ${errors.returnDate ? 'border-red-300 ring-1 ring-red-100' : 'border-gray-200'} text-gray-900 rounded-lg px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#ea580c]`}
            />
          </div>
        ) : null}

        <div className="space-y-1.5 pt-2">
          <label className={`text-xs font-semibold uppercase tracking-wide flex justify-between items-center ${errors.email ? 'text-red-500' : 'text-gray-500'}`}>
            <span>Email Address {errors.email && '*'}</span>
            {errors.email && <span className="normal-case text-[10px] font-medium bg-red-50 text-red-600 px-2 py-0.5 rounded">{errors.email.message}</span>}
          </label>
          <input
            type="email"
            placeholder="your@email.com"
            {...register("email", {
              required: "Email is required",
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: "Please enter a valid email address"
              }
            })}
            className={`w-full bg-gray-50 border ${errors.email ? 'border-red-300 ring-1 ring-red-100' : 'border-gray-200'} text-gray-900 rounded-lg px-4 py-3 [@media(max-height:800px)]:py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#ea580c]`}
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting || isLoadingOptions || filteredPackages.length === 0}
          className="w-full bg-[#ea580c] hover:bg-orange-700 text-white font-bold py-4 [@media(max-height:800px)]:py-3 rounded-lg mt-4 [@media(max-height:800px)]:mt-2 transition-all shadow-lg shadow-orange-500/30 flex items-center justify-center gap-2 active:scale-95 disabled:opacity-70"
        >
          {(isSubmitting || isLoadingOptions) && <Loader2 className="h-4 w-4 animate-spin" />}
          {isLoadingOptions ? 'Loading...' : isSubmitting ? 'Checking...' : 'Check Price'}
        </button>
        <p className="text-center text-[10px] text-gray-400 mt-5 [@media(max-height:800px)]:mt-3 font-bold uppercase tracking-tight">No payment required today • 24/7 Support</p>
      </form>
    </div>
  );
}
