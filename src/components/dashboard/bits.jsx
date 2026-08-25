import { useState } from "react";
import {
  JOB_STATUS,
  useStore,
  MOSQUES,
  CONSTRUCTION_OPTIONS,
  KAFAN_OPTIONS,
  QABAR_CHADAR_OPTIONS,
  MEMORIAL_PRODUCTS,
  addOnsTotalOf,
} from "../../lib/store.jsx";
import { BadgeCheck, Star, Wallet, PlusCircle, ShieldBan, MapPin, Church, Users, Layers } from "lucide-react";
import { usdPkr } from "../../lib/img.js";

const AVATAR_COLORS = [
  "bg-emerald-700",
  "bg-emerald-800",
  "bg-gold-600",
  "bg-emerald-600",
  "bg-slate-ink",
];

export function Avatar({ name, className = "h-10 w-10 text-sm" }) {
  const initials = name
    .split(" ")
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
  const color =
    AVATAR_COLORS[
      name.split("").reduce((a, c) => a + c.charCodeAt(0), 0) %
        AVATAR_COLORS.length
    ];
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-semibold text-ivory ${color} ${className}`}
    >
      {initials}
    </span>
  );
}

export function StatusBadge({ status }) {
  const meta = JOB_STATUS[status] || { label: status, tone: "slate" };
  const tones = {
    gold: "bg-gold-100 text-gold-600 ring-gold-500/40",
    emerald: "bg-emerald-50 text-emerald-700 ring-emerald-700/30",
    slate: "bg-slate-ink/5 text-slate-soft ring-slate-ink/15",
    red: "bg-red-50 text-red-600 ring-red-300",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${tones[meta.tone]}`}
    >
      {meta.label}
    </span>
  );
}

