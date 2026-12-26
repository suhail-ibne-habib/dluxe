"use client";
import React from "react";
import Link from "next/link";

function goToReviews(event) {
  if (typeof window === "undefined") return;
  if (window.location.pathname !== "/") return;
  event.preventDefault();
  window.history.pushState(null, "", "/#reviews");
  document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth", block: "start" });
  window.dispatchEvent(new HashChangeEvent("hashchange"));
}

export default function Footer() {
  return (
    <footer className="bg-[#0f172a] text-gray-400 py-16 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-4 md:px-12 grid grid-cols-1 md:grid-cols-12 gap-12">
        {/* Logo Column */}
        <div className="md:col-span-4">
          <Link href="/" className="inline-flex items-center gap-2 mb-6 hover:opacity-80 transition-opacity">
            <img src="/dluxe-logo.jpg" alt="D'LUXE Logo" className="h-20 w-auto object-contain rounded-xl shadow-lg" />
          </Link>
          <p className="text-sm leading-relaxed mb-6 max-w-xs">
            Providing elite airport concierge, VIP terminal services, and private aircraft charters globally. Experience the pinnacle of luxury travel.
          </p>
          <div className="flex gap-4">
            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#ea580c] hover:text-white transition-colors">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616-.054 2.281 1.581 4.415 3.949 4.89-.693.188-1.452.232-2.224.084.626 1.956 2.444 3.379 4.6 3.419-2.07 1.623-4.678 2.348-7.29 2.04 2.179 1.397 4.768 2.212 7.548 2.212 9.142 0 14.307-7.721 13.995-14.646.962-.695 1.797-1.562 2.457-2.549z"/></svg>
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#ea580c] hover:text-white transition-colors">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/></svg>
            </a>
            <a href="#" className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-[#ea580c] hover:text-white transition-colors">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/></svg>
            </a>
          </div>
        </div>

        {/* Quick Navigation Column */}
        <div className="md:col-span-3">
          <h4 className="text-white font-bold mb-6 tracking-wide uppercase text-sm">Navigation</h4>
          <ul className="space-y-3 text-sm">
            <li><Link href="/services" className="hover:text-[#ea580c] transition-colors">Our Services & Packages</Link></li>
            <li><Link href="/locations" className="hover:text-[#ea580c] transition-colors">Airport VIP</Link></li>
            <li><Link href="/charter" className="hover:text-[#ea580c] transition-colors">Private Jet Charter</Link></li>
            <li><Link href="/car-service" className="hover:text-[#ea580c] transition-colors">Car Service</Link></li>
            <li><Link href="/rentals" className="hover:text-[#ea580c] transition-colors">Car Rental</Link></li>
            <li><Link href="/tours" className="hover:text-[#ea580c] transition-colors">Tours</Link></li>
            <li><Link href="/#reviews" onClick={goToReviews} className="hover:text-[#ea580c] transition-colors">Client Reviews</Link></li>
            <li><Link href="/contact" className="hover:text-[#ea580c] transition-colors">Contact Us</Link></li>
          </ul>
        </div>

        {/* Popular Airports Column */}
        <div className="md:col-span-5">
          <h4 className="text-white font-bold mb-6 tracking-wide uppercase text-sm">Popular Airport VIP Hubs</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <ul className="space-y-3">
              <li><Link href="/locations/sint-maarten" className="hover:text-[#ea580c] transition-colors">SXM - Princess Juliana, Sint Maarten</Link></li>
              <li><Link href="/locations/saint-barths" className="hover:text-[#ea580c] transition-colors">SBH - Saint Barthélemy Airport</Link></li>
              <li><Link href="/airport/london-heathrow" className="hover:text-[#ea580c] transition-colors">LHR - London Heathrow, UK</Link></li>
              <li><Link href="/airport/paris-cdg" className="hover:text-[#ea580c] transition-colors">CDG - Paris Charles de Gaulle</Link></li>
            </ul>
            <ul className="space-y-3">
              <li><Link href="/airport/frankfurt-fra" className="hover:text-[#ea580c] transition-colors">FRA - Frankfurt, Germany</Link></li>
              <li><Link href="/airport/new-york-jfk" className="hover:text-[#ea580c] transition-colors">JFK - New York, USA</Link></li>
              <li><Link href="/airport/cancun-cun" className="hover:text-[#ea580c] transition-colors">CUN - Cancun, Mexico</Link></li>
              <li>
                <Link href="/locations" className="text-[#ea580c] hover:text-white font-semibold flex items-center gap-1 transition-colors mt-2">
                  <span>View All Airport VIP Locations</span>
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Banner */}
      <div className="max-w-7xl mx-auto px-4 md:px-12 mt-16 pt-8 border-t border-gray-800 flex flex-col md:flex-row justify-between items-center gap-4">
        <p className="text-xs text-gray-500">© 2026 D'LUXE Concierge. All rights reserved.</p>
        <div className="flex items-center gap-4 text-xs">
          <Link href="/terms" className="hover:text-[#ea580c] transition-colors">Terms &amp; Conditions</Link>
          <Link href="/privacy" className="hover:text-[#ea580c] transition-colors">Privacy Policy</Link>
        </div>
        <div className="flex gap-4">
          <div className="w-8 h-5 bg-gray-800 rounded flex items-center justify-center text-[10px] font-bold">VISA</div>
          <div className="w-8 h-5 bg-gray-800 rounded flex items-center justify-center text-[10px] font-bold">MC</div>
          <div className="w-8 h-5 bg-gray-800 rounded flex items-center justify-center text-[10px] font-bold">AMEX</div>
        </div>
      </div>
    </footer>
  );
}
