import { useEffect, useRef, useState } from "react";
import {
  BadgeCheck,
  Hourglass,
  ShieldAlert,
  IdCard,
  Upload,
  Video,
  Square,
  RotateCcw,
  CircleDot,
  Save,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  useStore,
  ratingOf,
  COMMISSION_PCT,
  FINE_PKR,
  SERVICE_PROVIDER_TYPES,
} from "../lib/store.jsx";
import { Briefcase } from "lucide-react";
import { inputCls, labelCls, Stars, BlacklistBadge } from "../components/dashboard/bits.jsx";
import { fileToDataUrl } from "../lib/img.js";
import { ScrollText, CheckSquare } from "lucide-react";

const MAX_SECONDS = 60;

/* ── CNIC image upload box with preview ───────────────────────────── */
function CnicUpload({ label, value, onChange }) {
  const fileRef = useRef(null);
  const [error, setError] = useState("");

  async function onFile(e) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError("");
    try {
      onChange(await fileToDataUrl(file, 1000));
    } catch {
      setError("Could not read that image — try another file.");
    }
  }

  return (
    <div>
      <span className={labelCls}>{label}</span>
      <input ref={fileRef} type="file" accept="image/*" onChange={onFile} className="hidden" aria-hidden="true" tabIndex={-1} />
      {value ? (
        <div className="relative overflow-hidden rounded-xl border border-emerald-900/15">
          <img src={value} alt={label} className="aspect-[8/5] w-full object-cover" />
          <button
            type="button"
            onClick={() => onChange(null)}
            aria-label={`Remove ${label}`}
            className="absolute top-1.5 right-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-slate-ink/70 text-ivory backdrop-blur-sm transition hover:bg-red-500"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="flex aspect-[8/5] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-900/25 text-slate-soft transition hover:border-gold-500 hover:bg-gold-100/30"
        >
          <IdCard className="h-6 w-6 text-gold-600" />
          <span className="flex items-center gap-1.5 text-xs font-semibold">
            <Upload className="h-3.5 w-3.5" />
            Upload photo
          </span>
        </button>
      )}
      {error && (
        <p role="alert" className="mt-1.5 text-xs text-red-500">
          {error}
        </p>
      )}
    </div>
  );
}

