import { useMemo, useRef, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  HandHeart,
  MessageCircle,
  MapPin,
  CalendarDays,
  Wallet,
  Camera,
  Upload,
  CheckCircle2,
  Hourglass,
  Send,
  X,
  UserRound,
  ShieldAlert,
  ShieldBan,
  Hash,
  Flag,
  CalendarClock,
  BadgeDollarSign,
} from "lucide-react";
import {
  useStore,
  FINE_PKR,
  FINE_USD,
  COMMISSION_PCT,
  workerShareOf,
} from "../lib/store.jsx";
import Shell from "../components/dashboard/Shell.jsx";
import ChatPanel from "../components/ChatPanel.jsx";
import {
  Avatar,
  StatusBadge,
  StatCard,
  EmptyState,
  WalletCard,
  JobExtras,
  inputCls,
} from "../components/dashboard/bits.jsx";
import { fileToDataUrl, usdPkr } from "../lib/img.js";
import WorkerProfile from "./WorkerProfile.jsx";

function OpenJobCard({ job, onNeedProfile }) {
  const { currentUser, accounts, requestJob } = useStore();
  const poster = accounts.find((a) => a.id === job.userId);
  const myRequest = job.requests.find((r) => r.workerId === currentUser.id);
  const [composing, setComposing] = useState(false);
  const [gatePrompt, setGatePrompt] = useState(false);
  const [message, setMessage] = useState("");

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
              <MapPin className="h-3.5 w-3.5 text-gold-600" />
              {job.cemetery}, {job.city}
            </span>
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5 text-gold-600" />
              {job.date}
            </span>
            <span className="flex items-center gap-1 font-semibold text-emerald-900">
              <Wallet className="h-3.5 w-3.5 text-gold-600" />
              {usdPkr(job.budget)}
            </span>
            {job.deadline && (
              <span className="flex items-center gap-1 font-medium text-red-500">
                <CalendarClock className="h-3.5 w-3.5" />
                Complete by {job.deadline}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-[11px] font-medium text-emerald-700">
            You receive {usdPkr(workerShareOf(job.budget))} after the{" "}
            {COMMISSION_PCT}% platform fee
          </p>
        </div>
        {poster && (
          <div className="flex items-center gap-2 text-xs text-slate-soft">
            <Avatar name={poster.name} className="h-7 w-7 text-[10px]" />
            {poster.name} · {poster.country}
          </div>
        )}
      </div>

      {job.notes && <p className="mt-3 text-sm leading-relaxed text-slate-soft">{job.notes}</p>}
      <JobExtras job={job} />

      <div className="mt-4">
        {currentUser.blacklisted ? (
          <p className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs leading-relaxed text-red-600">
            <ShieldBan className="mt-0.5 h-4 w-4 shrink-0" />
            Your account is blacklisted for missing a job deadline. Pay the
            ₨{FINE_PKR.toLocaleString()} fine from your balance to unlock job requests.
          </p>
        ) : !currentUser.verified ? (
          gatePrompt ? (
            <div className="rounded-xl border border-gold-500/40 bg-gold-100/40 p-4">
              <p className="flex items-start gap-2 text-sm text-gold-600">
                <ShieldAlert className="mt-0.5 h-4.5 w-4.5 shrink-0" />
                {currentUser.profileSubmitted
                  ? "Your profile is under review. You can request jobs as soon as an admin approves your verification."
                  : "Only verified volunteers can request jobs. Complete your profile — CNIC photos, personal details, and a short video introduction — then wait for approval."}
              </p>
              {!currentUser.profileSubmitted && (
                <button
                  type="button"
                  onClick={onNeedProfile}
                  className="mt-3 flex items-center gap-1.5 rounded-lg bg-emerald-900 px-4 py-2 text-xs font-semibold text-ivory transition hover:bg-emerald-800"
                >
                  <UserRound className="h-3.5 w-3.5 text-gold-400" />
                  Complete My Profile
                </button>
              )}
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setGatePrompt(true)}
              className="flex items-center gap-1.5 rounded-lg bg-emerald-900 px-4 py-2.5 text-xs font-semibold text-ivory transition hover:bg-emerald-800 hover:shadow-gold-glow"
            >
              <HandHeart className="h-4 w-4 text-gold-400" />
              Request This Job
            </button>
          )
        ) : myRequest ? (
          <p className="flex w-fit items-center gap-2 rounded-xl bg-gold-100/60 px-4 py-2.5 text-xs font-semibold text-gold-600">
            <Hourglass className="h-4 w-4" />
            Request sent — waiting for the family to approve
          </p>
        ) : composing ? (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              requestJob(job.id, currentUser.id, message.trim());
            }}
            className="space-y-3"
          >
            <textarea
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Introduce yourself — experience, availability, how you'll carry this out…"
              aria-label="Message to the family"
              className={inputCls}
              autoFocus
            />
            <div className="flex gap-2">
              <button
                type="submit"
                className="flex items-center gap-1.5 rounded-lg bg-emerald-900 px-4 py-2 text-xs font-semibold text-ivory transition hover:bg-emerald-800"
              >
                <Send className="h-3.5 w-3.5 text-gold-400" />
                Send Request
              </button>
              <button
                type="button"
                onClick={() => setComposing(false)}
                className="rounded-lg border border-emerald-900/15 px-4 py-2 text-xs font-medium text-slate-soft transition hover:border-emerald-900/30"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            onClick={() => setComposing(true)}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-900 px-4 py-2.5 text-xs font-semibold text-ivory transition hover:bg-emerald-800 hover:shadow-gold-glow"
          >
            <HandHeart className="h-4 w-4 text-gold-400" />
            Request This Job
          </button>
        )}
      </div>
    </motion.article>
  );
}

