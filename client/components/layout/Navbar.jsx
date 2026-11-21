"use client";
import React, { useState } from "react";
import { useContact } from "@/lib/use-contact";
import ServicesMenu, { SERVICE_LINKS } from "@/components/layout/ServicesMenu";

export default function Navbar() {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [mobileServicesOpen, setMobileServicesOpen] = useState(false);
  const contact = useContact();
  const waLink = contact.whatsappHref;
  const displayNumber = contact.whatsapp;

  return (
    <>
      <nav className="absolute top-0 z-50 flex w-full items-center justify-between px-4 py-4 text-white sm:py-6 md:px-12">
        <a href="/" className="flex max-w-[55%] shrink items-center gap-2 hover:opacity-80 transition-opacity">
          <img src="/dluxe-logo.jpg" alt="D'LUXE Logo" className="h-12 w-auto max-w-full object-contain rounded-xl sm:h-16 md:h-20" />
        </a>
        <div className="hidden md:flex items-center gap-8 font-medium text-sm">
          <a href="/locations" className="hover:text-[#ea580c] transition-colors py-2 uppercase tracking-wider font-bold">
            Airport VIP
          </a>
          <ServicesMenu
            className="py-2"
            linkClassName="hover:text-[#ea580c] transition-colors uppercase tracking-wider font-bold"
            menuClassName="absolute left-0 top-full z-50 mt-2 min-w-[210px] rounded-xl border border-white/10 bg-[#0f172a] py-2 shadow-xl"
          />
          <a href="/#reviews" className="hover:text-[#ea580c] transition-colors py-2 uppercase tracking-wider font-bold">
            Reviews
          </a>
          <a href="/contact" className="hover:text-[#ea580c] transition-colors py-2 uppercase tracking-wider font-bold">
            Contact Us
          </a>
          <a href={waLink} target="_blank" rel="noopener noreferrer" className="bg-[#25D366] hover:bg-green-600 flex items-center gap-2 text-white px-6 py-2.5 rounded border border-[#25D366] hover:border-green-600 font-bold transition-all shadow-lg shadow-[#25D366]/20">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 00-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
            <span className="tracking-wide">{displayNumber}</span>
          </a>
        </div>

        <button
          className="md:hidden text-white hover:text-[#ea580c] transition-colors"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        >
          {isMobileMenuOpen ? (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          ) : (
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
          )}
        </button>
      </nav>

      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 bg-[#0f172a]/95 backdrop-blur-sm flex flex-col items-center justify-center gap-6 text-white md:hidden animate-in fade-in duration-200 overflow-y-auto py-16">
          <a href="/locations" onClick={() => setIsMobileMenuOpen(false)} className="text-2xl font-bold hover:text-[#ea580c] transition-colors">Airport VIP</a>
          <button type="button" onClick={() => setMobileServicesOpen((value) => !value)} className="text-2xl font-bold hover:text-[#ea580c] transition-colors">
            Our Services {mobileServicesOpen ? "▴" : "▾"}
          </button>
          {mobileServicesOpen ? (
            <div className="flex flex-col items-center gap-3 text-lg text-gray-200">
              {SERVICE_LINKS.map((item) => (
                <a key={item.href} href={item.href} onClick={() => setIsMobileMenuOpen(false)} className="hover:text-[#ea580c]">
                  {item.label}
                </a>
              ))}
            </div>
          ) : null}
          <a href="/#reviews" onClick={() => setIsMobileMenuOpen(false)} className="text-2xl font-bold hover:text-[#ea580c] transition-colors">Reviews</a>
          <a href="/contact" onClick={() => setIsMobileMenuOpen(false)} className="text-2xl font-bold hover:text-[#ea580c] transition-colors">Contact Us</a>

          <a href={waLink} target="_blank" rel="noopener noreferrer" className="bg-[#25D366] hover:bg-green-600 flex items-center gap-3 text-white px-8 py-3 rounded-md font-semibold text-lg transition-colors mt-4">
            <svg viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51a12.8 12.8 0 00-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" /></svg>
            <span className="tracking-wide text-2xl">{displayNumber}</span>
          </a>
        </div>
      )}
    </>
  );
}
