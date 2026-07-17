import { useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

/* ── Brand mark: geometric dome-and-leaf ──────────────────────────── */
export function Logo({ className = "h-9 w-9" }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="logoGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#E3C65E" />
          <stop offset="100%" stopColor="#B8942A" />
        </linearGradient>
      </defs>
      <path
        d="M20 3C12.5 10.5 8.5 16.5 8.5 24a11.5 11.5 0 0 0 23 0C31.5 16.5 27.5 10.5 20 3z"
        fill="#0B3C37"
      />
      <path
        d="M20 9.5c-4.5 5-6.5 9.3-6.5 14a6.5 6.5 0 0 0 13 0c0-4.7-2-9-6.5-14z"
        fill="url(#logoGold)"
      />
      <path
        d="M20 14v14"
        stroke="#0B3C37"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* ── Reusable 3D perspective tilt wrapper ─────────────────────────── */
export function TiltCard({ children, className = "", maxTilt = 9 }) {
  const ref = useRef(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [maxTilt, -maxTilt]), {
    stiffness: 220,
    damping: 22,
  });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-maxTilt, maxTilt]), {
    stiffness: 220,
    damping: 22,
  });

  function handleMove(e) {
    const rect = ref.current.getBoundingClientRect();
    x.set((e.clientX - rect.left) / rect.width - 0.5);
    y.set((e.clientY - rect.top) / rect.height - 0.5);
  }

  function handleLeave() {
    x.set(0);
    y.set(0);
  }

  return (
    <div style={{ perspective: 1200 }} className={className}>
      <motion.div
        ref={ref}
        onMouseMove={handleMove}
        onMouseLeave={handleLeave}
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        className="h-full"
      >
        {children}
      </motion.div>
    </div>
  );
}

/* ── Section heading with gold eyebrow + serif title ──────────────── */
export function SectionHeading({ eyebrow, title, lede, dark = false, id }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="mx-auto max-w-3xl text-center"
    >
      <p className="mb-4 flex items-center justify-center gap-3 text-xs font-semibold tracking-[0.28em] uppercase text-gold-600">
        <span className="h-px w-8 bg-gold-500/60" aria-hidden="true" />
        {eyebrow}
        <span className="h-px w-8 bg-gold-500/60" aria-hidden="true" />
      </p>
      <h2
        id={id}
        className={`font-serif text-4xl leading-tight font-semibold text-balance sm:text-5xl ${
          dark ? "text-ivory" : "text-emerald-900"
        }`}
      >
        {title}
      </h2>
      {lede && (
        <p
          className={`mx-auto mt-5 max-w-2xl text-base leading-relaxed sm:text-lg ${
            dark ? "text-ivory/70" : "text-slate-soft"
          }`}
        >
          {lede}
        </p>
      )}
    </motion.div>
  );
}

/* ── Floating parallax geometric mesh (decorative background) ─────── */
export function FloatingMesh({ className = "", variant = "gold" }) {
  const stroke = variant === "gold" ? "#D4AF37" : "#0B3C37";
  return (
    <div className={`pointer-events-none absolute ${className}`} aria-hidden="true">
      <svg viewBox="0 0 200 200" className="h-full w-full opacity-[0.14]">
        <g fill="none" stroke={stroke} strokeWidth="1">
          <polygon points="100,10 190,70 155,180 45,180 10,70" />
          <polygon points="100,42 158,82 136,152 64,152 42,82" />
          <line x1="100" y1="10" x2="100" y2="42" />
          <line x1="190" y1="70" x2="158" y2="82" />
          <line x1="155" y1="180" x2="136" y2="152" />
          <line x1="45" y1="180" x2="64" y2="152" />
          <line x1="10" y1="70" x2="42" y2="82" />
          <circle cx="100" cy="112" r="26" />
        </g>
      </svg>
    </div>
  );
}
