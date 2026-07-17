import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Sparkles,
  Repeat,
  Zap,
  Clock,
  Check,
  ChevronLeft,
  ChevronRight,
  Receipt,
  ShieldCheck,
} from "lucide-react";
import { SectionHeading } from "./ui.jsx";
import { pkr } from "../lib/img.js";

const CEMETERIES = [
  { id: "garden-city", name: "Garden City Cemetery", city: "Karachi", zoneFactor: 1.0 },
  { id: "eternal-rest", name: "Eternal Rest Memorial Park", city: "Lahore", zoneFactor: 1.1 },
  { id: "hillside", name: "Hillside Graveyard", city: "Islamabad", zoneFactor: 1.15 },
  { id: "riverside", name: "Riverside Burial Grounds", city: "Mirpur, AJK", zoneFactor: 1.25 },
];

const SERVICE_PLANS = [
  {
    id: "one-off",
    icon: Sparkles,
    name: "One-off Deep Clean",
    description:
      "A single meticulous visit: full deep clean, stone polish, weeding, and a complete photo report.",
    basePrice: 89,
    cadence: "single visit",
  },
  {
    id: "annual",
    icon: Repeat,
    name: "Annual Quarterly Care",
    description:
      "Four scheduled visits a year with seasonal florals, ongoing upkeep, and priority Eid scheduling.",
    basePrice: 299,
    cadence: "per year · 4 visits",
  },
];

const DELIVERY_OPTIONS = [
  {
    id: "standard",
    icon: Clock,
    name: "Standard Scheduling",
    detail: "Completed within 7–10 days",
    multiplier: 1,
  },
  {
    id: "express",
    icon: Zap,
    name: "Express Priority",
    detail: "Within 48 hours — ideal before a death anniversary or Eid",
    multiplier: 1.35,
  },
];

const STEPS = ["Location", "Service", "Timing"];

