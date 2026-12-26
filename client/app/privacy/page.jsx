import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

export const metadata = {
  title: "Privacy Policy | D'LUXE",
  description: "How D'LUXE collects and uses personal information for bookings and inquiries.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#f8fafc] text-[#0f172a] font-sans antialiased">
      <Navbar />
      <header className="bg-gray-900 text-white pt-36 pb-16">
        <div className="max-w-3xl mx-auto px-4 md:px-12">
          <p className="text-xs font-bold uppercase tracking-widest text-[#ea580c] mb-3">Legal</p>
          <h1 className="text-4xl font-black tracking-tight">Privacy Policy</h1>
          <p className="text-gray-300 mt-3">Last updated: 27 December 2026</p>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 md:px-12 py-12 space-y-8 text-sm leading-relaxed text-gray-700">
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-gray-900">1. Information we collect</h2>
          <p>
            We collect the details you submit for a booking or inquiry, such as name, email, phone
            number, flight information, passenger details, and service preferences.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-gray-900">2. How we use it</h2>
          <p>
            We use this information to review availability, arrange the requested service, send
            confirmations, and respond to questions. We do not sell personal information.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-gray-900">3. Sharing</h2>
          <p>
            We share booking details with airport, transport, and service partners only as needed to
            deliver the service you requested.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-gray-900">4. Retention and security</h2>
          <p>
            We keep booking records for as long as needed to provide the service, meet legal
            obligations, and resolve disputes. Access is limited to staff and systems that need it.
          </p>
        </section>
        <section className="space-y-3">
          <h2 className="text-xl font-bold text-gray-900">5. Contact</h2>
          <p>
            To ask about your personal information, use the contact page or the reservations email
            published on the booking pages.
          </p>
        </section>
      </main>
      <Footer />
    </div>
  );
}
