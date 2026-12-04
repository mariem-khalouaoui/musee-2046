"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Manrope } from "next/font/google";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "The Concept", href: "#concept" },
  { label: "Timeline", href: "#timeline" },
  { label: "Collections", href: "#collections" },
];

const buttonClass =
  "group inline-flex items-center gap-2 rounded-full bg-moon text-sm font-semibold text-night transition duration-300 hover:-translate-y-0.5 hover:brightness-110 hover:shadow-[0_8px_28px_rgba(255,214,90,0.45)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-moon motion-reduce:transition-none motion-reduce:hover:translate-y-0";

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [active, setActive] = useState("#home");

  /* Highlight the link of the section that crosses the middle of the screen. */
  useEffect(() => {
    const targets = navLinks
      .map((link) => document.querySelector(link.href))
      .filter((el): el is Element => el !== null);
    if (targets.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActive(`#${entry.target.id}`);
        });
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );

    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`${manrope.className} sticky top-0 z-50 border-b border-white/10 bg-[#050505]/70 px-6 py-3 text-white backdrop-blur-xl md:px-12`}
    >
      <nav className="mx-auto flex max-w-7xl items-center justify-between gap-6">
        <Link
          href="#home"
          className="text-lg font-bold tracking-[0.2em] text-white"
          onClick={() => setMenuOpen(false)}
        >
          MUSEUM<span className="text-[#EF5A43]">.</span>2046
        </Link>

        {/* Desktop navigation */}
        <ul className="hidden items-center gap-1 rounded-full border border-white/10 bg-black/50 p-1 md:flex">
          {navLinks.map((link) => {
            const on = active === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={on ? "location" : undefined}
                  className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm transition motion-reduce:transition-none ${
                    on
                      ? "bg-white/10 text-white"
                      : "text-white/60 hover:text-white"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1 w-1 rounded-full ${
                      on ? "bg-[#EF5A43]" : "bg-white/30"
                    }`}
                  />
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Enter museum button */}
        <Link href="/explore" className={`${buttonClass} hidden px-5 py-2.5 md:inline-flex`}>
          Enter Museum
          <span
            aria-hidden="true"
            className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
          >
            →
          </span>
        </Link>

        {/* Mobile menu button */}
        <button
          type="button"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen(!menuOpen)}
          className="rounded-full border border-white/15 bg-black/50 px-4 py-2 text-sm text-white transition hover:border-[#EF5A43] md:hidden"
        >
          {menuOpen ? "Close" : "Menu"}
        </button>
      </nav>

      {/* Mobile navigation */}
      {menuOpen && (
        <div className="absolute inset-x-0 top-full border-b border-white/10 bg-[#050505]/95 px-6 py-6 backdrop-blur-xl md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-5">
            {navLinks.map((link) => {
              const on = active === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  aria-current={on ? "location" : undefined}
                  className={`flex items-center gap-3 text-sm transition ${
                    on ? "text-white" : "text-white/60 hover:text-white"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-1.5 w-1.5 rounded-full ${
                      on ? "bg-[#EF5A43]" : "bg-white/30"
                    }`}
                  />
                  {link.label}
                </Link>
              );
            })}

            <Link
              href="/explore"
              onClick={() => setMenuOpen(false)}
              className={`${buttonClass} mt-2 justify-center px-5 py-3`}
            >
              Enter Museum
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}