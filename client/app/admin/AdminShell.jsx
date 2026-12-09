"use client";

import React, { useEffect, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { authClient } from '@/lib/auth-client';

const homeLinks = [
  { href: '/admin', label: 'Dashboard', exact: true },
  { href: '/admin/reservations', label: 'Reservations' },
  { href: '/admin/leads', label: 'Leads' },
  { href: '/admin/transactions', label: 'Transactions' },
  { href: '/admin/customers', label: 'Customers' },
  { href: '/admin/rentals', label: 'Rental requests' },
  { href: '/admin/car-service-requests', label: 'Car service requests' },
  { href: '/admin/tour-bookings', label: 'Tour requests' },
  { href: '/admin/charters', label: 'Charter requests' },
];

const catalogLinks = [
  { href: '/admin/locations', label: 'Airport VIP' },
  { href: '/admin/airlines', label: 'Airlines' },
  { href: '/admin/rental-locations', label: 'Rental locations' },
  { href: '/admin/rental-cars', label: 'Rental cars' },
  { href: '/admin/car-service-fleet', label: 'Car service fleet' },
  { href: '/admin/packages', label: 'Packages' },
  { href: '/admin/tours', label: 'Tours' },
  { href: '/admin/pages', label: 'Pages' },
  { href: '/admin/testimonials', label: 'Testimonials' },
  { href: '/admin/settings', label: 'Settings' },
];

function NavLink({ href, label, exact, pathname }) {
  const active = exact ? pathname === href : pathname.startsWith(href);
  return (
    <a
      href={href}
      className={`block px-4 py-2.5 rounded-lg text-sm font-medium transition-colors ${
        active ? 'bg-[#ea580c] text-white' : 'text-gray-300 hover:bg-gray-800'
      }`}
    >
      {label}
    </a>
  );
}

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authorized, setAuthorized] = useState(pathname === '/admin/login');

  useEffect(() => {
    if (pathname === '/admin/login') {
      setAuthorized(true);
      return;
    }

    let cancelled = false;
    (async () => {
      const { data: session } = await authClient.getSession();
      if (cancelled) return;
      if (!session?.user || session.user.role !== 'admin') {
        await authClient.signOut().catch(() => null);
        router.replace('/admin/login');
        return;
      }
      setAuthorized(true);
    })();

    return () => {
      cancelled = true;
    };
  }, [pathname, router]);

  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  if (!authorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="w-10 h-10 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-gray-50 flex print:bg-white">
        <aside className="w-64 bg-gray-900 text-white flex flex-col print:hidden">
          <a href="/" className="p-6 border-b border-gray-800 flex items-center hover:bg-gray-800 transition-colors">
            <img src="/dluxe-logo.jpg" alt="D'LUXE Logo" className="h-16 w-auto object-contain rounded-lg" />
          </a>
          <nav className="flex-1 p-4 space-y-6 overflow-y-auto">
            <div className="space-y-1">
              <p className="px-4 pb-1 text-[10px] font-black uppercase tracking-widest text-gray-500">Home</p>
              {homeLinks.map((link) => (
                <NavLink key={link.href} {...link} pathname={pathname} />
              ))}
            </div>
            <div className="space-y-1">
              <p className="px-4 pb-1 text-[10px] font-black uppercase tracking-widest text-gray-500">Catalog</p>
              {catalogLinks.map((link) => (
                <NavLink key={link.href} {...link} pathname={pathname} />
              ))}
            </div>
          </nav>
          <div className="p-4 border-t border-gray-800 space-y-2">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="block w-full text-left px-4 py-3 text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg transition-colors flex items-center justify-between"
            >
              <span>View Website</span>
              <svg className="w-4 h-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
            </a>
            <button
              onClick={async () => {
                await authClient.signOut();
                window.location.href = '/admin/login';
              }}
              className="w-full text-left px-4 py-3 text-red-400 hover:bg-gray-800 rounded-lg transition-colors"
            >
              Sign Out
            </button>
          </div>
        </aside>

        <main className="flex-1 p-8 print:p-0 print:m-0">
          {children}
        </main>
      </div>
    </>
  );
}