function MyJobCard({ job, onChat }) {
  const { currentUser, accounts, addPhoto, removePhoto, fileComplaint } = useStore();
  const poster = accounts.find((a) => a.id === job.userId);
  const fileRef = useRef(null);
  const [caption, setCaption] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [complaining, setComplaining] = useState(false);
  const [complaintText, setComplaintText] = useState("");

  const daysLeft = job.deadline
    ? Math.ceil((new Date(`${job.deadline}T23:59:59`).getTime() - Date.now()) / 86400000)
    : null;

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    setUploadError("");
    try {
      const dataUrl = await fileToDataUrl(file);
      addPhoto(job.id, currentUser.id, dataUrl, caption.trim());
      setCaption("");
    } catch {
      setUploadError("Could not process that image — please try another file.");
    } finally {
      setUploading(false);
    }
  }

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
              <MapPin className="h-3.5 w-3.5 text-gold-600" />
              {job.cemetery}, {job.city}
            </span>
            <span className="flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5 text-gold-600" />
              {job.date}
            </span>
            <span className="flex items-center gap-1 font-semibold text-emerald-900">
              <Wallet className="h-3.5 w-3.5 text-gold-600" />
              {usdPkr(job.budget)}
            </span>
            <span className="flex items-center gap-1">
              <Hash className="h-3.5 w-3.5 text-gold-600" />
              {job.id}
            </span>
          </div>
          <p className="mt-1.5 text-[11px] font-medium text-emerald-700">
            {job.status === "completed"
              ? `Paid out: ${usdPkr(workerShareOf(job.budget))} (after ${COMMISSION_PCT}% platform fee)`
              : `On completion you receive ${usdPkr(workerShareOf(job.budget))} (after ${COMMISSION_PCT}% platform fee)`}
          </p>
          {job.status === "assigned" && daysLeft !== null && (
            <p
              className={`mt-2 flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${
                daysLeft < 0
                  ? "bg-red-50 text-red-600 ring-1 ring-red-300"
                  : daysLeft <= 2
                    ? "bg-gold-100 text-gold-600 ring-1 ring-gold-500/40"
                    : "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-700/30"
              }`}
            >
              <CalendarClock className="h-3.5 w-3.5" />
              {daysLeft < 0
                ? `Deadline missed by ${Math.abs(daysLeft)} day${Math.abs(daysLeft) === 1 ? "" : "s"} — account at risk of blacklisting`
                : `${daysLeft} day${daysLeft === 1 ? "" : "s"} left until the ${job.deadline} deadline`}
            </p>
          )}
        </div>
        <StatusBadge status={job.status} />
      </div>

      {poster && (
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-emerald-50 px-4 py-3">
          <Avatar name={poster.name} className="h-9 w-9 text-xs" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-emerald-900">{poster.name}</p>
            <p className="text-xs text-slate-soft">
              {poster.city}, {poster.country}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onChat(job)}
            className="flex items-center gap-1.5 rounded-lg bg-emerald-900 px-3.5 py-2 text-xs font-semibold text-ivory transition hover:bg-emerald-800"
          >
            <MessageCircle className="h-3.5 w-3.5 text-gold-400" />
            Chat
          </button>
        </div>
      )}
      <JobExtras job={job} />

      {/* Photo proof uploads */}
      <div className="mt-4 rounded-xl border border-dashed border-emerald-900/20 p-4">
        <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-emerald-900 uppercase">
          <Camera className="h-3.5 w-3.5 text-gold-600" />
          Photo proof for the family
        </p>

        {job.photos.length > 0 && (
          <div className="mb-3 grid grid-cols-3 gap-2">
            {job.photos.map((p) => (
              <figure key={p.id} className="group/photo relative overflow-hidden rounded-xl border border-emerald-900/10">
                <img src={p.dataUrl} alt={p.caption || "Uploaded proof"} className="aspect-[4/3] w-full object-cover" />
                {job.status !== "completed" && p.workerId === currentUser.id && (
                  <button
                    type="button"
                    onClick={() => removePhoto(job.id, p.id)}
                    aria-label={`Remove photo${p.caption ? `: ${p.caption}` : ""}`}
                    className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-ink/70 text-ivory opacity-100 shadow-sm backdrop-blur-sm transition hover:bg-red-500 sm:opacity-0 sm:group-hover/photo:opacity-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                {p.caption && (
                  <figcaption className="truncate bg-ivory-dim px-2 py-1.5 text-[10px] text-slate-soft">
                    {p.caption}
                  </figcaption>
                )}
              </figure>
            ))}
          </div>
        )}

        {job.status !== "completed" && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Caption (e.g. After polishing, 2:30 PM)"
              aria-label="Photo caption"
              className={`${inputCls} max-w-xs`}
            />
            <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" aria-hidden="true" tabIndex={-1} />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-1.5 rounded-lg bg-gold-500 px-4 py-2.5 text-xs font-bold text-emerald-950 transition hover:bg-gold-400 disabled:opacity-50"
            >
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "Uploading…" : "Add Photo"}
            </button>
          </div>
        )}
        {uploadError && (
          <p role="alert" className="mt-2 text-xs text-red-500">
            {uploadError}
          </p>
        )}
        {job.status === "completed" && job.photos.length === 0 && (
          <p className="text-xs text-slate-soft">This job was completed without photo uploads.</p>
        )}
      </div>

      {/* Report an issue */}
      {!complaining ? (
        <button
          type="button"
          onClick={() => setComplaining(true)}
          className="mt-4 flex items-center gap-1.5 rounded-lg border border-emerald-900/15 px-4 py-2 text-xs font-medium text-slate-soft transition hover:border-red-300 hover:text-red-500"
        >
          <Flag className="h-3.5 w-3.5" />
          Report an Issue
        </button>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!complaintText.trim()) return;
            fileComplaint(job.id, currentUser.id, complaintText.trim());
            setComplaintText("");
            setComplaining(false);
          }}
          className="mt-4 space-y-2.5 rounded-xl border border-red-200 bg-red-50/60 p-4"
        >
          <p className="text-xs font-semibold text-red-600">
            Complaint for Job ID {job.id} — sent to EX-ALERTBOOK support with the
            archived chat log.
          </p>
          <textarea
            rows={2}
            value={complaintText}
            onChange={(e) => setComplaintText(e.target.value)}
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
              onClick={() => setComplaining(false)}
              className="rounded-lg border border-emerald-900/15 px-4 py-2 text-xs font-medium text-slate-soft"
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </motion.article>
  );
}