/* ── Live 1-minute webcam introduction recorder ───────────────────── */
function VideoRecorder({ value, onChange }) {
  const [mode, setMode] = useState(value ? "done" : "idle"); // idle | live | done | error
  const [secs, setSecs] = useState(0);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const recRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);

  function cleanupStream() {
    clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  }

  useEffect(() => cleanupStream, []);

  useEffect(() => {
    if (mode === "live" && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
    }
  }, [mode]);

  function stopRecording() {
    clearInterval(timerRef.current);
    if (recRef.current && recRef.current.state !== "inactive") recRef.current.stop();
  }

  useEffect(() => {
    if (mode === "live" && secs >= MAX_SECONDS) stopRecording();
  }, [secs, mode]);

  async function startRecording() {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 480 }, height: { ideal: 360 }, facingMode: "user" },
        audio: true,
      });
      streamRef.current = stream;
      const mime = MediaRecorder.isTypeSupported("video/webm;codecs=vp8,opus")
        ? "video/webm;codecs=vp8,opus"
        : undefined;
      const rec = new MediaRecorder(stream, {
        mimeType: mime,
        videoBitsPerSecond: 250_000,
        audioBitsPerSecond: 32_000,
      });
      chunksRef.current = [];
      rec.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      rec.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "video/webm" });
        const reader = new FileReader();
        reader.onload = () => {
          onChange(reader.result);
          setMode("done");
        };
        reader.readAsDataURL(blob);
        cleanupStream();
      };
      recRef.current = rec;
      rec.start(1000);
      setSecs(0);
      setMode("live");
      timerRef.current = setInterval(() => setSecs((s) => s + 1), 1000);
    } catch {
      setMode("error");
    }
  }

  function reset() {
    onChange(null);
    setSecs(0);
    setMode("idle");
  }

  return (
    <div>
      <span className={labelCls}>1-minute video introduction (live, face &amp; voice)</span>
      <div className="overflow-hidden rounded-xl border border-emerald-900/15 bg-slate-ink">
        {mode === "idle" && (
          <div className="flex aspect-video flex-col items-center justify-center gap-3 text-ivory/80">
            <Video className="h-8 w-8 text-gold-400" />
            <p className="max-w-xs px-4 text-center text-xs leading-relaxed">
              Record yourself live — introduce yourself, your experience, and why
              you want to serve. Maximum {MAX_SECONDS} seconds.
            </p>
            <button
              type="button"
              onClick={startRecording}
              className="flex items-center gap-2 rounded-xl bg-gold-500 px-5 py-2.5 text-xs font-bold text-emerald-950 transition hover:bg-gold-400"
            >
              <CircleDot className="h-4 w-4" />
              Start Recording
            </button>
          </div>
        )}

        {mode === "live" && (
          <div className="relative">
            <video ref={videoRef} autoPlay muted playsInline className="aspect-video w-full object-cover" />
            <span className="absolute top-3 left-3 flex items-center gap-1.5 rounded-full bg-red-600 px-3 py-1 text-xs font-bold text-white">
              <span className="h-2 w-2 animate-pulse rounded-full bg-white" />
              REC {String(Math.floor(secs / 60)).padStart(1, "0")}:{String(secs % 60).padStart(2, "0")} / 1:00
            </span>
            <button
              type="button"
              onClick={stopRecording}
              className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-xl bg-ivory px-5 py-2.5 text-xs font-bold text-slate-ink transition hover:bg-gold-100"
            >
              <Square className="h-3.5 w-3.5 fill-red-600 text-red-600" />
              Stop &amp; Save
            </button>
          </div>
        )}

        {mode === "done" && value && (
          <div className="relative">
            <video src={value} controls playsInline className="aspect-video w-full bg-slate-ink object-contain" />
            <button
              type="button"
              onClick={reset}
              className="absolute top-3 right-3 flex items-center gap-1.5 rounded-lg bg-slate-ink/70 px-3 py-1.5 text-xs font-semibold text-ivory backdrop-blur-sm transition hover:bg-red-500"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Re-record
            </button>
          </div>
        )}

        {mode === "error" && (
          <div className="flex aspect-video flex-col items-center justify-center gap-3 px-6 text-center text-ivory/80">
            <ShieldAlert className="h-7 w-7 text-gold-400" />
            <p className="text-xs leading-relaxed">
              We couldn't access your camera and microphone. Please allow access in
              your browser and try again.
            </p>
            <button
              type="button"
              onClick={() => setMode("idle")}
              className="rounded-xl border border-ivory/30 px-4 py-2 text-xs font-semibold text-ivory transition hover:border-gold-500"
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

/* ── Volunteer Terms & Conditions ─────────────────────────────────── */
const TERMS = [
  {
    title: "1. Truthful identity",
    body: `All details you provide — name, father's name, date of birth, address, CNIC images, and your video introduction — must be genuine and belong to you. Submitting another person's identity or forged documents leads to permanent removal from EX-ALERTBOOK and may be reported to the authorities.`,
  },
  {
    title: "2. Dignity and conduct",
    body: `You are serving families at their most vulnerable moments. Every grave, ceremony, and conversation must be treated with the utmost respect, in line with religious and cultural traditions. Disrespectful conduct at any resting place or toward any family is grounds for immediate blacklisting without refund of pending payments.`,
  },
  {
    title: `3. Platform service fee (${COMMISSION_PCT}%)`,
    body: `EX-ALERTBOOK retains a ${COMMISSION_PCT}% service fee from every job payment. When a family marks your job complete, you receive ${100 - COMMISSION_PCT}% of the agreed budget in your EX-ALERTBOOK balance. This fee funds identity verification, payment protection, dispute resolution, and the platform itself. Example: on a $100 job you receive $85.`,
  },
  {
    title: "4. Deadlines and blacklisting",
    body: `When a family approves your request, your completion clock starts. If you do not complete the job by its deadline, your account is automatically blacklisted, a 1-star penalty is applied to your rating, and a fine of ₨${FINE_PKR.toLocaleString()} must be paid from your balance to restore your account. Repeated strikes may lead to permanent removal.`,
  },
  {
    title: "5. Proof of work",
    body: `You must upload clear, genuine, unedited photos of your work taken at the actual location. Fake, reused, or misleading photos are treated as fraud. Families and EX-ALERTBOOK support rely on this proof to release your payment.`,
  },
  {
    title: "6. Payments through EX-ALERTBOOK only",
    body: `All payments flow through the EX-ALERTBOOK balance system. Asking families for direct cash, bank transfer, or off-platform payment is strictly prohibited and results in immediate blacklisting. Your earnings are released to your balance when the family confirms completion.`,
  },
  {
    title: "7. Chat conduct and archiving",
    body: `Job conversations close when a job is completed, and every chat log is archived and available to EX-ALERTBOOK support for dispute and complaint resolution. Do not share personal contact details to move communication off-platform.`,
  },
  {
    title: "8. Privacy of families",
    body: `Names of the deceased, grave locations, family details, photos, and ceremony recordings are strictly confidential. Sharing them anywhere outside the platform without the family's written consent is prohibited.`,
  },
  {
    title: "9. Account review",
    body: `EX-ALERTBOOK may review, suspend, or remove volunteer accounts at its discretion to protect families, including where complaints, fraudulent proof, or conduct issues arise. Verification may be re-checked at any time.`,
  },
];

function TermsModal({ onAgree, onCancel }) {
  const [checked, setChecked] = useState(false);
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-emerald-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Volunteer terms and conditions"
    >
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-gold-500/30 bg-ivory shadow-lift-lg"
      >
        <div className="flex items-center gap-3 border-b border-emerald-900/10 bg-emerald-950 px-6 py-5 text-ivory">
          <ScrollText className="h-5 w-5 text-gold-400" />
          <div>
            <h2 className="font-serif text-lg font-semibold">
              Volunteer Terms &amp; Conditions
            </h2>
            <p className="text-xs text-ivory/60">
              Please read carefully before submitting your verification profile
            </p>
          </div>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {TERMS.map((t) => (
            <section key={t.title}>
              <h3 className="mb-1 text-sm font-semibold text-emerald-900">{t.title}</h3>
              <p className="text-xs leading-relaxed text-slate-soft">{t.body}</p>
            </section>
          ))}
        </div>

        <div className="border-t border-emerald-900/10 bg-ivory-dim px-6 py-4">
          <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-relaxed text-slate-ink">
            <input
              type="checkbox"
              checked={checked}
              onChange={(e) => setChecked(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-emerald-900"
            />
            I have read and agree to the Volunteer Terms &amp; Conditions,
            including the {COMMISSION_PCT}% platform service fee on every payment
            and the deadline, blacklisting, and fine policy.
          </label>
          <div className="mt-3.5 flex gap-2">
            <button
              type="button"
              disabled={!checked}
              onClick={onAgree}
              className="flex items-center gap-1.5 rounded-xl bg-emerald-900 px-5 py-2.5 text-xs font-bold text-ivory transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <CheckSquare className="h-4 w-4 text-gold-400" />
              Agree &amp; Submit for Verification
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-emerald-900/15 px-5 py-2.5 text-xs font-medium text-slate-soft transition hover:border-emerald-900/30"
            >
              Cancel
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

/* ── Profile & verification tab ───────────────────────────────────── */
export default function WorkerProfile() {
  const { currentUser, updateProfile } = useStore();
  const [form, setForm] = useState({
    fatherName: currentUser.fatherName || "",
    dob: currentUser.dob || "",
    address: currentUser.address || "",
    phone: currentUser.phone || "",
    cnicFront: currentUser.cnicFront || null,
    cnicBack: currentUser.cnicBack || null,
    introVideo: currentUser.introVideo || null,
    serviceType: currentUser.serviceType || SERVICE_PROVIDER_TYPES[0],
    serviceDescription: currentUser.serviceDescription || "",
  });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  function set(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  function submit(e) {
    e.preventDefault();
    setSaved(false);
    if (!form.fatherName.trim() || !form.dob || !form.address.trim()) {
      setError("Please fill in your father's name, date of birth, and address.");
      return;
    }
    if (!form.cnicFront || !form.cnicBack) {
      setError("Please upload both sides of your CNIC.");
      return;
    }
    if (!form.introVideo) {
      setError("Please record your 1-minute video introduction.");
      return;
    }
    setError("");
    if (currentUser.acceptedTermsAt) {
      // Terms already accepted on a previous submission — just update
      updateProfile(currentUser.id, form);
      setSaved(true);
    } else {
      setShowTerms(true);
    }
  }

  function agreeAndSubmit() {
    updateProfile(currentUser.id, { ...form, acceptedTermsAt: Date.now() });
    setShowTerms(false);
    setSaved(true);
  }

  const status = currentUser.verified
    ? "verified"
    : currentUser.profileSubmitted
      ? "pending"
      : "incomplete";

  const rating = ratingOf(currentUser);

  return (
    <div className="max-w-2xl space-y-6">
      {/* Rating summary */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-emerald-900/10 bg-ivory px-5 py-4 shadow-lift">
        <span className="text-xs font-semibold tracking-wide text-slate-soft uppercase">
          My rating
        </span>
        {rating ? (
          <>
            <Stars value={rating.avg} />
            <span className="text-sm font-semibold text-emerald-900">
              {rating.avg.toFixed(1)}
            </span>
            <span className="text-xs text-slate-soft">
              ({rating.count} rating{rating.count === 1 ? "" : "s"})
            </span>
          </>
        ) : (
          <span className="text-sm text-slate-soft">No ratings yet</span>
        )}
        {currentUser.blacklisted && <BlacklistBadge />}
        {currentUser.serviceType && (
          <span className="ml-auto flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-emerald-700/30">
            <Briefcase className="h-3 w-3" />
            {currentUser.serviceType}
          </span>
        )}
      </div>

      {/* Status banner */}
      {status === "verified" && (
        <p className="flex items-center gap-2.5 rounded-2xl border border-emerald-700/30 bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-800">
          <BadgeCheck className="h-5 w-5 shrink-0 text-gold-600" />
          Your profile is verified — you can request jobs from families worldwide.
        </p>
      )}
      {status === "pending" && (
        <p className="flex items-center gap-2.5 rounded-2xl border border-gold-500/40 bg-gold-100/50 px-5 py-4 text-sm font-medium text-gold-600">
          <Hourglass className="h-5 w-5 shrink-0" />
          Your profile is under review. Our team verifies every volunteer's identity —
          you'll be able to request jobs as soon as you're approved.
        </p>
      )}
      {status === "incomplete" && (
        <p className="flex items-center gap-2.5 rounded-2xl border border-red-300 bg-red-50 px-5 py-4 text-sm font-medium text-red-600">
          <ShieldAlert className="h-5 w-5 shrink-0" />
          Complete your profile below to get verified. Families trust EX-ALERTBOOK because
          every volunteer is identity-checked before taking a job.
        </p>
      )}

      <form onSubmit={submit} className="space-y-5 rounded-2xl border border-emerald-900/10 bg-ivory p-7 shadow-lift">
        <h2 className="font-serif text-xl font-semibold text-emerald-900">
          Identity &amp; verification details
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="fatherName" className={labelCls}>
              Father's name
            </label>
            <input id="fatherName" value={form.fatherName} onChange={set("fatherName")} placeholder="e.g. Ghulam Hussain" className={inputCls} />
          </div>
          <div>
            <label htmlFor="dob" className={labelCls}>
              Date of birth
            </label>
            <input id="dob" type="date" value={form.dob} onChange={set("dob")} max={new Date().toISOString().slice(0, 10)} className={inputCls} />
          </div>
        </div>

        <div>
          <label htmlFor="address" className={labelCls}>
            Full residential address
          </label>
          <textarea id="address" rows={2} value={form.address} onChange={set("address")} placeholder="House, street, area, city" className={inputCls} />
        </div>

        <div>
          <label htmlFor="phone" className={labelCls}>
            Phone / WhatsApp
          </label>
          <input id="phone" value={form.phone} onChange={set("phone")} placeholder="+92 3xx xxxxxxx" className={inputCls} />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="serviceType" className={labelCls}>
              Service provider type
            </label>
            <select id="serviceType" value={form.serviceType} onChange={set("serviceType")} className={inputCls}>
              {SERVICE_PROVIDER_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="serviceDescription" className={labelCls}>
              Job description
            </label>
            <input
              id="serviceDescription"
              value={form.serviceDescription}
              onChange={set("serviceDescription")}
              placeholder="e.g. Marble grave covering & inscriptions"
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <CnicUpload
            label="CNIC — front side"
            value={form.cnicFront}
            onChange={(v) => setForm((f) => ({ ...f, cnicFront: v }))}
          />
          <CnicUpload
            label="CNIC — back side"
            value={form.cnicBack}
            onChange={(v) => setForm((f) => ({ ...f, cnicBack: v }))}
          />
        </div>

        <VideoRecorder
          value={form.introVideo}
          onChange={(v) => setForm((f) => ({ ...f, introVideo: v }))}
        />

        {error && (
          <p role="alert" className="rounded-xl border border-red-300 bg-red-50 px-4 py-2.5 text-sm text-red-600">
            {error}
          </p>
        )}
        {saved && !error && (
          <p role="status" className="rounded-xl border border-emerald-700/30 bg-emerald-50 px-4 py-2.5 text-sm text-emerald-800">
            Profile submitted for review. We'll notify you once you're approved.
          </p>
        )}

        <button
          type="submit"
          className="flex items-center gap-2 rounded-xl bg-emerald-900 px-6 py-3 text-sm font-semibold text-ivory transition hover:bg-emerald-800 hover:shadow-gold-glow"
        >
          <Save className="h-4 w-4 text-gold-400" />
          {status === "incomplete" ? "Submit for Verification" : "Update Profile"}
        </button>
        {status === "incomplete" && (
          <p className="text-xs text-slate-soft">
            You'll be shown the Volunteer Terms &amp; Conditions — including the{" "}
            {COMMISSION_PCT}% platform service fee — to accept before your profile
            is submitted.
          </p>
        )}
      </form>

      {showTerms && (
        <TermsModal onAgree={agreeAndSubmit} onCancel={() => setShowTerms(false)} />
      )}
    </div>
  );
}
