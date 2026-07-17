import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, PhoneCall } from "lucide-react";
import { Logo } from "./ui.jsx";

const LINKS = [
  { label: "Services", href: "#services" },
  { label: "Global Booking", href: "#booking" },
  { label: "Pricing", href: "#booking" },
  { label: "Verification", href: "#trust" },
  { label: "Contact", href: "#contact" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-4 z-50 px-4 sm:top-5 sm:px-6"
    >
      <nav
        aria-label="Primary"
        className={`mx-auto flex max-w-6xl items-center justify-between rounded-2xl border px-4 py-3 backdrop-blur-xl transition-all duration-500 sm:px-6 ${
          scrolled
            ? "border-gold-500/40 bg-ivory/85 shadow-lift"
            : "border-gold-500/25 bg-ivory/60 shadow-[0_8px_32px_rgb(11_60_55/0.08)]"
        }`}
      >
        <a href="#top" className="flex items-center gap-2.5">
          <Logo />
          <span className="font-serif text-xl font-semibold tracking-wide text-emerald-900">
            Abode of Peace
          </span>
        </a>

        <ul className="hidden items-center gap-7 lg:flex">
          {LINKS.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className="group relative text-sm font-medium text-emerald-900/80 transition-colors hover:text-emerald-900"
              >
                {link.label}
                <span className="absolute -bottom-1 left-0 h-px w-0 bg-gold-500 transition-all duration-300 group-hover:w-full" />
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <a
            href="#booking"
            className="hidden rounded-xl bg-emerald-900 px-5 py-2.5 text-sm font-semibold text-ivory shadow-lift transition-all duration-300 hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-gold-glow sm:inline-block"
          >
            Book Service Now
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close menu" : "Open menu"}
            className="rounded-lg p-2 text-emerald-900 transition hover:bg-emerald-900/5 lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -12, scale: 0.98 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="mx-auto mt-2 max-w-6xl rounded-2xl border border-gold-500/30 bg-ivory/95 p-4 shadow-lift-lg backdrop-blur-xl lg:hidden"
          >
            <ul className="flex flex-col gap-1">
              {LINKS.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-4 py-3 text-sm font-medium text-emerald-900 transition hover:bg-emerald-50"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li className="mt-2 border-t border-emerald-900/10 pt-3">
                <a
                  href="#booking"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-emerald-900 px-4 py-3 text-sm font-semibold text-ivory"
                >
                  <PhoneCall className="h-4 w-4" />
                  Book Service Now
                </a>
              </li>
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
}
