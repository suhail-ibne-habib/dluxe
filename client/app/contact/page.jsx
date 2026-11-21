"use client";

import { useState } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useContact } from "@/lib/use-contact";

export default function ContactPage() {
  const contact = useContact();
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [status, setStatus] = useState("");
  const [sending, setSending] = useState(false);

  function setField(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event) {
    event.preventDefault();
    setSending(true);
    setStatus("");
    try {
      const res = await fetch("/api/leads", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: form.email,
          airport: form.name ? `Contact: ${form.name}` : "Contact form",
          serviceType: "General inquiry",
          passengers: 1,
          notes: [form.phone && `Phone: ${form.phone}`, form.message].filter(Boolean).join("\n"),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.message || "Could not send your message");
      setStatus("Thanks — we received your message and will reply shortly.");
      setForm({ name: "", email: "", phone: "", message: "" });
    } catch (error) {
      setStatus(error.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#f8fafc] text-[#0f172a]">
      <div className="bg-[#0f172a]"><Navbar /></div>
      <header className="bg-[#0f172a] px-4 pb-16 pt-28 text-center text-white md:px-12">
        <h1 className="text-4xl font-extrabold tracking-tight md:text-5xl">Contact Us</h1>
        <p className="mx-auto mt-4 max-w-2xl text-gray-300">
          Reach the D&apos;LUXE team for Airport VIP, tours, charters, car rental, or hourly car service.
        </p>
      </header>

      <main className="mx-auto grid max-w-5xl gap-8 px-4 py-12 md:grid-cols-2 md:px-12">
        <section className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-xl font-bold">Direct lines</h2>
          <ul className="mt-6 space-y-4 text-sm">
            <li>
              <p className="font-semibold text-gray-500">Phone</p>
              <a href={contact.phoneHref} className="text-lg font-bold text-[#0f172a] hover:text-[#ea580c]">{contact.phone}</a>
            </li>
            <li>
              <p className="font-semibold text-gray-500">Email</p>
              <a href={contact.emailHref} className="text-lg font-bold text-[#0f172a] hover:text-[#ea580c]">{contact.email}</a>
            </li>
            <li>
              <p className="font-semibold text-gray-500">WhatsApp</p>
              <a href={contact.whatsappHref} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-lg font-bold text-[#25D366] hover:opacity-80">
                {contact.whatsapp}
              </a>
            </li>
          </ul>
        </section>

        <section className="rounded-2xl bg-white p-6 shadow-sm md:p-8">
          <h2 className="text-xl font-bold">Send a message</h2>
          <form onSubmit={submit} className="mt-6 grid gap-4">
            <input required placeholder="Your name" value={form.name} onChange={(e) => setField("name", e.target.value)} className="h-11 rounded-xl border border-gray-200 px-3 text-sm" />
            <input required type="email" placeholder="Email" value={form.email} onChange={(e) => setField("email", e.target.value)} className="h-11 rounded-xl border border-gray-200 px-3 text-sm" />
            <input placeholder="Phone" value={form.phone} onChange={(e) => setField("phone", e.target.value)} className="h-11 rounded-xl border border-gray-200 px-3 text-sm" />
            <textarea required rows={4} placeholder="How can we help?" value={form.message} onChange={(e) => setField("message", e.target.value)} className="rounded-xl border border-gray-200 px-3 py-2 text-sm" />
            <button disabled={sending} type="submit" className="h-11 rounded-xl bg-[#ea580c] font-bold text-white disabled:opacity-70">
              {sending ? "Sending..." : "Send message"}
            </button>
            {status ? <p className="text-sm text-gray-600">{status}</p> : null}
          </form>
        </section>
      </main>
      <Footer />
    </div>
  );
}
