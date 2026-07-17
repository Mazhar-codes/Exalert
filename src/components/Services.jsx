import { motion } from "framer-motion";
import {
  Sparkles,
  Flower2,
  Video,
  BadgeCheck,
  ArrowUpRight,
} from "lucide-react";
import { SectionHeading, TiltCard, FloatingMesh } from "./ui.jsx";

const SERVICES = [
  {
    icon: Sparkles,
    title: "Grave Attending & Restorations",
    description:
      "Deep cleaning, stone polishing, laser engraving restoration, and structural fixes — carried out by trained caretakers with reverence for every resting place.",
    highlights: ["Deep cleaning", "Stone polishing", "Engraving restoration", "Structural fixes"],
  },
  {
    icon: Flower2,
    title: "Floral & Friday Tributes",
    description:
      "Periodic fresh floral placements, specialized botanical landscaping, and recurring Friday and Eid offerings — so no sacred day ever passes unmarked.",
    highlights: ["Fresh weekly florals", "Botanical landscaping", "Friday offerings", "Eid tributes"],
  },
  {
    icon: Video,
    title: "Virtual Memorial & Live Streaming",
    description:
      "High-definition livestreaming of burial ceremonies, soyem and kul events, plus virtual candle lighting — bringing overseas family into every moment.",
    highlights: ["HD burial livestream", "Soyem & kul events", "Virtual candles", "Private family links"],
  },
  {
    icon: BadgeCheck,
    title: "Absolute Verification Proof",
    description:
      "Before-and-after high-resolution photos and video, geotagged cemetery coordinates, and timestamped digital reports delivered instantly over email and WhatsApp.",
    highlights: ["Before & after media", "Geotagged coordinates", "Timestamped reports", "Email & WhatsApp delivery"],
  },
];

export default function Services() {
  return (
    <section id="services" className="relative overflow-hidden bg-ivory-dim py-24 sm:py-32">
      <FloatingMesh className="top-16 right-[-3rem] h-52 w-52 animate-float-slow" variant="emerald" />
      <FloatingMesh className="bottom-10 -left-12 h-44 w-44 animate-float-slower" variant="gold" />

      <div className="relative mx-auto max-w-6xl px-6">
        <SectionHeading
          eyebrow="Distance to Devotion"
          title="Every act of care, delivered as if you were there yourself"
          lede="Four pillars of service designed for families living oceans away — each one carried out with dignity, documented with precision, and delivered to your phone."
        />

        <div className="mt-16 grid gap-7 sm:grid-cols-2">
          {SERVICES.map((service, i) => (
            <motion.div
              key={service.title}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.65, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <TiltCard maxTilt={7} className="h-full">
                <article className="group relative flex h-full flex-col overflow-hidden rounded-3xl border border-emerald-900/10 bg-ivory p-8 shadow-lift transition-all duration-500 hover:-translate-y-2 hover:border-gold-500/50 hover:shadow-lift-lg">
                  <div
                    aria-hidden="true"
                    className="absolute -top-20 -right-20 h-48 w-48 rounded-full bg-gold-500/0 blur-3xl transition-all duration-700 group-hover:bg-gold-500/15"
                  />

                  <div
                    className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-900 to-emerald-700 shadow-lift transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3"
                    style={{ transform: "translateZ(30px)" }}
                  >
                    <service.icon className="h-6.5 w-6.5 text-gold-400" aria-hidden="true" />
                  </div>

                  <h3 className="font-serif text-2xl font-semibold text-emerald-900">
                    {service.title}
                  </h3>
                  <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-soft">
                    {service.description}
                  </p>

                  <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2">
                    {service.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-xs font-medium text-emerald-800"
                      >
                        <span className="h-1 w-1 shrink-0 rounded-full bg-gold-500" aria-hidden="true" />
                        {item}
                      </li>
                    ))}
                  </ul>

                  <a
                    href="#booking"
                    className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-900 transition-colors group-hover:text-gold-600"
                  >
                    Arrange this service
                    <ArrowUpRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </a>
                </article>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