function formatUSD(n) {
  return n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

export default function Configurator() {
  const [step, setStep] = useState(0);
  const [cemetery, setCemetery] = useState(null);
  const [plan, setPlan] = useState(null);
  const [delivery, setDelivery] = useState("standard");
  const [submitted, setSubmitted] = useState(false);

  const price = useMemo(() => {
    if (!cemetery || !plan) return null;
    const zone = CEMETERIES.find((c) => c.id === cemetery).zoneFactor;
    const base = SERVICE_PLANS.find((p) => p.id === plan).basePrice;
    const mult = DELIVERY_OPTIONS.find((d) => d.id === delivery).multiplier;
    return Math.round(base * zone * mult);
  }, [cemetery, plan, delivery]);

  const canContinue = (step === 0 && cemetery) || (step === 1 && plan) || step === 2;

  const selectedCemetery = CEMETERIES.find((c) => c.id === cemetery);
  const selectedPlan = SERVICE_PLANS.find((p) => p.id === plan);
  const selectedDelivery = DELIVERY_OPTIONS.find((d) => d.id === delivery);

  return (
    <section id="booking" className="relative overflow-hidden bg-emerald-950 py-24 sm:py-32">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgb(212_175_55/0.12),transparent_50%),radial-gradient(ellipse_at_bottom_left,rgb(31_122_111/0.25),transparent_55%)]"
      />

      <div className="relative mx-auto max-w-6xl px-6">
        <SectionHeading
          dark
          eyebrow="Global Booking"
          title="Transparent pricing, configured in under a minute"
          lede="Choose the cemetery, pick your level of care, and see the exact price instantly — no hidden fees, no surprises, wherever in the world you are."
        />

        <div className="mx-auto mt-16 grid max-w-5xl gap-8 lg:grid-cols-[1.6fr_1fr]">
          {/* ── Step panel ─────────────────────────────────────── */}
          <div className="rounded-3xl border border-gold-500/25 bg-ivory/[0.06] p-6 shadow-lift-lg backdrop-blur-xl sm:p-8">
            {/* progress */}
            <ol className="mb-8 flex items-center gap-2" aria-label="Booking steps">
              {STEPS.map((label, i) => (
                <li key={label} className="flex flex-1 items-center gap-2">
                  <span
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-all duration-300 ${
                      i < step
                        ? "bg-gold-500 text-emerald-950"
                        : i === step
                          ? "border-2 border-gold-500 bg-transparent text-gold-400"
                          : "border border-ivory/20 text-ivory/40"
                    }`}
                    aria-current={i === step ? "step" : undefined}
                  >
                    {i < step ? <Check className="h-4 w-4" /> : i + 1}
                  </span>
                  <span
                    className={`hidden text-xs font-medium sm:block ${
                      i <= step ? "text-ivory" : "text-ivory/40"
                    }`}
                  >
                    {label}
                  </span>
                  {i < STEPS.length - 1 && (
                    <span
                      className={`h-px flex-1 transition-colors duration-500 ${
                        i < step ? "bg-gold-500" : "bg-ivory/15"
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </li>
              ))}
            </ol>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.3, ease: "easeOut" }}
              >
                {step === 0 && (
                  <fieldset>
                    <legend className="mb-4 font-serif text-2xl font-semibold text-ivory">
                      Where is your loved one resting?
                    </legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {CEMETERIES.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setCemetery(c.id)}
                          aria-pressed={cemetery === c.id}
                          className={`flex items-start gap-3 rounded-2xl border p-4 text-left transition-all duration-300 ${
                            cemetery === c.id
                              ? "border-gold-500 bg-gold-500/10 shadow-gold-glow"
                              : "border-ivory/15 bg-ivory/5 hover:border-gold-500/50 hover:bg-ivory/10"
                          }`}
                        >
                          <MapPin
                            className={`mt-0.5 h-4.5 w-4.5 shrink-0 ${
                              cemetery === c.id ? "text-gold-400" : "text-ivory/50"
                            }`}
                          />
                          <span>
                            <span className="block text-sm font-semibold text-ivory">
                              {c.name}
                            </span>
                            <span className="block text-xs text-ivory/60">{c.city}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </fieldset>
                )}

                {step === 1 && (
                  <fieldset>
                    <legend className="mb-4 font-serif text-2xl font-semibold text-ivory">
                      What level of care do you need?
                    </legend>
                    <div className="grid gap-3">
                      {SERVICE_PLANS.map((p) => (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setPlan(p.id)}
                          aria-pressed={plan === p.id}
                          className={`flex items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-300 ${
                            plan === p.id
                              ? "border-gold-500 bg-gold-500/10 shadow-gold-glow"
                              : "border-ivory/15 bg-ivory/5 hover:border-gold-500/50 hover:bg-ivory/10"
                          }`}
                        >
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-800">
                            <p.icon className="h-5 w-5 text-gold-400" />
                          </span>
                          <span className="flex-1">
                            <span className="flex flex-wrap items-baseline justify-between gap-2">
                              <span className="text-sm font-semibold text-ivory">{p.name}</span>
                              <span className="text-sm font-bold text-gold-400">
                                from {formatUSD(p.basePrice)}{" "}
                                <span className="text-[11px] font-normal text-ivory/50">
                                  {p.cadence}
                                </span>
                              </span>
                            </span>
                            <span className="mt-1 block text-xs leading-relaxed text-ivory/60">
                              {p.description}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </fieldset>
                )}

                {step === 2 && (
                  <fieldset>
                    <legend className="mb-4 font-serif text-2xl font-semibold text-ivory">
                      How soon should we visit?
                    </legend>
                    <div className="grid gap-3">
                      {DELIVERY_OPTIONS.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setDelivery(d.id)}
                          aria-pressed={delivery === d.id}
                          className={`flex items-center gap-4 rounded-2xl border p-5 text-left transition-all duration-300 ${
                            delivery === d.id
                              ? "border-gold-500 bg-gold-500/10 shadow-gold-glow"
                              : "border-ivory/15 bg-ivory/5 hover:border-gold-500/50 hover:bg-ivory/10"
                          }`}
                        >
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-800">
                            <d.icon className="h-5 w-5 text-gold-400" />
                          </span>
                          <span className="flex-1">
                            <span className="flex items-center justify-between gap-2">
                              <span className="text-sm font-semibold text-ivory">{d.name}</span>
                              {d.multiplier > 1 && (
                                <span className="rounded-full bg-gold-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-gold-300">
                                  +35%
                                </span>
                              )}
                            </span>
                            <span className="mt-0.5 block text-xs text-ivory/60">{d.detail}</span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </fieldset>
                )}
              </motion.div>
            </AnimatePresence>

            {/* nav buttons */}
            <div className="mt-8 flex items-center justify-between">
              <button
                type="button"
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                disabled={step === 0}
                className="flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium text-ivory/70 transition hover:text-ivory disabled:invisible"
              >
                <ChevronLeft className="h-4 w-4" />
                Back
              </button>
              {step < 2 ? (
                <button
                  type="button"
                  onClick={() => canContinue && setStep((s) => s + 1)}
                  disabled={!canContinue}
                  className="flex items-center gap-1.5 rounded-xl bg-gold-500 px-6 py-2.5 text-sm font-semibold text-emerald-950 transition-all duration-300 hover:bg-gold-400 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Continue
                  <ChevronRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setSubmitted(true)}
                  className="flex items-center gap-2 rounded-xl bg-gold-500 px-6 py-2.5 text-sm font-semibold text-emerald-950 transition-all duration-300 hover:bg-gold-400 hover:shadow-gold-glow"
                >
                  <Check className="h-4 w-4" />
                  Request This Booking
                </button>
              )}
            </div>

            <AnimatePresence>
              {submitted && (
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  role="status"
                  className="mt-5 flex items-center gap-2 rounded-xl border border-gold-500/40 bg-gold-500/10 px-4 py-3 text-sm text-gold-200"
                >
                  <ShieldCheck className="h-4.5 w-4.5 shrink-0 text-gold-400" />
                  Thank you. Our care coordinator will reach out within 2 hours on
                  email or WhatsApp to confirm every detail with you.
                </motion.p>
              )}
            </AnimatePresence>
          </div>

          {/* ── Live price summary ─────────────────────────────── */}
          <aside
            aria-label="Price summary"
            className="h-fit rounded-3xl border border-gold-500/40 bg-gradient-to-b from-ivory/10 to-ivory/[0.04] p-7 shadow-lift-lg backdrop-blur-xl lg:sticky lg:top-28"
          >
            <div className="mb-5 flex items-center gap-2.5">
              <Receipt className="h-5 w-5 text-gold-400" />
              <h3 className="font-serif text-xl font-semibold text-ivory">
                Your Care Summary
              </h3>
            </div>

            <dl className="space-y-3.5 text-sm">
              <div className="flex items-start justify-between gap-3">
                <dt className="text-ivory/60">Cemetery</dt>
                <dd className="text-right font-medium text-ivory">
                  {selectedCemetery ? selectedCemetery.name : "—"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-ivory/60">Service</dt>
                <dd className="text-right font-medium text-ivory">
                  {selectedPlan ? selectedPlan.name : "—"}
                </dd>
              </div>
              <div className="flex items-start justify-between gap-3">
                <dt className="text-ivory/60">Scheduling</dt>
                <dd className="text-right font-medium text-ivory">{selectedDelivery.name}</dd>
              </div>
            </dl>

            <div className="my-5 h-px bg-gradient-to-r from-transparent via-gold-500/50 to-transparent" />

            <div className="flex items-end justify-between">
              <span className="text-sm text-ivory/60">Estimated total</span>
              <AnimatePresence mode="wait">
                <motion.span
                  key={price ?? "empty"}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.25 }}
                  className="font-serif text-4xl font-semibold text-gold-400"
                >
                  {price ? formatUSD(price) : "—"}
                </motion.span>
              </AnimatePresence>
            </div>
            {price && (
              <p className="mt-1 text-right text-sm font-medium text-ivory/70">
                ≈ {pkr(price)} PKR
              </p>
            )}

            <p className="mt-4 text-[11px] leading-relaxed text-ivory/50">
              Includes full photo &amp; video verification, geotagged report, and
              WhatsApp delivery. Prices shown in USD; pay in GBP, EUR, AED, or
              CAD at checkout.
            </p>
          </aside>
        </div>
      </div>
    </section>
  );
}
