import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Briefcase,
  PlusCircle,
  MessageCircle,
  CheckCircle2,
  MapPin,
  CalendarDays,
  CalendarClock,
  Wallet,
  Camera,
  Inbox,
  Check,
  X,
  Hash,
  Flag,
  Timer,
  AlertTriangle,
  Users,
  Church,
  Layers,
  Shirt,
  Flower2,
  Ambulance,
  Siren,
  PhoneCall,
  Navigation2,
  Minus,
  Plus,
} from "lucide-react";
import {
  useStore,
  SERVICES,
  CEMETERIES,
  MOSQUES,
  CONSTRUCTION_OPTIONS,
  KAFAN_OPTIONS,
  QABAR_CHADAR_OPTIONS,
  MEMORIAL_PRODUCTS,
  RELATIONS,
  EMERGENCY_NUMBERS,
  addOnsTotalOf,
} from "../lib/store.jsx";
import { LOCATIONS, estimateTrip } from "../lib/geo.js";
import Shell from "../components/dashboard/Shell.jsx";
import ChatPanel from "../components/ChatPanel.jsx";
import {
  Avatar,
  StatusBadge,
  StatCard,
  EmptyState,
  VerifiedMark,
  Stars,
  WalletCard,
  JobExtras,
  inputCls,
  labelCls,
} from "../components/dashboard/bits.jsx";
import { usdPkr, formatDate } from "../lib/img.js";

function daysBetween(a, b) {
  return Math.max(0, Math.round((b - a) / 86400000));
}

function Timeline({ job }) {
  return (
    <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-[11px] text-slate-soft">
      <span>Posted: {formatDate(job.createdAt)}</span>
      {job.acceptedAt && <span>Accepted: {formatDate(job.acceptedAt)}</span>}
      {job.completedAt && (
        <span className="font-medium text-emerald-800">
          Completed: {formatDate(job.completedAt)} (
          {daysBetween(job.acceptedAt ?? job.createdAt, job.completedAt)} day
          {daysBetween(job.acceptedAt ?? job.createdAt, job.completedAt) === 1 ? "" : "s"})
        </span>
      )}
      {job.deadline && job.status !== "completed" && (
        <span className={job.status === "expired" ? "font-medium text-red-500" : ""}>
          Deadline: {job.deadline}
        </span>
      )}
    </div>
  );
}

function ComplaintForm({ job, onDone }) {
  const { currentUser, fileComplaint } = useStore();
  const [text, setText] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (!text.trim()) return;
        fileComplaint(job.id, currentUser.id, text.trim());
        onDone();
      }}
      className="mt-3 space-y-2.5 rounded-xl border border-red-200 bg-red-50/60 p-4"
    >
      <p className="text-xs font-semibold text-red-600">
        Complaint for Job ID {job.id} — sent directly to EX-ALERTBOOK support with the
        archived chat log.
      </p>
      <textarea
        rows={2}
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Describe the issue…"
        aria-label="Complaint details"
        className={inputCls}
        autoFocus
      />
      <div className="flex gap-2">
        <button
          type="submit"
          className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-red-500"
        >
          Submit Complaint
        </button>
        <button
          type="button"
          onClick={onDone}
          className="rounded-lg border border-emerald-900/15 px-4 py-2 text-xs font-medium text-slate-soft"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}

