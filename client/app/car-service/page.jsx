"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MapPin, Users } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SameDayNotice from "@/components/booking/SameDayNotice";
import LoadingViewer from "@/components/ui/LoadingViewer";
import { isSameDay, todayISO } from "@/lib/booking-dates";
import { formatMoney } from "@/lib/currency";
import { queryKeys } from "@/lib/query-keys";
import { publicGet } from "@/lib/public-api";

const hours = Array.from({ length: 24 }, (_, hour) => String(hour).padStart(2, "0"));
const minutes = ["00", "15", "30", "45"];

const emptySearch = {
  pickupLocation: "",
  dropoffLocation: "",
  serviceDate: "",
  serviceHour: "12",
  serviceMinute: "00",
  flightNumber: "",
  placeOfStay: "",
  passengers: "1",
};

function FieldLabel({ children }) {
  return <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0f172a]">{children}</span>;
}

function SelectBox({ value, onChange, children, required }) {
  return (
    <select required={required} value={value} onChange={onChange} className="h-12 w-full rounded-xl border border-gray-200 bg-white px-3 text-sm text-gray-700">
      {children}
    </select>
  );
}

export default function CarServicePage() {
  const [search, setSearch] = useState(emptySearch);
  const [selected, setSelected] = useState(null);
  const [contact, setContact] = useState({ name: "", email: "", phone: "", notes: "" });
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  const { data: fleet = [], isPending: loading, isError, error } = useQuery({
    queryKey: queryKeys.carServiceFleet.all,
    queryFn: async () => {
      const data = await publicGet("/api/car-service-fleet");
      return Array.isArray(data) ? data : [];
    },
  });

  function setField(key, value) {
    setSearch((current) => ({ ...current, [key]: value }));
  }

  const sameDay = isSameDay(search.serviceDate);

  async function submitRequest(event) {
    event.preventDefault();
    if (!selected) {
      setMessage("Please select a vehicle first.");
      return;
    }
    if (sameDay) {
      setMessage("For same day booking please contact us via WhatsApp.");
      return;
    }
    setSending(true);
    setMessage("");
    try {
      const res = await fetch("/api/car-service-requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleName: selected.name,
          pickupLocation: search.pickupLocation,
          dropoffLocation: search.dropoffLocation,
          serviceDate: search.serviceDate,
          serviceTime: `${search.serviceHour}:${search.serviceMinute}`,
          flightNumber: search.flightNumber,
          placeOfStay: search.placeOfStay,
          passengers: Number(search.passengers || 1),
          ...contact,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not send the request");
      setMessage("Request received. Our team will confirm your chauffeur.");
      setContact({ name: "", email: "", phone: "", notes: "" });
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f4f6f5] text-[#0f172a]">
      <Navbar />
      <header className="relative h-[460px] overflow-hidden sm:h-[520px] md:h-[560px]">
        <img
          src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=2000&q=80"
          alt="Chauffeur car service"
          className="absolute inset-0 h-full w-full object-cover object-[center_40%]"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/50" />
        <div className="relative z-10 mx-auto flex h-full max-w-4xl flex-col items-center justify-center px-5 pb-28 pt-20 text-center text-white sm:px-6 sm:pb-36 sm:pt-24">
          <h1 className="text-balance text-3xl font-extrabold leading-tight drop-shadow-md sm:text-4xl md:text-5xl">
            Private Car Service &amp; Chauffeur
          </h1>
          <p className="mt-4 max-w-2xl text-balance text-sm leading-relaxed text-white/95 md:text-lg">
            Airport transfers and private chauffeur rides with discrete, on-time service. Choose a vehicle and send a request.
          </p>
        </div>
      </header>

      <main className="relative z-10 mx-auto -mt-28 max-w-6xl px-4 pb-16">
        <form onSubmit={submitRequest} className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-2xl font-bold">Request a chauffeur</h2>
          <p className="mt-1 text-sm text-gray-500">Select a vehicle, enter pickup details, and we will confirm availability.</p>

          <div className="mt-6 grid gap-5 md:grid-cols-2">
            <label className="grid gap-2">
              <FieldLabel><MapPin className="inline h-4 w-4 text-[#16a34a]" /> Pickup Location *</FieldLabel>
              <input required value={search.pickupLocation} onChange={(event) => setField("pickupLocation", event.target.value)} placeholder="Airport, hotel, or address" className="h-12 rounded-xl border border-gray-200 px-3 text-sm" />
            </label>
            <label className="grid gap-2">
              <FieldLabel><MapPin className="inline h-4 w-4 text-[#16a34a]" /> Drop-off Location *</FieldLabel>
              <input required value={search.dropoffLocation} onChange={(event) => setField("dropoffLocation", event.target.value)} placeholder="Airport, hotel, or address" className="h-12 rounded-xl border border-gray-200 px-3 text-sm" />
            </label>

            <div className="grid gap-2">
              <FieldLabel>Service Date & Time *</FieldLabel>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_4.5rem_4.5rem]">
                <input required type="date" min={todayISO()} value={search.serviceDate} onChange={(event) => setField("serviceDate", event.target.value)} className="h-12 min-w-0 w-full rounded-xl border border-gray-200 px-3 text-sm" />
                <div className="grid grid-cols-2 gap-2 sm:contents">
                  <SelectBox value={search.serviceHour} onChange={(event) => setField("serviceHour", event.target.value)}>{hours.map((hour) => <option key={hour}>{hour}</option>)}</SelectBox>
                  <SelectBox value={search.serviceMinute} onChange={(event) => setField("serviceMinute", event.target.value)}>{minutes.map((minute) => <option key={minute}>{minute}</option>)}</SelectBox>
                </div>
              </div>
            </div>
            <label className="grid gap-2">
              <FieldLabel><Users className="inline h-4 w-4 text-[#16a34a]" /> Passengers *</FieldLabel>
              <input required type="number" min="1" max="20" value={search.passengers} onChange={(event) => setField("passengers", event.target.value)} className="h-12 rounded-xl border border-gray-200 px-3 text-sm" />
            </label>

            <label className="grid gap-2">
              <FieldLabel>Flight Number</FieldLabel>
              <input value={search.flightNumber} onChange={(event) => setField("flightNumber", event.target.value)} placeholder="Optional" className="h-12 rounded-xl border border-gray-200 px-3 text-sm" />
            </label>
            <label className="grid gap-2">
              <FieldLabel>Place of Stay</FieldLabel>
              <input value={search.placeOfStay} onChange={(event) => setField("placeOfStay", event.target.value)} placeholder="Hotel or address" className="h-12 rounded-xl border border-gray-200 px-3 text-sm" />
            </label>
          </div>

          <div className="mt-5">
            <SameDayNotice show={sameDay} />
          </div>

          <section id="fleet" className="mt-8">
            <h3 className="text-lg font-bold">Choose a vehicle</h3>
            <LoadingViewer
              isPending={loading}
              isError={isError}
              error={error}
              className="mt-4"
              fallback={<p className="mt-4 text-sm text-gray-500">Loading fleet...</p>}
            >
            {!loading && fleet.length === 0 ? <p className="mt-4 text-sm text-gray-500">No vehicles listed yet. You can still contact us via WhatsApp.</p> : null}
            <div className="mt-4 grid gap-6 md:grid-cols-3">
              {fleet.map((vehicle) => {
                const active = selected?.id === vehicle.id || selected?.name === vehicle.name;
                return (
                  <button
                    key={vehicle.id || vehicle.name}
                    type="button"
                    onClick={() => { setSelected(vehicle); setMessage(""); }}
                    className={`rounded-[24px] bg-white p-4 text-left shadow-[0_10px_30px_rgba(15,23,42,0.06)] transition ring-2 ${active ? "ring-[#ea580c]" : "ring-transparent hover:ring-orange-200"}`}
                  >
                    <div className="relative overflow-hidden rounded-2xl bg-gray-50">
                      <img
                        src={vehicle.imageUrl || "https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=900&q=80"}
                        alt=""
                        className="h-44 w-full object-cover object-center"
                      />
                      {vehicle.category ? (
                        <span className="absolute right-3 top-3 rounded-full bg-[#8fbf3f] px-3 py-1 text-xs font-semibold text-white shadow-sm">{vehicle.category}</span>
                      ) : null}
                    </div>
                    <h4 className="mt-2 text-xl font-extrabold">{vehicle.name}</h4>
                    <p className="mt-1 line-clamp-2 text-sm text-gray-500">{vehicle.description || "Private chauffeur"}</p>
                    <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-4">
                      <span className="inline-flex items-center gap-2 text-sm font-medium text-[#6f9a32]">
                        <Users className="h-4 w-4" /> {vehicle.capacity || 3} pax
                      </span>
                      <span>
                        <span className="text-2xl font-extrabold">{formatMoney(vehicle.price)}</span>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
            </LoadingViewer>
          </section>

          <div className="mt-8 grid gap-3 md:grid-cols-3">
            <input required placeholder="Your name" value={contact.name} onChange={(event) => setContact({ ...contact, name: event.target.value })} className="h-11 rounded-xl border border-gray-200 px-3" />
            <input required type="email" placeholder="Email" value={contact.email} onChange={(event) => setContact({ ...contact, email: event.target.value })} className="h-11 rounded-xl border border-gray-200 px-3" />
            <input required placeholder="Phone" value={contact.phone} onChange={(event) => setContact({ ...contact, phone: event.target.value })} className="h-11 rounded-xl border border-gray-200 px-3" />
          </div>
          <textarea
            placeholder="Notes (optional)"
            value={contact.notes}
            onChange={(event) => setContact({ ...contact, notes: event.target.value })}
            rows={3}
            className="mt-3 w-full rounded-xl border border-gray-200 px-3 py-2 text-sm"
          />

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button disabled={sending || sameDay || !selected} className="h-11 rounded-xl bg-[#ea580c] px-6 font-bold text-white disabled:opacity-70" type="submit">
              {sending ? "Sending..." : "Send request"}
            </button>
            {message ? <p className="text-sm text-gray-600">{message}</p> : null}
            {!selected && !message ? <p className="text-sm text-gray-500">Select a vehicle to continue.</p> : null}
          </div>
        </form>
      </main>
      <Footer />
    </div>
  );
}
