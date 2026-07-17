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
} from "lucide-react";
import { useStore, SERVICES } from "../lib/store.jsx";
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
  inputCls,
  labelCls,
} from "../components/dashboard/bits.jsx";
import { usdPkr, pkr, formatDate } from "../lib/img.js";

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
        Complaint for Job ID {job.id} — sent directly to XEVENTS support with the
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

      {job.status === "expired" && (
        <p className="mt-4 flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-600">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          No volunteer accepted this job before the deadline. Your{" "}
          {usdPkr(job.budget)} has been refunded to your balance — you can repost
          with a later deadline or higher budget.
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
              Volunteer · {worker.city}, {worker.country}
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
                      {(w.skills || []).join(" · ") || `${w.city}, ${w.country}`}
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

function PostJobForm({ onPosted }) {
  const { currentUser, postJob } = useStore();
  const [form, setForm] = useState({
    service: SERVICES[0],
    cemetery: "",
    city: "",
    date: "",
    deadline: "",
    budget: "",
    notes: "",
  });
  const [error, setError] = useState("");

  function set(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  function submit(e) {
    e.preventDefault();
    if (!form.cemetery.trim() || !form.city.trim() || !form.date || !form.deadline) {
      setError("Please provide the cemetery, city, service date, and deadline.");
      return;
    }
    if (form.deadline < form.date) {
      setError("The deadline cannot be earlier than the service date.");
      return;
    }
    const result = postJob(currentUser.id, form);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setError("");
    onPosted();
  }

  return (
    <div className="max-w-2xl space-y-5">
      <WalletCard subtitle="Your budget is held safely by XEVENTS until the job is completed" />
      <form onSubmit={submit} className="space-y-5 rounded-2xl border border-emerald-900/10 bg-ivory p-7 shadow-lift">
        <div>
          <label htmlFor="service" className={labelCls}>
            Service needed
          </label>
          <select id="service" value={form.service} onChange={set("service")} className={inputCls}>
            {SERVICES.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="cemetery" className={labelCls}>
              Cemetery / venue
            </label>
            <input id="cemetery" value={form.cemetery} onChange={set("cemetery")} placeholder="e.g. Garden City Cemetery" className={inputCls} />
          </div>
          <div>
            <label htmlFor="jobCity" className={labelCls}>
              City
            </label>
            <input id="jobCity" value={form.city} onChange={set("city")} placeholder="e.g. Karachi" className={inputCls} />
          </div>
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
              Budget (USD) — held in escrow
            </label>
            <input id="budget" type="number" min="1" value={form.budget} onChange={set("budget")} placeholder="e.g. 150" className={inputCls} />
            <p className="mt-1.5 text-xs text-slate-soft">
              {Number(form.budget) > 0
                ? `≈ ${pkr(Number(form.budget))} PKR — deducted from your balance and released to the volunteer on completion`
                : `Your balance: ${usdPkr(currentUser.balance)}`}
            </p>
          </div>
        </div>
        <div>
          <label htmlFor="notes" className={labelCls}>
            Details &amp; wishes
          </label>
          <textarea
            id="notes"
            rows={4}
            value={form.notes}
            onChange={set("notes")}
            placeholder="Share anything the volunteer should know — names, plot numbers, guest counts, special prayers…"
            className={inputCls}
          />
        </div>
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
  ];

  return (
    <Shell roleLabel="Family" tabs={tabs} active={tab} onTab={setTab}>
      {tab === "jobs" && (
        <div className="space-y-6">
          <WalletCard subtitle="Held securely by XEVENTS — funds escrow your posted jobs" />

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
