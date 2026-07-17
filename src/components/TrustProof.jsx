import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Quote,
  Star,
  MoveHorizontal,
  Camera,
  MapPin,
  Clock3,
} from "lucide-react";
import { SectionHeading } from "./ui.jsx";

/* ── Illustrated "before" and "after" grave scenes (pure SVG) ─────── */
function GraveScene({ restored }) {
  return (
    <svg
      viewBox="0 0 640 400"
      className="h-full w-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      {/* sky */}
      <rect width="640" height="400" fill={restored ? "#DCEDE9" : "#C9CFC9"} />
      {/* ground */}
      <rect y="280" width="640" height="120" fill={restored ? "#7FA88F" : "#8B8E7E"} />
      {/* path */}
      <path d="M0 400 L240 280 L400 280 L640 400 Z" fill={restored ? "#D9CBA8" : "#A9A28C"} />
      {/* headstone */}
      <g>
        <rect x="250" y="120" width="140" height="180" rx="70" fill={restored ? "#E8E4DA" : "#8E9089"} />
        <rect x="230" y="285" width="180" height="26" rx="6" fill={restored ? "#D6D0C2" : "#7C7E75"} />
        {restored ? (
          <>
            <path d="M320 150 c-14 16 -20 28 -20 40 a20 20 0 0 0 40 0 c0 -12 -6 -24 -20 -40z" fill="#D4AF37" />
            <rect x="285" y="215" width="70" height="4" rx="2" fill="#0B3C37" opacity="0.6" />
            <rect x="295" y="228" width="50" height="4" rx="2" fill="#0B3C37" opacity="0.4" />
          </>
        ) : (
          <>
            <path d="M300 148 c-10 12 -14 20 -14 29 a14 14 0 0 0 28 0" fill="none" stroke="#6E7069" strokeWidth="3" />
            <path d="M270 170 q30 22 60 4 M275 220 q35 18 70 2" stroke="#6E7069" strokeWidth="3" fill="none" opacity="0.7" />
            <rect x="288" y="215" width="64" height="4" rx="2" fill="#5F615A" opacity="0.5" />
          </>
        )}
      </g>
      {/* vegetation */}
      {restored ? (
        <g>
          {[110, 155, 445, 495, 540].map((x, i) => (
            <g key={x} transform={`translate(${x} ${300 + (i % 2) * 14})`}>
              <line x1="0" y1="0" x2="0" y2="-26" stroke="#0B3C37" strokeWidth="3" />
              <circle cx="0" cy="-32" r="10" fill={i % 2 ? "#D4AF37" : "#C86B6B"} />
            </g>
          ))}
          <ellipse cx="320" cy="330" rx="120" ry="14" fill="#5E8F72" />
        </g>
      ) : (
        <g stroke="#6B6E5C" strokeWidth="3" fill="none" opacity="0.85">
          {[90, 130, 180, 430, 470, 520, 560].map((x, i) => (
            <path
              key={x}
              d={`M${x} 330 q ${i % 2 ? 8 : -8} -28 ${i % 2 ? 16 : -14} -44`}
            />
          ))}
          <path d="M220 320 q 40 -14 90 -4 M340 324 q 50 -16 100 -2" opacity="0.5" />
        </g>
      )}
      {/* sun / haze */}
      <circle cx="560" cy="70" r="34" fill={restored ? "#F0DFA0" : "#B9BCB4"} opacity={restored ? 0.9 : 0.5} />
    </svg>
  );
}

/* ── Interactive before/after comparison ──────────────────────────── */
function BeforeAfter() {
  const [pos, setPos] = useState(50);

  return (
    <motion.div
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="relative"
    >
      <div className="relative aspect-[16/10] overflow-hidden rounded-3xl border border-emerald-900/10 shadow-lift-lg">
        {/* after (base layer) */}
        <div className="absolute inset-0">
          <GraveScene restored />
        </div>
        {/* before (clipped layer) */}
        <div
          className="absolute inset-0"
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}
        >
          <GraveScene restored={false} />
        </div>

        {/* divider handle */}
        <div
          className="absolute top-0 bottom-0 w-0.5 bg-ivory shadow-[0_0_12px_rgb(0_0_0/0.35)]"
          style={{ left: `${pos}%` }}
          aria-hidden="true"
        >
          <span className="absolute top-1/2 left-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-gold-500 bg-ivory shadow-lift">
            <MoveHorizontal className="h-5 w-5 text-emerald-900" />
          </span>
        </div>

        {/* labels */}
        <span className="absolute top-4 left-4 rounded-full bg-slate-ink/70 px-3.5 py-1.5 text-xs font-semibold text-ivory backdrop-blur-sm">
          Before Care
        </span>
        <span className="absolute top-4 right-4 rounded-full bg-emerald-900/85 px-3.5 py-1.5 text-xs font-semibold text-gold-300 backdrop-blur-sm">
          After Restoration
        </span>

        {/* invisible range input drives the slider — fully keyboard accessible */}
        <input
          type="range"
          min="0"
          max="100"
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          aria-label="Drag to compare before and after restoration"
          className="compare-range absolute inset-0 h-full w-full opacity-0"
        />
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs font-medium text-slate-soft">
        <span className="flex items-center gap-1.5">
          <Camera className="h-3.5 w-3.5 text-gold-600" /> 4K photo &amp; video proof
        </span>
        <span className="flex items-center gap-1.5">
          <MapPin className="h-3.5 w-3.5 text-gold-600" /> Geotagged coordinates
        </span>
        <span className="flex items-center gap-1.5">
          <Clock3 className="h-3.5 w-3.5 text-gold-600" /> Timestamped reports
        </span>
      </div>
    </motion.div>
  );
}