function BlacklistBanner() {
  const { currentUser, payFine } = useStore();
  const [error, setError] = useState("");
  if (!currentUser.blacklisted) return null;
  return (
    <div className="rounded-2xl border border-red-300 bg-red-50 p-5">
      <p className="flex items-start gap-2.5 text-sm leading-relaxed text-red-600">
        <ShieldBan className="mt-0.5 h-5 w-5 shrink-0" />
        <span>
          <strong>Your account is blacklisted.</strong> You missed a job deadline, so
          job requests are locked and your rating has been reduced. Pay the{" "}
          ₨{FINE_PKR.toLocaleString()} (≈ ${FINE_USD}) fine from your balance to
          restore your account.
        </span>
      </p>
      <button
        type="button"
        onClick={() => {
          const result = payFine(currentUser.id);
          setError(result.ok ? "" : result.error);
        }}
        className="mt-3 flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-red-500"
      >
        <BadgeDollarSign className="h-4 w-4" />
        Pay ₨{FINE_PKR.toLocaleString()} Fine &amp; Unlock Account
      </button>
      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-600">
          {error}
        </p>
      )}
    </div>
  );
}

export default function WorkerDashboard() {
  const { currentUser, jobs } = useStore();
  const [tab, setTab] = useState("find");
  const [chatJob, setChatJob] = useState(null);

  const openJobs = useMemo(() => jobs.filter((j) => j.status === "open"), [jobs]);
  const myJobs = useMemo(
    () => jobs.filter((j) => j.workerId === currentUser.id),
    [jobs, currentUser.id]
  );
  const myPending = useMemo(
    () =>
      jobs.filter((j) =>
        j.requests.some((r) => r.workerId === currentUser.id && r.status === "pending")
      ),
    [jobs, currentUser.id]
  );

  const tabs = [
    { id: "find", label: "Find Jobs", icon: Search, badge: openJobs.length },
    { id: "mine", label: "My Jobs", icon: HandHeart, badge: myJobs.filter((j) => j.status === "assigned").length },
    { id: "profile", label: "My Profile", icon: UserRound, badge: currentUser.verified ? 0 : 1 },
  ];

  return (
    <Shell roleLabel="Volunteer" tabs={tabs} active={tab} onTab={setTab}>
      {tab === "find" && (
        <div className="space-y-6">
          <BlacklistBanner />
          <WalletCard subtitle="Earnings are released here when families mark your jobs complete" />
          <div className="grid gap-4 sm:grid-cols-3">
            <StatCard icon={Search} label="Open jobs" value={openJobs.length} accent />
            <StatCard icon={Hourglass} label="My pending requests" value={myPending.length} />
            <StatCard
              icon={CheckCircle2}
              label="Jobs completed"
              value={myJobs.filter((j) => j.status === "completed").length}
            />
          </div>

          {openJobs.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No open jobs right now"
              text="New requests from families abroad appear here the moment they are posted. Check back soon."
            />
          ) : (
            <div className="space-y-5">
              {openJobs.map((job) => (
                <OpenJobCard key={job.id} job={job} onNeedProfile={() => setTab("profile")} />
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "profile" && <WorkerProfile />}

      {tab === "mine" && (
        <div className="space-y-5">
          <BlacklistBanner />
          {myJobs.length === 0 ? (
            <EmptyState
              icon={HandHeart}
              title="No accepted jobs yet"
              text="When a family approves your request, the job appears here with chat and photo upload unlocked."
            />
          ) : (
            myJobs.map((job) => <MyJobCard key={job.id} job={job} onChat={setChatJob} />)
          )}
        </div>
      )}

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
