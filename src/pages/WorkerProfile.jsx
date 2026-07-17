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
import { useStore, ratingOf } from "../lib/store.jsx";
import { inputCls, labelCls, Stars, BlacklistBadge } from "../components/dashboard/bits.jsx";
import { fileToDataUrl } from "../lib/img.js";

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
  });
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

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
    updateProfile(currentUser.id, form);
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
          Complete your profile below to get verified. Families trust XEVENTS because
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
      </form>
    </div>
  );
}
