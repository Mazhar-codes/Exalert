import { useState } from "react";
import {
  PhoneCall,
  Mail,
  MessageCircle,
  Globe2,
  Heart,
  ChevronDown,
} from "lucide-react";
import { Logo } from "./ui.jsx";

const CURRENCIES = ["USD $", "GBP £", "EUR €", "AED د.إ", "CAD $"];

const COLUMNS = [
  {
    heading: "Services",
    links: [
      ["Grave Attending & Restorations", "#services"],
      ["Floral & Friday Tributes", "#services"],
      ["Burial & Janaza Management", "#services"],
      ["Kull & Khatam Ceremonies", "#services"],
      ["Virtual Memorial & Streaming", "#services"],
      ["Verification Reports", "#trust"],
    ],
  },
  {
    heading: "Company",
    links: [
      ["Our Story", "#top"],
      ["Global Booking", "#booking"],
      ["Pricing & Packages", "#booking"],
      ["Become a Volunteer Worker", "#/auth"],
      ["Sign In / Create Account", "#/auth"],
    ],
  },
  {
    heading: "Legal & Care",
    links: [
      ["Digital Deathcare Privacy Policy", "#contact"],
      ["Media & Photo Consent Terms", "#contact"],
      ["International Service Agreement", "#contact"],
      ["Refund & Care Guarantee", "#contact"],
      ["Cultural & Religious Guidelines", "#contact"],
    ],
  },
];

export default function Footer() {
  const [currency, setCurrency] = useState(CURRENCIES[0]);

  return (
    <footer id="contact" className="relative overflow-hidden bg-emerald-950 text-ivory">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgb(212_175_55/0.08),transparent_50%)]"
      />

      {/* 24/7 helpline banner */}
      <div className="relative border-b border-ivory/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-5 px-6 py-8 sm:flex-row">
          <div className="flex items-center gap-4">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gold-500/15 ring-1 ring-gold-500/40">
              <PhoneCall className="h-5 w-5 text-gold-400" />
            </span>
            <div>
              <p className="font-serif text-lg font-semibold">
                Immediate assistance, any hour, any timezone
              </p>
              <p className="text-sm text-ivory/60">
                Bereavement is never 9-to-5. Our care team answers 24/7.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href="tel:+18005550137"
              className="flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-3 text-sm font-semibold text-emerald-950 transition hover:bg-gold-400"
            >
              <PhoneCall className="h-4 w-4" />
              +1 (800) 555-0137
            </a>
            <a
              href="https://wa.me/18005550137"
              className="flex items-center gap-2 rounded-xl border border-ivory/20 px-5 py-3 text-sm font-semibold text-ivory transition hover:border-gold-500/60 hover:bg-ivory/5"
            >
              <MessageCircle className="h-4 w-4 text-gold-400" />
              WhatsApp Us
            </a>
          </div>
        </div>
      </div>

      {/* main columns */}
      <div className="relative mx-auto grid max-w-6xl gap-12 px-6 py-16 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <a href="#top" className="flex items-center gap-2.5">
            <Logo className="h-10 w-10" />
            <span>
              <span className="block font-serif text-2xl leading-none font-semibold tracking-[0.12em]">
                EX-ALERTBOOK
              </span>
              <span className="block font-serif text-sm text-gold-400 italic">
                A Glimmer of Hope
              </span>
            </span>
          </a>
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/60">
            Honoring departed loved ones back home with dignity, devotion, and
            absolute transparency — for families who live oceans away but hold
            them close in heart.
          </p>

          <div className="mt-6">
            <label
              htmlFor="currency"
              className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-ivory/50 uppercase"
            >
              <Globe2 className="h-3.5 w-3.5 text-gold-400" />
              Preferred currency
            </label>
            <div className="relative w-44">
              <select
                id="currency"
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
                className="w-full appearance-none rounded-xl border border-ivory/20 bg-emerald-900 px-4 py-2.5 pr-10 text-sm font-medium text-ivory transition focus:border-gold-500 focus:outline-none"
              >
                {CURRENCIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-gold-400" />
            </div>
          </div>

          <div className="mt-6 space-y-2 text-sm text-ivory/60">
            <a
              href="mailto:care@abodeofpeace.com"
              className="flex items-center gap-2 transition hover:text-gold-300"
            >
              <Mail className="h-4 w-4 text-gold-400" />
              care@abodeofpeace.com
            </a>
          </div>
        </div>

        {COLUMNS.map((col) => (
          <nav key={col.heading} aria-label={col.heading}>
            <h3 className="mb-4 text-xs font-semibold tracking-[0.2em] text-gold-400 uppercase">
              {col.heading}
            </h3>
            <ul className="space-y-2.5">
              {col.links.map(([label, href]) => (
                <li key={label}>
                  <a
                    href={href}
                    className="text-sm text-ivory/65 transition hover:text-gold-300"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>

      {/* bottom bar */}
      <div className="relative border-t border-ivory/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-6 text-xs text-ivory/45 sm:flex-row">
          <p>© {new Date().getFullYear()} EX-ALERTBOOK. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Crafted with <Heart className="h-3.5 w-3.5 fill-gold-500 text-gold-500" /> and
            reverence, serving families in 32 countries.
          </p>
        </div>
      </div>
    </footer>
  );
}
