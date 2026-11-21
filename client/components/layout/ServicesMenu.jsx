"use client";

import { useEffect, useRef, useState } from "react";

export const SERVICE_LINKS = [
  { href: "/tours", label: "Tours" },
  { href: "/private-charters", label: "Charters" },
  { href: "/rentals", label: "Car Rental" },
  { href: "/car-service", label: "Car Service" },
];

export default function ServicesMenu({
  className = "",
  linkClassName = "hover:text-[#ea580c] transition-colors",
  menuClassName = "absolute left-0 top-full z-50 mt-2 min-w-[200px] rounded-xl border border-white/10 bg-[#0f172a] py-2 shadow-xl",
  itemClassName = "block px-4 py-2.5 text-sm font-semibold text-gray-200 hover:bg-white/5 hover:text-[#ea580c]",
  label = "Our Services",
}) {
  const [open, setOpen] = useState(false);
  const root = useRef(null);

  useEffect(() => {
    function onClick(event) {
      if (!root.current?.contains(event.target)) setOpen(false);
    }
    function onKey(event) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div ref={root} className={`relative ${className}`}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((value) => !value)}
        className={`inline-flex items-center gap-1 ${linkClassName}`}
      >
        {label}
        <svg className={`h-4 w-4 transition-transform ${open ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
        </svg>
      </button>
      {open ? (
        <div className={menuClassName}>
          {SERVICE_LINKS.map((item) => (
            <a key={item.href} href={item.href} className={itemClassName} onClick={() => setOpen(false)}>
              {item.label}
            </a>
          ))}
        </div>
      ) : null}
    </div>
  );
}
