import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "Terms & Conditions | D'LUXE",
  description: "Terms and conditions for D'LUXE airport VIP and concierge bookings.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] font-sans antialiased">
      <Navbar />
      <header className="bg-gray-900 text-white pt-36 pb-16">
        <div className="max-w-3xl mx-auto px-4 md:px-12">
          <p className="text-xs font-bold uppercase tracking-widest text-[#ea580c] mb-3">Legal</p>
          <h1 className="text-4xl font-black tracking-tight">Terms &amp; Conditions</h1>
          <p className="text-gray-300 mt-3">Last updated: 27 December 2026</p>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 md:px-12 py-12 space-y-8 text-sm leading-relaxed text-gray-700">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-gray-900">1. Bookings</h2>
          <p>
            A booking request submitted through this website is a request for D&apos;LUXE airport VIP,
            concierge, charter, transfer, rental, or tour services. A request is confirmed only after
            our team verifies availability and sends a confirmation.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-gray-900">2. Prices and payment</h2>
          <p>
            Quoted prices are shown in euros unless stated otherwise. Passenger totals are based on
            the selected package and passenger count. No payment is required to submit a request.
            Payment terms are provided with the confirmation or invoice.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-gray-900">3. Changes and cancellations</h2>
          <p>
            Please contact D&apos;LUXE as soon as possible if your flight, date, passenger count, or
            service needs change. Cancellation and change conditions depend on the airport, supplier,
            and how close the request is to the service time.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-gray-900">4. Passenger responsibilities</h2>
          <p>
            You are responsible for providing accurate flight, passport, and contact details, and for
            meeting airline and airport requirements. D&apos;LUXE is not responsible for delays caused
            by incomplete or incorrect information.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-gray-900">5. Contact</h2>
          <p>
            Questions about these terms can be sent through the contact page or to the reservations
            email published on the booking pages.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
