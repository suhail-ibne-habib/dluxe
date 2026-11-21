"use client";

import { useEffect, useMemo, useState } from "react";
import { MapPin, Users, Clock } from "lucide-react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import SameDayNotice from "@/components/booking/SameDayNotice";
import { isSameDay, todayISO } from "@/lib/booking-dates";
import { formatUsd } from "@/lib/currency";
import { absoluteUrl } from "@/lib/media";

const emptyForm = {
  pickupLocation: "",
  dropoffLocation: "",
  serviceDate: "",
  serviceTime: "10:00",
  hours: "2",
  notes: "",
  name: "",
  email: "",
  phone: "",
};

function FieldLabel({ children }) {
  return <span className="text-sm font-semibold text-[#0f172a]">{children}</span>;
}

export default function CarServicePage() {
  const [vehicles, setVehicles] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetch("/api/car-service/vehicles")
      .then((res) => res.json())
      .then((data) => setVehicles(Array.isArray(data) ? data : []))
      .catch(() => setVehicles([]));
  }, []);

  const selected = useMemo(
    () => vehicles.find((car) => String(car.id) === String(selectedId)) || null,
    [vehicles, selectedId]
  );

  const sameDay = isSameDay(form.serviceDate);
  const hours = Math.max(1, Number(form.hours || 1));
  const estimate = selected ? Number(selected.pricePerHour || 0) * hours : 0;

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    if (!selected) {
      setMessage("Please select a vehicle.");
      return;
    }
    if (sameDay) {
      setMessage("For same day booking please contact us via WhatsApp.");
      return;
    }
    setSending(true);
    setMessage("");
    try {
      const res = await fetch("/api/car-service/requests", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vehicleId: selected.id,
          vehicleName: selected.name,
          pricePerHour: selected.pricePerHour,
          hours,
          pickupLocation: form.pickupLocation,
          dropoffLocation: form.dropoffLocation,
          serviceDate: form.serviceDate,
          serviceTime: form.serviceTime,
          notes: form.notes,
          name: form.name,
          email: form.email,
          phone: form.phone,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Could not send the request");
      setMessage("Request received. Our team will confirm your car service.");
      setForm(emptyForm);
      setSelectedId(null);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f4f6f5] text-[#0f172a]">
      <Navbar />
      <header className="relative h-[420px] overflow-hidden md:h-[500px]">
        <img
          src="https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=2400&q=80"
          alt="Luxury car service"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/55 via-black/35 to-black/55" />
        <div className="relative z-10 mx-auto flex h-full max-w-4xl flex-col items-center justify-center px-6 pt-24 text-center text-white">
          <h1 className="text-balance text-3xl font-extrabold leading-tight drop-shadow-md sm:text-4xl md:text-5xl">
            Hourly Car Service in Saint Maarten
          </h1>
          <p className="mt-4 max-w-2xl text-balance text-sm leading-relaxed text-white/95 md:text-lg">
            Choose pickup and drop-off anywhere on the island. Per-hour rates with chauffeur service for each vehicle.
          </p>
        </div>
      </header>

      <main className="relative z-10 mx-auto -mt-16 max-w-6xl px-4 pb-16">
        <section className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-2xl font-extrabold">Request car service</h2>
          <p className="mt-2 text-sm text-gray-500 md:text-base">
            Tell us where to pick you up and where to drop you off in Saint Maarten. Select a vehicle and hours.
          </p>

          <form onSubmit={submit} className="mt-8 grid gap-6">
            <div className="grid gap-5 md:grid-cols-2">
              <label className="grid gap-2">
                <FieldLabel><MapPin className="mr-1 inline h-4 w-4 text-[#ea580c]" /> Pickup in Saint Maarten *</FieldLabel>
                <input
                  required
                  value={form.pickupLocation}
                  onChange={(event) => setField("pickupLocation", event.target.value)}
                  placeholder="Hotel, villa, airport, or address"
                  className="h-12 rounded-xl border border-gray-200 px-3 text-sm"
                />
              </label>
              <label className="grid gap-2">
                <FieldLabel><MapPin className="mr-1 inline h-4 w-4 text-[#ea580c]" /> Drop-off in Saint Maarten *</FieldLabel>
                <input
                  required
                  value={form.dropoffLocation}
                  onChange={(event) => setField("dropoffLocation", event.target.value)}
                  placeholder="Destination address"
                  className="h-12 rounded-xl border border-gray-200 px-3 text-sm"
                />
              </label>
              <div className="grid gap-2">
                <FieldLabel>Date & time *</FieldLabel>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_7rem]">
                  <input required type="date" min={todayISO()} value={form.serviceDate} onChange={(event) => setField("serviceDate", event.target.value)} className="h-12 min-w-0 w-full rounded-xl border border-gray-200 px-3 text-sm" />
                  <input required type="time" value={form.serviceTime} onChange={(event) => setField("serviceTime", event.target.value)} className="h-12 min-w-0 w-full rounded-xl border border-gray-200 px-3 text-sm" />
                </div>
              </div>
              <label className="grid gap-2">
                <FieldLabel><Clock className="mr-1 inline h-4 w-4 text-[#ea580c]" /> Hours *</FieldLabel>
                <input required type="number" min="1" step="1" value={form.hours} onChange={(event) => setField("hours", event.target.value)} className="h-12 rounded-xl border border-gray-200 px-3 text-sm" />
              </label>
            </div>

            <SameDayNotice show={sameDay} />

            <div>
              <h3 className="text-lg font-extrabold">Select a vehicle</h3>
              <div className="mt-4 grid gap-5 md:grid-cols-2">
                {vehicles.map((car) => {
                  const active = String(car.id) === String(selectedId);
                  return (
                    <button
                      key={car.id}
                      type="button"
                      onClick={() => setSelectedId(car.id)}
                      className={`rounded-2xl border p-4 text-left transition ${active ? "border-[#ea580c] ring-2 ring-[#ea580c]/30" : "border-gray-100 hover:border-gray-300"}`}
                    >
                      <img src={absoluteUrl(car.imageUrl) || "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80"} alt="" className="h-40 w-full rounded-xl object-cover" />
                      <div className="mt-3 flex items-start justify-between gap-3">
                        <div>
                          <h4 className="text-lg font-extrabold">{car.name}</h4>
                          <p className="mt-1 text-sm text-gray-500">{car.summary}</p>
                        </div>
                        <p className="shrink-0 text-right">
                          <span className="text-xl font-extrabold">{formatUsd(car.pricePerHour)}</span>
                          <span className="block text-xs text-gray-400">/ hour</span>
                        </p>
                      </div>
                      <ul className="mt-3 space-y-1 text-sm text-gray-600">
                        <li className="inline-flex items-center gap-2"><Users className="h-4 w-4 text-[#ea580c]" /> Seating capacity: {car.seats}</li>
                        <li>Chair type: {car.chairType || "—"}</li>
                        <li>Exterior color: {car.exteriorColor || "—"}</li>
                      </ul>
                    </button>
                  );
                })}
              </div>
              {!vehicles.length ? <p className="mt-4 text-sm text-gray-500">Vehicles will appear here once added in admin.</p> : null}
            </div>

            {selected ? (
              <p className="rounded-xl bg-orange-50 px-4 py-3 text-sm font-medium text-[#9a3412]">
                Estimated total for {hours} hour{hours === 1 ? "" : "s"} in the {selected.name}: {formatUsd(estimate)}
              </p>
            ) : null}

            <label className="grid gap-2">
              <FieldLabel>Notes</FieldLabel>
              <textarea value={form.notes} onChange={(event) => setField("notes", event.target.value)} rows={3} placeholder="Luggage count, child seats, stops, etc." className="rounded-xl border border-gray-200 px-3 py-2 text-sm" />
            </label>

            <div className="border-t border-gray-100 pt-5">
              <h3 className="text-lg font-extrabold">Contact details</h3>
              <div className="mt-4 grid gap-4 md:grid-cols-3">
                <input required placeholder="Name" value={form.name} onChange={(event) => setField("name", event.target.value)} className="h-12 rounded-xl border border-gray-200 px-3 text-sm" />
                <input required type="email" placeholder="Email" value={form.email} onChange={(event) => setField("email", event.target.value)} className="h-12 rounded-xl border border-gray-200 px-3 text-sm" />
                <input placeholder="Phone" value={form.phone} onChange={(event) => setField("phone", event.target.value)} className="h-12 rounded-xl border border-gray-200 px-3 text-sm" />
              </div>
            </div>

            <button disabled={sending || sameDay || !selected} type="submit" className="h-12 rounded-xl bg-[#ea580c] px-6 font-bold text-white disabled:opacity-70 md:w-fit">
              {sending ? "Sending..." : "Send car service request"}
            </button>
            {message ? <p className="text-sm text-gray-600">{message}</p> : null}
          </form>
        </section>
      </main>
      <Footer />
    </div>
  );
}
