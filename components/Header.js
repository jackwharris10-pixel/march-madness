"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { PARTICIPANTS } from "@/lib/participants";

// sorted alpha for the dropdown
const SORTED_NAMES = [...PARTICIPANTS]
  .map((p) => p.name)
  .sort((a, b) => a.localeCompare(b));

export default function Header({ currentUser, onUserChange }) {
  const pathname = usePathname();
  const router = useRouter();
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const participant = PARTICIPANTS.find((p) => p.name === currentUser);

  function handleUserSelect(name) {
    setDropdownOpen(false);
    onUserChange?.(name);
  }

  const navLinks = [
    { href: "/bracket", label: "Bracket" },
    { href: "/leaderboard", label: "Leaderboard" },
  ];

  function isActive(href) {
    return pathname === href || pathname?.startsWith(href + "/");
  }

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="text-2xl leading-none">🏀</span>
            <span
              className="font-black text-xl tracking-tight"
              style={{ color: "#522D80" }}
            >
              The Pick&apos;em
            </span>
          </Link>

          {/* desktop nav */}
          <nav className="hidden sm:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className={[
                  "px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-150",
                  isActive(link.href)
                    ? "bg-orange-50 text-clemson-orange"
                    : "text-gray-600 hover:text-gray-900 hover:bg-gray-50",
                ].join(" ")}
                style={isActive(link.href) ? { color: "#F56600" } : {}}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* right side: user selector + mobile menu */}
          <div className="flex items-center gap-3">

            {/* user selector dropdown */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen((v) => !v)}
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 hover:border-gray-300 transition-all duration-150 text-sm font-medium text-gray-700 shadow-sm"
              >
                {/* avatar circle */}
                <span
                  className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold text-white shrink-0 shadow-sm"
                  style={{ backgroundColor: participant?.color ?? "#522D80" }}
                >
                  {participant?.initials ?? "?"}
                </span>
                <span className="hidden sm:block max-w-[80px] truncate">
                  {currentUser ?? "Select"}
                </span>
                <svg
                  className={`w-3.5 h-3.5 text-gray-400 transition-transform duration-150 ${dropdownOpen ? "rotate-180" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                >
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* dropdown panel */}
              {dropdownOpen && (
                <>
                  {/* backdrop */}
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setDropdownOpen(false)}
                  />
                  <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden">
                    <div className="px-3 py-2 border-b border-gray-100">
                      <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
                        Viewing as
                      </p>
                    </div>
                    <div className="max-h-64 overflow-y-auto py-1">
                      {SORTED_NAMES.map((name) => {
                        const p = PARTICIPANTS.find((x) => x.name === name);
                        return (
                          <button
                            key={name}
                            onClick={() => handleUserSelect(name)}
                            className={[
                              "w-full flex items-center gap-2.5 px-3 py-2 text-sm transition-colors duration-100 text-left",
                              currentUser === name
                                ? "bg-orange-50 font-semibold"
                                : "text-gray-700 hover:bg-gray-50",
                            ].join(" ")}
                          >
                            <span
                              className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold text-white shrink-0"
                              style={{ backgroundColor: p?.color ?? "#ccc" }}
                            >
                              {p?.initials ?? "?"}
                            </span>
                            <span className="truncate">{name}</span>
                            {p?.crown && <span className="ml-auto text-xs">👑</span>}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* mobile hamburger */}
            <button
              onClick={() => setMenuOpen((v) => !v)}
              className="sm:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-50 transition-colors"
              aria-label="Menu"
            >
              {menuOpen ? (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              ) : (
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              )}
            </button>
          </div>
        </div>

        {/* mobile nav dropdown */}
        {menuOpen && (
          <div className="sm:hidden border-t border-gray-100 py-2 pb-3 space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className={[
                  "block px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors",
                  isActive(link.href)
                    ? "bg-orange-50 text-clemson-orange"
                    : "text-gray-700 hover:bg-gray-50",
                ].join(" ")}
                style={isActive(link.href) ? { color: "#F56600" } : {}}
              >
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </header>
  );
}