/* ── Testimonial carousel ─────────────────────────────────────────── */
const TESTIMONIALS = [
  {
    quote:
      "Living in Manchester, the guilt of not being able to visit my father's grave weighed on me for years. Their quarterly care and the Friday photo reports have given me a peace I can't describe. It feels like I'm there.",
    name: "Ayesha Rahman",
    location: "Manchester, United Kingdom",
    flag: "🇬🇧",
  },
  {
    quote:
      "The livestream of my grandmother's kul ceremony let our whole family in three US states be present together. The geotagged before-and-after photos arrived on WhatsApp before the team even left the cemetery.",
    name: "Omar Siddiqui",
    location: "Houston, United States",
    flag: "🇺🇸",
  },
  {
    quote:
      "I booked an express restoration before my mother's first death anniversary. Within 48 hours the headstone was polished, fresh jasmine placed, and I had a full video report. Meticulous, respectful, transparent.",
    name: "Fatima Al-Zahra",
    location: "Dubai, United Arab Emirates",
    flag: "🇦🇪",
  },
];

function Testimonials() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % TESTIMONIALS.length), 6500);
    return () => clearInterval(t);
  }, [paused]);

  const current = TESTIMONIALS[index];

  return (
    <motion.div
      initial={{ opacity: 0, y: 36 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative flex h-full flex-col rounded-3xl border border-emerald-900/10 bg-ivory p-8 shadow-lift sm:p-10"
    >
      <Quote className="h-9 w-9 text-gold-500/60" aria-hidden="true" />

      <div className="mt-5 flex-1" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.blockquote
            key={index}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
          >
            <p className="font-serif text-xl leading-relaxed text-emerald-900 italic sm:text-2xl">
              “{current.quote}”
            </p>
            <footer className="mt-6">
              <div className="mb-2 flex gap-1" aria-label="5 out of 5 stars">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-gold-500 text-gold-500" />
                ))}
              </div>
              <p className="text-sm font-semibold text-emerald-900">
                {current.flag} {current.name}
              </p>
              <p className="text-xs text-slate-soft">{current.location}</p>
            </footer>
          </motion.blockquote>
        </AnimatePresence>
      </div>

      <div className="mt-8 flex items-center justify-between border-t border-emerald-900/10 pt-5">
        <div className="flex gap-2">
          {TESTIMONIALS.map((t, i) => (
            <button
              key={t.name}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show testimonial from ${t.name}`}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === index ? "w-7 bg-gold-500" : "w-2 bg-emerald-900/20 hover:bg-emerald-900/40"
              }`}
            />
          ))}
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setIndex((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)}
            aria-label="Previous testimonial"
            className="rounded-full border border-emerald-900/15 p-2.5 text-emerald-900 transition hover:border-gold-500 hover:bg-gold-100/50"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setIndex((i) => (i + 1) % TESTIMONIALS.length)}
            aria-label="Next testimonial"
            className="rounded-full border border-emerald-900/15 p-2.5 text-emerald-900 transition hover:border-gold-500 hover:bg-gold-100/50"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}

/* ── Section wrapper ──────────────────────────────────────────────── */
export default function TrustProof() {
  return (
    <section id="trust" className="bg-ivory py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow="Global Trust & Proof"
          title="Verification you can see, from anywhere on Earth"
          lede="Drag the slider to witness a real restoration, and hear from families across three continents who found peace in absolute transparency."
        />

        <div className="mt-16 grid items-stretch gap-8 lg:grid-cols-2">
          <BeforeAfter />
          <Testimonials />
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-14 grid grid-cols-2 gap-6 rounded-3xl border border-gold-500/30 bg-gradient-to-r from-emerald-50 via-ivory to-gold-100/40 p-8 text-center sm:grid-cols-4"
        >
          {[
            ["4,000+", "Families served"],
            ["32", "Countries reached"],
            ["48 hr", "Express turnaround"],
            ["100%", "Photo-verified visits"],
          ].map(([stat, label]) => (
            <div key={label}>
              <p className="font-serif text-3xl font-semibold text-emerald-900 sm:text-4xl">
                {stat}
              </p>
              <p className="mt-1 text-xs font-medium tracking-wide text-slate-soft uppercase">
                {label}
              </p>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