function JobCard({ job, onChat }) {
  const { accounts, approveRequest, declineRequest, completeJob, rateWorker } =
    useStore();
  const worker = job.workerId && accounts.find((a) => a.id === job.workerId);
  const pending = job.requests.filter((r) => r.status === "pending");
  const [complaining, setComplaining] = useState(false);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-emerald-900/10 bg-ivory p-6 shadow-lift"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-serif text-xl font-semibold text-emerald-900">{job.service}</h3>
          <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-soft">
            <span className="flex items-center gap-1">
              <Hash className="h-3.5 w-3.5 text-gold-600" />
              {job.id}
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-gold-600" />
              {job.cemetery}, {job.city}
            </span>
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5 text-gold-600" />
              {job.date}
            </span>
            <span className="flex items-center gap-1">
              <Wallet className="h-3.5 w-3.5 text-gold-600" />
              {usdPkr(job.budget)}
            </span>
          </div>
          <Timeline job={job} />
        </div>
        <StatusBadge status={job.status} />
      </div>

      {job.notes && <p className="mt-3 text-sm leading-relaxed text-slate-soft">{job.notes}</p>}
      <JobExtras job={job} />

      {job.status === "expired" && (
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-600">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          No volunteer accepted this job before the deadline. Your{" "}
          {usdPkr(job.budget + (job.addOnsTotal || 0))} has been refunded to your
          balance — you can repost with a later deadline or higher budget.
        </p>
      )}

      {/* Assigned worker */}
      {worker && (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-emerald-50 px-4 py-3">
          <Avatar name={worker.name} className="h-9 w-9 text-xs" />
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-900">
              {worker.name} <VerifiedMark verified={worker.verified} />
            </p>
            <p className="text-xs text-slate-soft">
              {worker.serviceType ? `${worker.serviceType} · ` : "Volunteer · "}
              {worker.city}, {worker.country}
            </p>
          </div>
          {job.status === "completed" ? (
            job.rating ? (
              <span className="flex items-center gap-2 text-xs text-slate-soft">
                Your rating: <Stars value={job.rating} />
              </span>
            ) : (
              <span className="flex items-center gap-2 rounded-lg border border-gold-500/40 bg-gold-100/50 px-3 py-2 text-xs font-semibold text-gold-600">
                Rate this volunteer:
                <Stars value={0} onRate={(n) => rateWorker(job.id, n)} label="volunteer rating" />
              </span>
            )
          ) : (
            <button
              type="button"
              onClick={() => onChat(job)}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-900 px-3.5 py-2 text-xs font-semibold text-ivory transition hover:bg-emerald-800"
            >
              <MessageCircle className="h-3.5 w-3.5 text-gold-400" />
              Chat
            </button>
          )}
        </div>
      )}

      {/* Pending requests */}
      {job.status === "open" && pending.length > 0 && (
        <div className="mt-4 space-y-2.5">
          <p className="text-xs font-semibold tracking-wide text-emerald-900 uppercase">
            Volunteer requests ({pending.length})
          </p>
          {pending.map((req) => {
            const w = accounts.find((a) => a.id === req.workerId);
            if (!w) return null;
            return (
              <div key={req.workerId} className="rounded-xl border border-gold-500/30 bg-gold-100/30 p-4">
                <div className="flex items-center gap-3">
                  <Avatar name={w.name} className="h-9 w-9 text-xs" />
                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-emerald-900">
                      {w.name} <VerifiedMark verified={w.verified} />
                    </p>
                    <p className="text-xs text-slate-soft">
                      {[w.serviceType, ...(w.skills || [])].filter(Boolean).join(" · ") ||
                        `${w.city}, ${w.country}`}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => approveRequest(job.id, w.id)}
                      className="flex items-center gap-1 rounded-lg bg-emerald-900 px-3 py-2 text-xs font-semibold text-ivory transition hover:bg-emerald-800"
                    >
                      <Check className="h-3.5 w-3.5 text-gold-400" />
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => declineRequest(job.id, w.id)}
                      aria-label={`Decline ${w.name}`}
                      className="flex items-center gap-1 rounded-lg border border-emerald-900/15 px-3 py-2 text-xs font-medium text-slate-soft transition hover:border-red-300 hover:text-red-500"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {req.message && (
                  <p className="mt-2.5 rounded-lg bg-ivory px-3 py-2 text-xs leading-relaxed text-slate-soft italic">
                    “{req.message}”
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}

      {job.status === "open" && pending.length === 0 && (
        <p className="mt-4 flex items-center gap-2 rounded-xl bg-emerald-900/[0.04] px-4 py-3 text-xs text-slate-soft">
          <Inbox className="h-4 w-4 text-gold-600" />
          Waiting for volunteers to request this job before the {job.deadline}{" "}
          deadline. Unaccepted jobs are refunded automatically.
        </p>
      )}

      {/* Photo proof */}
      {job.photos.length > 0 && (
        <div className="mt-4">
          <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-emerald-900 uppercase">
            <Camera className="h-3.5 w-3.5 text-gold-600" />
            Photo proof ({job.photos.length})
          </p>
          <div className="grid grid-cols-3 gap-2">
            {job.photos.map((p) => (
              <figure key={p.id} className="overflow-hidden rounded-xl border border-emerald-900/10">
                <img src={p.dataUrl} alt={p.caption || "Job photo"} className="aspect-[4/3] w-full object-cover" />
                {p.caption && (
                  <figcaption className="truncate bg-ivory px-2 py-1.5 text-[10px] text-slate-soft">
                    {p.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="mt-4 flex flex-wrap gap-2">
        {job.status === "assigned" && (
          <button
            type="button"
            onClick={() => completeJob(job.id)}
            className="flex items-center gap-1.5 rounded-lg border border-emerald-900/15 px-4 py-2 text-xs font-semibold text-emerald-900 transition hover:border-gold-500 hover:bg-gold-100/40"
          >
            <CheckCircle2 className="h-4 w-4 text-gold-600" />
            Mark as Completed
          </button>
        )}
        {(job.status === "assigned" || job.status === "completed") && !complaining && (
          <button
            type="button"
            onClick={() => setComplaining(true)}
            className="flex items-center gap-1.5 rounded-lg border border-emerald-900/15 px-4 py-2 text-xs font-medium text-slate-soft transition hover:border-red-300 hover:text-red-500"
          >
            <Flag className="h-3.5 w-3.5" />
            Report an Issue
          </button>
        )}
      </div>
      {complaining && <ComplaintForm job={job} onDone={() => setComplaining(false)} />}
    </motion.article>
  );
}

const EMPTY_JOB_FORM = {
  service: SERVICES[0],
  cemeteryId: "",
  cemeteryOther: "",
  cityOther: "",
  sector: "",
  graveNumber: "",
  date: "",
  deadline: "",
  budget: "",
  notes: "",
  deceasedName: "",
  deceasedDob: "",
  deceasedDod: "",
  includeCause: false,
  causeOfDeath: "",
  causeConsent: false,
  kinName: "",
  kinRelation: RELATIONS[0],
  kinPhone: "",
  kinEmail: "",
  mosqueId: "",
  janazahDate: "",
  janazahTime: "",
  construction: [],
  kafan: "none",
  qabarChadar: "none",
  products: {},
  consent: false,
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function ToggleChip({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`rounded-lg border px-3.5 py-2 text-left text-xs font-medium transition ${
        active
          ? "border-gold-500 bg-gold-100/50 text-emerald-900 ring-1 ring-gold-500/40"
          : "border-emerald-900/15 text-slate-soft hover:border-gold-500/50"
      }`}
    >
      {children}
    </button>
  );
}

function QtyStepper({ label, price, qty, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-lg border border-emerald-900/15 px-3.5 py-2.5">
      <div className="min-w-0">
        <p className="truncate text-xs font-semibold text-emerald-900">{label}</p>
        <p className="text-[11px] text-slate-soft">{usdPkr(price)} each</p>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          onClick={() => onChange(Math.max(0, qty - 1))}
          disabled={qty === 0}
          aria-label={`Remove one ${label}`}
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-900/15 text-emerald-900 transition hover:border-gold-500 disabled:opacity-30"
        >
          <Minus className="h-3 w-3" />
        </button>
        <span className="w-4 text-center text-sm font-semibold text-emerald-900">{qty}</span>
        <button
          type="button"
          onClick={() => onChange(qty + 1)}
          aria-label={`Add one ${label}`}
          className="flex h-7 w-7 items-center justify-center rounded-lg border border-emerald-900/15 text-emerald-900 transition hover:border-gold-500"
        >
          <Plus className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

function PostJobForm({ onPosted }) {
  const { currentUser, postJob } = useStore();
  const [form, setForm] = useState(EMPTY_JOB_FORM);
  const [error, setError] = useState("");

  function set(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }
  function setChecked(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.checked }));
  }

  const selectedCemetery = CEMETERIES.find((c) => c.id === form.cemeteryId && c.id !== "other");
  const isOtherCemetery = form.cemeteryId === "other";
  const isJanazah = form.service === "Janaza Coordination";
  const janazahMosques = MOSQUES.filter(
    (m) => m.id === "other" || !selectedCemetery || m.city === selectedCemetery.city
  );

  const addOnsTotal = useMemo(
    () =>
      addOnsTotalOf({
        construction: form.construction,
        kafan: form.kafan,
        qabarChadar: form.qabarChadar,
        products: Object.entries(form.products)
          .filter(([, qty]) => qty > 0)
          .map(([id, qty]) => ({ id, qty })),
      }),
    [form.construction, form.kafan, form.qabarChadar, form.products]
  );

  function toggleConstruction(id) {
    setForm((f) => ({
      ...f,
      construction: f.construction.includes(id)
        ? f.construction.filter((c) => c !== id)
        : [...f.construction, id],
    }));
  }

  function setQty(id, qty) {
    setForm((f) => ({ ...f, products: { ...f.products, [id]: qty } }));
  }

  function submit(e) {
    e.preventDefault();

    if (!form.cemeteryId) {
      setError("Please select a cemetery for the grave.");
      return;
    }
    if (isOtherCemetery && (!form.cemeteryOther.trim() || !form.cityOther.trim())) {
      setError("Please provide the cemetery name and city.");
      return;
    }
    if (selectedCemetery && selectedCemetery.sectors.length > 0 && !form.sector) {
      setError("Please select the sector / block.");
      return;
    }
    if (!form.graveNumber.trim()) {
      setError("Please provide the grave number.");
      return;
    }
    if (!form.date || !form.deadline) {
      setError("Please provide the service date and completion deadline.");
      return;
    }
    if (form.deadline < form.date) {
      setError("The deadline cannot be earlier than the service date.");
      return;
    }
    if (!form.deceasedName.trim() || !form.deceasedDob || !form.deceasedDod) {
      setError("Please provide the deceased's name, date of birth, and date of passing.");
      return;
    }
    if (form.deceasedDod < form.deceasedDob) {
      setError("Date of passing cannot be earlier than date of birth.");
      return;
    }
    if (form.includeCause && form.causeOfDeath.trim() && !form.causeConsent) {
      setError("Please confirm consent before sharing the cause of death.");
      return;
    }
    if (!form.kinName.trim() || !form.kinPhone.trim()) {
      setError("Please provide the next-of-kin's name and phone number.");
      return;
    }
    if (form.kinEmail.trim() && !EMAIL_RE.test(form.kinEmail.trim())) {
      setError("Please provide a valid next-of-kin email, or leave it blank.");
      return;
    }
    if (isJanazah && (!form.mosqueId || !form.janazahDate || !form.janazahTime)) {
      setError("Please select the mosque, date, and time for the janazah prayer.");
      return;
    }
    if (!form.consent) {
      setError("Please confirm the consent checkbox to continue.");
      return;
    }

    const cemetery = isOtherCemetery ? form.cemeteryOther.trim() : selectedCemetery?.name || "";
    const city = isOtherCemetery ? form.cityOther.trim() : selectedCemetery?.city || "";
    const products = Object.entries(form.products)
      .filter(([, qty]) => qty > 0)
      .map(([id, qty]) => ({ id, qty }));

    const result = postJob(currentUser.id, {
      service: form.service,
      cemetery,
      city,
      date: form.date,
      deadline: form.deadline,
      budget: form.budget,
      notes: form.notes,
      grave: { cemeteryId: form.cemeteryId, sector: form.sector, graveNumber: form.graveNumber.trim() },
      deceased: {
        name: form.deceasedName.trim(),
        dob: form.deceasedDob,
        dod: form.deceasedDod,
        causeOfDeath: form.includeCause ? form.causeOfDeath.trim() : "",
        causeConsent: form.includeCause ? form.causeConsent : false,
      },
      kin: {
        name: form.kinName.trim(),
        relation: form.kinRelation,
        phone: form.kinPhone.trim(),
        email: form.kinEmail.trim(),
      },
      janazah: isJanazah ? { mosqueId: form.mosqueId, date: form.janazahDate, time: form.janazahTime } : null,
      construction: form.construction,
      kafan: form.kafan,
      qabarChadar: form.qabarChadar,
      products,
      consent: form.consent,
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError("");
    setForm(EMPTY_JOB_FORM);
    onPosted();
  }

  const budgetTotal = (Number(form.budget) || 0) + addOnsTotal;

  return (
    <div className="max-w-2xl space-y-5">
      <WalletCard subtitle="Your budget is held safely by EX-ALERTBOOK until the job is completed" />
      <form onSubmit={submit} className="space-y-7 rounded-2xl border border-emerald-900/10 bg-ivory p-7 shadow-lift">
        {/* ── Service ─────────────────────────────────────────── */}
        <div>
          <label htmlFor="service" className={labelCls}>
            Service needed
          </label>
          <select
            id="service"
            value={form.service}
            onChange={(e) => setForm((f) => ({ ...f, service: e.target.value }))}
            className={inputCls}
          >
            {SERVICES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>

        {/* ── Grave / Qabr selection ──────────────────────────── */}
        <fieldset className="space-y-4">
          <legend className="mb-1 flex items-center gap-1.5 font-serif text-lg font-semibold text-emerald-900">
            <MapPin className="h-4.5 w-4.5 text-gold-600" />
            Grave location
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="cemeteryId" className={labelCls}>
                Cemetery
              </label>
              <select
                id="cemeteryId"
                value={form.cemeteryId}
                onChange={(e) =>
                  setForm((f) => ({ ...f, cemeteryId: e.target.value, sector: "" }))
                }
                className={inputCls}
              >
                <option value="">Select a cemetery…</option>
                {CEMETERIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                    {c.city && ` — ${c.city}`}
                  </option>
                ))}
              </select>
            </div>
            {isOtherCemetery ? (
              <div>
                <label htmlFor="cemeteryOther" className={labelCls}>
                  Cemetery name
                </label>
                <input
                  id="cemeteryOther"
                  value={form.cemeteryOther}
                  onChange={set("cemeteryOther")}
                  placeholder="Cemetery / venue name"
                  className={inputCls}
                />
              </div>
            ) : (
              selectedCemetery &&
              selectedCemetery.sectors.length > 0 && (
                <div>
                  <label htmlFor="sector" className={labelCls}>
                    Sector / Block
                  </label>
                  <select id="sector" value={form.sector} onChange={set("sector")} className={inputCls}>
                    <option value="">Select…</option>
                    {selectedCemetery.sectors.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                </div>
              )
            )}
            {isOtherCemetery && (
              <div>
                <label htmlFor="cityOther" className={labelCls}>
                  City
                </label>
                <input id="cityOther" value={form.cityOther} onChange={set("cityOther")} placeholder="e.g. Karachi" className={inputCls} />
              </div>
            )}
            {isOtherCemetery && (
              <div>
                <label htmlFor="sectorOther" className={labelCls}>
                  Sector / Block (optional)
                </label>
                <input id="sectorOther" value={form.sector} onChange={set("sector")} placeholder="e.g. Block C" className={inputCls} />
              </div>
            )}
            <div>
              <label htmlFor="graveNumber" className={labelCls}>
                Grave number
              </label>
              <input id="graveNumber" value={form.graveNumber} onChange={set("graveNumber")} placeholder="e.g. 214" className={inputCls} />
            </div>
          </div>
        </fieldset>

        {/* ── Timing & budget ─────────────────────────────────── */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="date" className={labelCls}>
              Preferred service date
            </label>
            <input id="date" type="date" value={form.date} onChange={set("date")} className={inputCls} />
          </div>
          <div>
            <label htmlFor="deadline" className={labelCls}>
              Completion deadline
            </label>
            <input id="deadline" type="date" value={form.deadline} onChange={set("deadline")} min={form.date || undefined} className={inputCls} />
            <p className="mt-1.5 text-xs text-slate-soft">
              If no volunteer accepts by then, the job expires and your money is
              refunded. Accepted volunteers must finish by this date.
            </p>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="budget" className={labelCls}>
              Service budget (USD) — held in escrow
            </label>
            <input id="budget" type="number" min="1" value={form.budget} onChange={set("budget")} placeholder="e.g. 150" className={inputCls} />
            <p className="mt-1.5 text-xs text-slate-soft">Your balance: {usdPkr(currentUser.balance)}</p>
          </div>
        </div>

        {/* ── Deceased & next-of-kin ──────────────────────────── */}
        <fieldset className="space-y-4">
          <legend className="mb-1 flex items-center gap-1.5 font-serif text-lg font-semibold text-emerald-900">
            <Users className="h-4.5 w-4.5 text-gold-600" />
            Deceased &amp; next-of-kin details
          </legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="deceasedName" className={labelCls}>
                Deceased's name
              </label>
              <input id="deceasedName" value={form.deceasedName} onChange={set("deceasedName")} placeholder="Full name" className={inputCls} />
            </div>
            <div>
              <label htmlFor="deceasedDob" className={labelCls}>
                Date of birth
              </label>
              <input id="deceasedDob" type="date" value={form.deceasedDob} onChange={set("deceasedDob")} className={inputCls} />
            </div>
            <div>
              <label htmlFor="deceasedDod" className={labelCls}>
                Date of passing
              </label>
              <input id="deceasedDod" type="date" value={form.deceasedDod} onChange={set("deceasedDod")} className={inputCls} />
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-ink">
            <input type="checkbox" checked={form.includeCause} onChange={setChecked("includeCause")} className="mt-0.5 h-4 w-4 accent-emerald-900" />
            Add cause of death (optional — only if you wish to record it)
          </label>
          {form.includeCause && (
            <div className="rounded-xl border border-gold-500/30 bg-gold-100/20 p-4">
              <label htmlFor="causeOfDeath" className={labelCls}>
                Cause of death
              </label>
              <textarea id="causeOfDeath" rows={2} value={form.causeOfDeath} onChange={set("causeOfDeath")} className={inputCls} />
              <label className="mt-2.5 flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-ink">
                <input type="checkbox" checked={form.causeConsent} onChange={setChecked("causeConsent")} className="mt-0.5 h-4 w-4 accent-emerald-900" />
                I consent to sharing this sensitive detail with EX-ALERTBOOK for
                service fulfillment only.
              </label>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="kinName" className={labelCls}>
                Next-of-kin name
              </label>
              <input id="kinName" value={form.kinName} onChange={set("kinName")} placeholder="Full name" className={inputCls} />
            </div>
            <div>
              <label htmlFor="kinRelation" className={labelCls}>
                Relation to deceased
              </label>
              <select id="kinRelation" value={form.kinRelation} onChange={set("kinRelation")} className={inputCls}>
                {RELATIONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="kinPhone" className={labelCls}>
                Phone / WhatsApp
              </label>
              <input id="kinPhone" value={form.kinPhone} onChange={set("kinPhone")} placeholder="+92 3xx xxxxxxx" className={inputCls} />
            </div>
            <div>
              <label htmlFor="kinEmail" className={labelCls}>
                Email (optional)
              </label>
              <input id="kinEmail" type="email" value={form.kinEmail} onChange={set("kinEmail")} placeholder="you@example.com" className={inputCls} />
            </div>
          </div>
        </fieldset>

        {/* ── Janazah booking (only for Janaza Coordination) ─── */}
        {isJanazah && (
          <fieldset className="space-y-4">
            <legend className="mb-1 flex items-center gap-1.5 font-serif text-lg font-semibold text-emerald-900">
              <Church className="h-4.5 w-4.5 text-gold-600" />
              Janazah (funeral prayer) booking
            </legend>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-1">
                <label htmlFor="mosqueId" className={labelCls}>
                  Mosque
                </label>
                <select id="mosqueId" value={form.mosqueId} onChange={set("mosqueId")} className={inputCls}>
                  <option value="">Select…</option>
                  {janazahMosques.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                      {m.city && ` — ${m.city}`}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="janazahDate" className={labelCls}>
                  Prayer date
                </label>
                <input id="janazahDate" type="date" value={form.janazahDate} onChange={set("janazahDate")} className={inputCls} />
              </div>
              <div>
                <label htmlFor="janazahTime" className={labelCls}>
                  Prayer time
                </label>
                <input id="janazahTime" type="time" value={form.janazahTime} onChange={set("janazahTime")} className={inputCls} />
              </div>
            </div>
          </fieldset>
        )}

        {/* ── Construction add-ons ─────────────────────────────── */}
        <fieldset className="space-y-3">
          <legend className="mb-1 flex items-center gap-1.5 font-serif text-lg font-semibold text-emerald-900">
            <Layers className="h-4.5 w-4.5 text-gold-600" />
            Grave construction &amp; materials (optional)
          </legend>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {CONSTRUCTION_OPTIONS.map((o) => (
              <ToggleChip key={o.id} active={form.construction.includes(o.id)} onClick={() => toggleConstruction(o.id)}>
                <span className="flex items-center justify-between gap-2">
                  {o.name}
                  <span className="font-semibold text-gold-600">${o.price}</span>
                </span>
              </ToggleChip>
            ))}
          </div>
        </fieldset>

        {/* ── Kafan & qabar chadar ─────────────────────────────── */}
        <fieldset className="grid gap-4 sm:grid-cols-2">
          <legend className="mb-1 flex items-center gap-1.5 font-serif text-lg font-semibold text-emerald-900 sm:col-span-2">
            <Shirt className="h-4.5 w-4.5 text-gold-600" />
            Kafan &amp; qabar chadar (optional)
          </legend>
          <div>
            <label htmlFor="kafan" className={labelCls}>
              Kafan (shroud)
            </label>
            <select id="kafan" value={form.kafan} onChange={set("kafan")} className={inputCls}>
              {KAFAN_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                  {o.price > 0 && ` — $${o.price}`}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="qabarChadar" className={labelCls}>
              Qabar chadar (grave sheet)
            </label>
            <select id="qabarChadar" value={form.qabarChadar} onChange={set("qabarChadar")} className={inputCls}>
              {QABAR_CHADAR_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                  {o.price > 0 && ` — $${o.price}`}
                </option>
              ))}
            </select>
          </div>
        </fieldset>

        {/* ── Memorial products ────────────────────────────────── */}
        <fieldset className="space-y-3">
          <legend className="mb-1 flex items-center gap-1.5 font-serif text-lg font-semibold text-emerald-900">
            <Flower2 className="h-4.5 w-4.5 text-gold-600" />
            Flowers &amp; memorial add-ons (optional)
          </legend>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {MEMORIAL_PRODUCTS.map((p) => (
              <QtyStepper key={p.id} label={p.name} price={p.price} qty={form.products[p.id] || 0} onChange={(q) => setQty(p.id, q)} />
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="notes" className={labelCls}>
            Details &amp; wishes
          </label>
          <textarea
            id="notes"
            rows={4}
            value={form.notes}
            onChange={set("notes")}
            placeholder="Share anything the volunteer should know — guest counts, special prayers…"
            className={inputCls}
          />
        </div>

        {/* ── Total & consent ──────────────────────────────────── */}
        <div className="rounded-xl bg-emerald-900/[0.04] p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-soft">Service budget</span>
            <span className="font-medium text-emerald-900">{usdPkr(Number(form.budget) || 0)}</span>
          </div>
          <div className="mt-1 flex items-center justify-between text-sm">
            <span className="text-slate-soft">Add-ons subtotal</span>
            <span className="font-medium text-emerald-900">{usdPkr(addOnsTotal)}</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-emerald-900/10 pt-2 text-sm font-semibold">
            <span className="text-emerald-900">Total held in escrow</span>
            <span className="text-gold-600">{usdPkr(budgetTotal)}</span>
          </div>
        </div>

        <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-ink">
          <input type="checkbox" checked={form.consent} onChange={setChecked("consent")} className="mt-0.5 h-4 w-4 accent-emerald-900" />
          I consent to the collection and storage of these personal details for
          service fulfillment, and I confirm I have the authority (as next-of-kin
          or an authorized representative) to share information about the
          deceased.
        </label>

        {error && (
          <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm text-red-600">
            {error}
          </p>
        )}
        <button
          type="submit"
          className="flex items-center gap-2 rounded-xl bg-emerald-900 px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-emerald-800 hover:shadow-gold-glow"
        >
          <PlusCircle className="h-4 w-4 text-gold-400" />
          Post Job &amp; Hold Funds
        </button>
      </form>
    </div>
  );
}

/* ── Emergency Transport: real emergency numbers + free request log ──── */
function EmergencyTransport() {
  const { currentUser, transportRequests, logTransportRequest } = useStore();
  const [form, setForm] = useState({ pickup: "", drop: "", contactPhone: "", notes: "" });
  const [saved, setSaved] = useState(false);

  function set(field) {
    return (e) => {
      setSaved(false);
      setForm((f) => ({ ...f, [field]: e.target.value }));
    };
  }

  const trip = form.pickup && form.drop ? estimateTrip(form.pickup, form.drop) : null;
  const myRequests = transportRequests
    .filter((t) => t.userId === currentUser.id)
    .sort((a, b) => b.createdAt - a.createdAt);

  function submit(e) {
    e.preventDefault();
    if (!form.pickup || !form.drop || !form.contactPhone.trim()) return;
    logTransportRequest(currentUser.id, {
      ...form,
      distanceKm: trip?.km ?? null,
      etaMin: trip?.etaMin ?? null,
    });
    setForm({ pickup: "", drop: "", contactPhone: "", notes: "" });
    setSaved(true);
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
        <p className="mb-3 flex items-center gap-2 text-sm font-semibold text-red-600">
          <Siren className="h-4.5 w-4.5" />
          In a genuine emergency, call for an ambulance directly — do not wait
          on this form.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {EMERGENCY_NUMBERS.map((n) => (
            <a
              key={n.number}
              href={`tel:${n.number}`}
              className="flex items-center justify-between rounded-xl border border-red-300 bg-ivory px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-100"
            >
              <span className="flex items-center gap-2">
                <PhoneCall className="h-4 w-4" />
                {n.label}
              </span>
              <span className="font-mono text-base">{n.number}</span>
            </a>
          ))}
        </div>
      </div>

      <form onSubmit={submit} className="space-y-4 rounded-2xl border border-emerald-900/10 bg-ivory p-7 shadow-lift">
        <h2 className="flex items-center gap-2 font-serif text-xl font-semibold text-emerald-900">
          <Ambulance className="h-5 w-5 text-gold-600" />
          Log a transport request
        </h2>
        <p className="text-xs leading-relaxed text-slate-soft">
          This records a request for our team to coordinate — it does not
          dispatch an ambulance itself. For real emergencies, call 115 or 1122
          above.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pickup" className={labelCls}>
              Pickup location
            </label>
            <select id="pickup" value={form.pickup} onChange={set("pickup")} className={inputCls}>
              <option value="">Select…</option>
              {LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="drop" className={labelCls}>
              Drop-off location
            </label>
            <select id="drop" value={form.drop} onChange={set("drop")} className={inputCls}>
              <option value="">Select…</option>
              {LOCATIONS.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="contactPhone" className={labelCls}>
              Contact phone
            </label>
            <input id="contactPhone" value={form.contactPhone} onChange={set("contactPhone")} placeholder="+92 3xx xxxxxxx" className={inputCls} />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="transportNotes" className={labelCls}>
              Notes (optional)
            </label>
            <textarea id="transportNotes" rows={2} value={form.notes} onChange={set("notes")} className={inputCls} />
          </div>
        </div>

        {trip && (
          <p className="flex items-center gap-2 rounded-xl bg-emerald-900/[0.04] px-4 py-2.5 text-xs font-medium text-emerald-800">
            <Navigation2 className="h-3.5 w-3.5 text-gold-600" />
            Estimated distance: {trip.km} km · ETA ≈ {trip.etaMin} min (straight-line
            estimate, not live traffic)
          </p>
        )}

        {saved && (
          <p role="status" className="rounded-xl border border-emerald-700/30 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
            Request logged. Our team will follow up shortly.
          </p>
        )}

        <button
          type="submit"
          className="flex items-center gap-2 rounded-xl bg-emerald-900 px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-emerald-800 hover:shadow-gold-glow"
        >
          <PlusCircle className="h-4 w-4 text-gold-400" />
          Log Request
        </button>
      </form>

      {myRequests.length > 0 && (
        <div className="space-y-3">
          <h3 className="font-serif text-lg font-semibold text-emerald-900">Your requests</h3>
          {myRequests.map((t) => {
            const pickup = LOCATIONS.find((l) => l.id === t.pickup);
            const drop = LOCATIONS.find((l) => l.id === t.drop);
            return (
              <div key={t.id} className="rounded-xl border border-emerald-900/10 bg-ivory p-4 text-sm shadow-lift">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-medium text-emerald-900">
                    {pickup?.label || "Unknown"} → {drop?.label || "Unknown"}
                  </p>
                  <span className="rounded-full bg-gold-100 px-2.5 py-0.5 text-[11px] font-semibold text-gold-600 capitalize ring-1 ring-gold-500/40">
                    {t.status}
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-soft">
                  {t.distanceKm != null && `${t.distanceKm} km · ~${t.etaMin} min · `}
                  {formatDate(t.createdAt)}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function UserDashboard() {
  const { currentUser, jobs } = useStore();
  const [tab, setTab] = useState("jobs");
  const [chatJob, setChatJob] = useState(null);

  const myJobs = useMemo(
    () => jobs.filter((j) => j.userId === currentUser.id),
    [jobs, currentUser.id]
  );
  const activeJobs = myJobs.filter((j) => j.status === "open" || j.status === "assigned");
  const completedJobs = myJobs.filter((j) => j.status === "completed");
  const expiredJobs = myJobs.filter((j) => j.status === "expired");
  const pendingRequests = myJobs.reduce(
    (n, j) => n + j.requests.filter((r) => r.status === "pending").length,
    0
  );

  const tabs = [
    { id: "jobs", label: "My Jobs", icon: Briefcase, badge: pendingRequests },
    { id: "post", label: "Post a Job", icon: PlusCircle },
    { id: "transport", label: "Emergency Transport", icon: Ambulance },
  ];

  return (
    <Shell roleLabel="Family" tabs={tabs} active={tab} onTab={setTab}>
      {tab === "jobs" && (
        <div className="space-y-6">
          <WalletCard subtitle="Held securely by EX-ALERTBOOK — funds escrow your posted jobs" />

          <div className="grid gap-4 sm:grid-cols-4">
            <StatCard icon={Briefcase} label="Jobs posted" value={myJobs.length} accent />
            <StatCard icon={Inbox} label="Pending requests" value={pendingRequests} />
            <StatCard icon={CheckCircle2} label="Completed" value={completedJobs.length} />
            <StatCard icon={CalendarClock} label="Due date passed" value={expiredJobs.length} />
          </div>

          {myJobs.length === 0 ? (
            <EmptyState
              icon={Briefcase}
              title="No jobs yet"
              text="Post your first job and trusted volunteers on the ground will request to carry it out for you."
            />
          ) : (
            <>
              {activeJobs.length > 0 && (
                <section aria-label="Active jobs" className="space-y-5">
                  {activeJobs.map((job) => (
                    <JobCard key={job.id} job={job} onChat={setChatJob} />
                  ))}
                </section>
              )}

              {completedJobs.length > 0 && (
                <section aria-label="Completed jobs">
                  <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-semibold text-emerald-900">
                    <CheckCircle2 className="h-5 w-5 text-gold-600" />
                    Completed
                  </h2>
                  <div className="space-y-5">
                    {completedJobs.map((job) => (
                      <JobCard key={job.id} job={job} onChat={setChatJob} />
                    ))}
                  </div>
                </section>
              )}

              {expiredJobs.length > 0 && (
                <section aria-label="Jobs whose due date passed">
                  <h2 className="mb-4 flex items-center gap-2 font-serif text-xl font-semibold text-red-600">
                    <Timer className="h-5 w-5" />
                    Due Date Passed
                  </h2>
                  <div className="space-y-5">
                    {expiredJobs.map((job) => (
                      <JobCard key={job.id} job={job} onChat={setChatJob} />
                    ))}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      )}

      {tab === "post" && <PostJobForm onPosted={() => setTab("jobs")} />}

      {tab === "transport" && <EmergencyTransport />}

      <AnimatePresence>
        {chatJob && (
          <ChatPanel
            job={jobs.find((j) => j.id === chatJob.id) || chatJob}
            onClose={() => setChatJob(null)}
          />
        )}
      </AnimatePresence>
    </Shell>
  );
}
