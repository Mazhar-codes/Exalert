import { useRef } from "react";
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  useScroll,
} from "framer-motion";
import {
  CalendarCheck,
  Package,
  MapPin,
  Flower2,
  ShieldCheck,
  Flame,
  Globe2,
} from "lucide-react";
import { FloatingMesh } from "./ui.jsx";

/* ── Interactive 3D memory capsule card ───────────────────────────── */
function MemoryCapsule() {
  const ref = useRef(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [12, -12]), {
    stiffness: 180,
    damping: 20,
  });
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-14, 14]), {
    stiffness: 180,
    damping: 20,
  });
  const glareX = useTransform(mx, [-0.5, 0.5], ["20%", "80%"]);

  function onMove(e) {
    const rect = ref.current.getBoundingClientRect();
    mx.set((e.clientX - rect.left) / rect.width - 0.5);
    my.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  return (
    <div style={{ perspective: 1400 }} className="mx-auto w-full max-w-md">
      <motion.div
        ref={ref}
        onMouseMove={onMove}
        onMouseLeave={() => {
          mx.set(0);
          my.set(0);
        }}
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="relative overflow-hidden rounded-3xl border border-gold-500/40 bg-gradient-to-br from-emerald-900 via-emerald-800 to-emerald-950 p-7 shadow-lift-lg"
      >
        {/* moving light glare */}
        <motion.div
          aria-hidden="true"
          style={{ left: glareX }}
          className="absolute top-0 h-full w-40 -translate-x-1/2 bg-gradient-to-r from-transparent via-gold-300/10 to-transparent"
        />

        <div style={{ transform: "translateZ(40px)" }}>
          <div className="mb-5 flex items-center justify-between">
            <p className="text-[11px] font-semibold tracking-[0.25em] uppercase text-gold-400">
              Digital Memory Capsule
            </p>
            <span className="flex items-center gap-1.5 rounded-full border border-gold-500/40 bg-gold-500/10 px-2.5 py-1 text-[10px] font-medium text-gold-300">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-gold-400" />
              Live Care Active
            </span>
          </div>

          <h3 className="font-serif text-3xl font-semibold text-ivory">
            In Loving Memory
          </h3>
          <p className="mt-1 font-serif text-lg text-ivory/70 italic">
            Haji Abdul Rahman · 1941 – 2019
          </p>

          <div className="mt-6 space-y-3">
            <div className="flex items-center gap-3 rounded-xl border border-ivory/10 bg-ivory/5 px-4 py-3 backdrop-blur-sm">
              <MapPin className="h-4 w-4 shrink-0 text-gold-400" />
              <div>
                <p className="text-xs text-ivory/60">Resting Place</p>
                <p className="text-sm font-medium text-ivory">
                  Garden City Cemetery, Block C-14 · Geotag verified
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-ivory/10 bg-ivory/5 px-4 py-3 backdrop-blur-sm">
              <Flower2 className="h-4 w-4 shrink-0 text-gold-400" />
              <div>
                <p className="text-xs text-ivory/60">Last Tribute</p>
                <p className="text-sm font-medium text-ivory">
                  Fresh jasmine &amp; roses — Friday, 10:42 AM
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-xl border border-ivory/10 bg-ivory/5 px-4 py-3 backdrop-blur-sm">
              <ShieldCheck className="h-4 w-4 shrink-0 text-gold-400" />
              <div>
                <p className="text-xs text-ivory/60">Verification Report</p>
                <p className="text-sm font-medium text-ivory">
                  12 photos delivered to family in London
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-ivory/10 pt-4">
            <span className="flex items-center gap-2 text-xs text-ivory/60">
              <Globe2 className="h-3.5 w-3.5 text-gold-400" />
              Viewed by 6 family members abroad
            </span>
            <button
              type="button"
              className="flex items-center gap-1.5 rounded-full bg-gold-500 px-3.5 py-1.5 text-xs font-semibold text-emerald-950 transition hover:bg-gold-400"
            >
              <Flame className="h-3.5 w-3.5" />
              Light a Candle
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Hero ─────────────────────────────────────────────────────────── */
export default function Hero() {
  const sectionRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const meshY = useTransform(scrollYProgress, [0, 1], [0, -120]);
  const meshY2 = useTransform(scrollYProgress, [0, 1], [0, -60]);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative overflow-hidden bg-ivory pt-36 pb-24 sm:pt-44 sm:pb-32"
    >
      {/* ambient background */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(212_175_55/0.10),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgb(11_60_55/0.08),transparent_50%)]"
      />
      <motion.div style={{ y: meshY }} className="absolute inset-0">
        <FloatingMesh className="top-24 -left-10 h-56 w-56 animate-float-slow" variant="emerald" />
        <FloatingMesh className="top-1/2 right-[-4rem] h-72 w-72 animate-float-slower" variant="gold" />
      </motion.div>
      <motion.div style={{ y: meshY2 }} className="absolute inset-0">
        <FloatingMesh className="bottom-8 left-1/3 h-40 w-40 animate-float-slower" variant="gold" />
      </motion.div>

      <div className="relative mx-auto grid max-w-6xl items-center gap-16 px-6 lg:grid-cols-2">
        <div>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-gold-500/40 bg-gold-100/60 px-4 py-1.5 text-xs font-semibold tracking-wide text-emerald-900"
          >
            <ShieldCheck className="h-3.5 w-3.5 text-gold-600" />
            Trusted by 4,000+ overseas families across 32 countries
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 28 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="font-serif text-5xl leading-[1.08] font-semibold text-balance text-emerald-900 sm:text-6xl lg:text-[4.2rem]"
          >
            Bridging the Distance to{" "}
            <span className="relative inline-block text-gold-600">
              Eternal Resting Places
              <svg
                viewBox="0 0 220 10"
                aria-hidden="true"
                className="absolute -bottom-1 left-0 w-full"
              >
                <path
                  d="M2 7c40-5 140-5 216-2"
                  fill="none"
                  stroke="#D4AF37"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  opacity="0.55"
                />
              </svg>
            </span>
            .
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.35 }}
            className="mt-6 max-w-xl text-lg leading-relaxed text-slate-soft"
          >
            Premium grave maintenance, floral tributes, and burial event
            management. Trusted by families worldwide to honor loved ones back
            home with dignity and absolute transparency.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.5 }}
            className="mt-9 flex flex-wrap items-center gap-4"
          >
            <a
              href="#booking"
              className="group flex items-center gap-2.5 rounded-2xl bg-emerald-900 px-7 py-4 text-sm font-semibold text-ivory shadow-lift transition-all duration-300 hover:-translate-y-1 hover:bg-emerald-800 hover:shadow-gold-glow"
            >
              <CalendarCheck className="h-4.5 w-4.5 text-gold-400 transition-transform group-hover:scale-110" />
              Schedule Maintenance
            </a>
            <a
              href="#services"
              className="group flex items-center gap-2.5 rounded-2xl border border-emerald-900/20 bg-ivory/70 px-7 py-4 text-sm font-semibold text-emerald-900 backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-gold-500/60 hover:shadow-lift"
            >
              <Package className="h-4.5 w-4.5 text-gold-600 transition-transform group-hover:scale-110" />
              Explore Burial Packages
            </a>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.7 }}
            className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-xs font-medium text-slate-soft"
          >
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
              Same-week photo proof
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
              Geotagged &amp; timestamped
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-1.5 w-1.5 rounded-full bg-gold-500" />
              24/7 multilingual support
            </span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 0.4, ease: [0.22, 1, 0.36, 1] }}
        >
          <MemoryCapsule />
        </motion.div>
      </div>
    </section>
  );
}