export function RequestBadge({ status }) {
  const map = {
    pending: "bg-gold-100 text-gold-600 ring-gold-500/40",
    approved: "bg-emerald-50 text-emerald-700 ring-emerald-700/30",
    declined: "bg-slate-ink/5 text-slate-soft ring-slate-ink/15",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ring-1 ${map[status]}`}
    >
      {status}
    </span>
  );
}

export function VerifiedMark({ verified }) {
  if (!verified) return null;
  return (
    <BadgeCheck
      className="h-4 w-4 shrink-0 text-gold-600"
      aria-label="Verified"
    />
  );
}

export function StatCard({ icon: Icon, label, value, accent = false }) {
  return (
    <div
      className={`rounded-2xl border p-5 shadow-lift ${
        accent
          ? "border-gold-500/40 bg-gradient-to-br from-emerald-900 to-emerald-950 text-ivory"
          : "border-emerald-900/10 bg-ivory"
      }`}
    >
      <div className="flex items-center justify-between">
        <p
          className={`text-xs font-semibold tracking-wide uppercase ${
            accent ? "text-ivory/60" : "text-slate-soft"
          }`}
        >
          {label}
        </p>
        <Icon className={`h-4.5 w-4.5 ${accent ? "text-gold-400" : "text-gold-600"}`} />
      </div>
      <p
        className={`mt-2 font-serif text-3xl font-semibold ${
          accent ? "text-gold-400" : "text-emerald-900"
        }`}
      >
        {value}
      </p>
    </div>
  );
}

export function EmptyState({ icon: Icon, title, text }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-emerald-900/20 bg-ivory px-6 py-14 text-center">
      <span className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50">
        <Icon className="h-5.5 w-5.5 text-emerald-700" />
      </span>
      <p className="font-serif text-lg font-semibold text-emerald-900">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-slate-soft">{text}</p>
    </div>
  );
}

/* Star rating — display-only by default, interactive when onRate given */
export function Stars({ value = 0, onRate, size = "h-4 w-4", label = "rating" }) {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
    <span
      className="inline-flex items-center gap-0.5"
      role={onRate ? "radiogroup" : "img"}
      aria-label={onRate ? `Choose ${label}` : `${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) =>
        onRate ? (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} star${n > 1 ? "s" : ""}`}
            onClick={() => onRate(n)}
            onMouseEnter={() => setHover(n)}
            onMouseLeave={() => setHover(0)}
            className="transition-transform hover:scale-110"
          >
            <Star
              className={`${size} ${n <= shown ? "fill-gold-500 text-gold-500" : "text-slate-ink/25"}`}
            />
          </button>
        ) : (
          <Star
            key={n}
            className={`${size} ${n <= Math.round(value) ? "fill-gold-500 text-gold-500" : "text-slate-ink/25"}`}
          />
        )
      )}
    </span>
  );
}

/* Account wallet: balance held on-platform, with demo top-up */
export function WalletCard({ subtitle }) {
  const { currentUser, addFunds } = useStore();
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-gold-500/40 bg-gradient-to-br from-emerald-900 to-emerald-950 p-5 shadow-lift">
      <div className="flex items-center gap-3.5">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gold-500/15 ring-1 ring-gold-500/40">
          <Wallet className="h-5 w-5 text-gold-400" />
        </span>
        <div>
          <p className="text-xs font-semibold tracking-wide text-ivory/60 uppercase">
            EX-ALERTBOOK balance
          </p>
          <p className="font-serif text-2xl font-semibold text-gold-400">
            {usdPkr(currentUser.balance)}
          </p>
          {subtitle && <p className="text-[11px] text-ivory/50">{subtitle}</p>}
        </div>
      </div>
      <button
        type="button"
        onClick={() => addFunds(currentUser.id, 100)}
        className="flex items-center gap-1.5 rounded-xl bg-gold-500 px-4 py-2.5 text-xs font-bold text-emerald-950 transition hover:bg-gold-400"
      >
        <PlusCircle className="h-4 w-4" />
        Add $100 (demo)
      </button>
    </div>
  );
}

/* Compact summary of the grave/kin/janazah/add-on details attached to a job */
export function JobExtras({ job }) {
  const rows = [];

  if (job.grave?.sector || job.grave?.graveNumber) {
    rows.push({
      icon: MapPin,
      text: [job.grave.sector, job.grave.graveNumber && `Grave #${job.grave.graveNumber}`]
        .filter(Boolean)
        .join(" · "),
    });
  }

  if (job.kin?.name) {
    rows.push({
      icon: Users,
      text: `Next of kin: ${job.kin.name} (${job.kin.relation || "relation not set"})`,
    });
  }

  if (job.janazah?.mosqueId) {
    const mosque = MOSQUES.find((m) => m.id === job.janazah.mosqueId);
    rows.push({
      icon: Church,
      text: `Janazah at ${mosque?.name || "selected mosque"}${
        job.janazah.date ? ` · ${job.janazah.date}` : ""
      }${job.janazah.time ? ` ${job.janazah.time}` : ""}`,
    });
  }

  const addOnNames = [
    ...(job.construction || []).map((id) => CONSTRUCTION_OPTIONS.find((o) => o.id === id)?.name),
    job.kafan && job.kafan !== "none" && KAFAN_OPTIONS.find((o) => o.id === job.kafan)?.name,
    job.qabarChadar &&
      job.qabarChadar !== "none" &&
      QABAR_CHADAR_OPTIONS.find((o) => o.id === job.qabarChadar)?.name,
    ...(job.products || []).map((p) => {
      const item = MEMORIAL_PRODUCTS.find((m) => m.id === p.id);
      return item && `${p.qty}× ${item.name}`;
    }),
  ].filter(Boolean);

  if (addOnNames.length > 0) {
    rows.push({
      icon: Layers,
      text: `Add-ons: ${addOnNames.join(", ")} — ${usdPkr(job.addOnsTotal || addOnsTotalOf(job))}`,
    });
  }

  if (rows.length === 0) return null;

  return (
    <div className="mt-3 space-y-1.5 rounded-xl bg-ivory-dim px-4 py-3">
      {rows.map((r, i) => (
        <p key={i} className="flex items-start gap-2 text-xs leading-relaxed text-slate-soft">
          <r.icon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold-600" />
          {r.text}
        </p>
      ))}
    </div>
  );
}

export function BlacklistBadge() {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[11px] font-semibold text-red-600 ring-1 ring-red-300">
      <ShieldBan className="h-3 w-3" />
      Blacklisted
    </span>
  );
}

export const inputCls =
  "w-full rounded-xl border border-emerald-900/15 bg-ivory px-4 py-2.5 text-sm text-slate-ink placeholder:text-slate-soft/60 transition focus:border-gold-500 focus:ring-2 focus:ring-gold-500/25 focus:outline-none";

export const labelCls =
  "mb-1.5 block text-xs font-semibold tracking-wide text-emerald-900 uppercase";
