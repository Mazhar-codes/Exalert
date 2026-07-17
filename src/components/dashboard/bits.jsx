import { JOB_STATUS } from "../../lib/store.jsx";
import { BadgeCheck } from "lucide-react";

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

export const inputCls =
  "w-full rounded-xl border border-emerald-900/15 bg-ivory px-4 py-2.5 text-sm text-slate-ink placeholder:text-slate-soft/60 transition focus:border-gold-500 focus:ring-2 focus:ring-gold-500/25 focus:outline-none";

export const labelCls =
  "mb-1.5 block text-xs font-semibold tracking-wide text-emerald-900 uppercase";
