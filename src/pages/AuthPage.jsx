import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LogIn,
  UserPlus,
  ShieldCheck,
  User,
  HandHeart,
  KeyRound,
  ArrowLeft,
} from "lucide-react";
import { useStore, DEMO_CREDENTIALS } from "../lib/store.jsx";
import { Logo, FloatingMesh } from "../components/ui.jsx";
import { inputCls, labelCls } from "../components/dashboard/bits.jsx";

const ROLE_HOME = { admin: "#/admin", user: "#/user", worker: "#/worker" };

const ROLE_META = {
  admin: { icon: ShieldCheck, label: "Admin", blurb: "Platform oversight" },
  user: { icon: User, label: "Family Member", blurb: "Book & manage services" },
  worker: { icon: HandHeart, label: "Volunteer Worker", blurb: "Serve on the ground" },
};

export default function AuthPage() {
  const { login, signup } = useStore();
  const [mode, setMode] = useState("signin");
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "user",
    city: "",
    country: "",
  });

  function set(field) {
    return (e) => setForm((f) => ({ ...f, [field]: e.target.value }));
  }

  function finish(result) {
    if (!result.ok) {
      setError(result.error);
      return;
    }
    window.location.hash = ROLE_HOME[result.account.role];
  }

  function submit(e) {
    e.preventDefault();
    setError("");
    if (mode === "signin") {
      finish(login(form.email, form.password));
    } else {
      if (!form.name.trim() || !form.email.trim() || form.password.length < 6) {
        setError("Please fill in your name, email, and a password of at least 6 characters.");
        return;
      }
      finish(signup(form));
    }
  }

  function quickFill(cred) {
    setMode("signin");
    setError("");
    setForm((f) => ({ ...f, email: cred.email, password: cred.password }));
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-emerald-950 px-4 py-12">
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgb(212_175_55/0.14),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgb(31_122_111/0.3),transparent_55%)]"
      />
      <FloatingMesh className="top-16 -left-10 h-52 w-52 animate-float-slow" variant="gold" />
      <FloatingMesh className="right-[-3rem] bottom-16 h-64 w-64 animate-float-slower" variant="gold" />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="relative w-full max-w-md"
      >
        <a
          href="#/"
          className="mb-5 inline-flex items-center gap-1.5 text-sm text-ivory/60 transition hover:text-gold-300"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </a>

        <div className="rounded-3xl border border-gold-500/30 bg-ivory/[0.07] p-8 shadow-lift-lg backdrop-blur-xl">
          <div className="mb-7 flex flex-col items-center text-center">
            <Logo className="h-12 w-12" />
            <h1 className="mt-3 font-serif text-3xl font-semibold tracking-[0.14em] text-ivory">
              EX-ALERTBOOK
            </h1>
            <p className="font-serif text-sm text-gold-400 italic">A Glimmer of Hope</p>
          </div>

          {/* Mode tabs */}
          <div className="mb-6 grid grid-cols-2 rounded-xl border border-ivory/15 bg-emerald-950/40 p-1" role="tablist">
            {[
              { id: "signin", label: "Sign In", icon: LogIn },
              { id: "signup", label: "Sign Up", icon: UserPlus },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={mode === t.id}
                onClick={() => {
                  setMode(t.id);
                  setError("");
                }}
                className={`flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-semibold transition ${
                  mode === t.id
                    ? "bg-gold-500 text-emerald-950"
                    : "text-ivory/70 hover:text-ivory"
                }`}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-4">
            <AnimatePresence mode="popLayout">
              {mode === "signup" && (
                <motion.div
                  key="signup-fields"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="space-y-4 overflow-hidden"
                >
                  {/* Role choice */}
                  <div>
                    <span className={`${labelCls} text-ivory/80`}>I am joining as</span>
                    <div className="grid grid-cols-2 gap-2">
                      {["user", "worker"].map((r) => {
                        const Meta = ROLE_META[r];
                        return (
                          <button
                            key={r}
                            type="button"
                            onClick={() => setForm((f) => ({ ...f, role: r }))}
                            aria-pressed={form.role === r}
                            className={`flex flex-col items-center gap-1 rounded-xl border p-3 text-center transition ${
                              form.role === r
                                ? "border-gold-500 bg-gold-500/10 text-ivory"
                                : "border-ivory/15 text-ivory/60 hover:border-gold-500/50"
                            }`}
                          >
                            <Meta.icon className="h-4.5 w-4.5 text-gold-400" />
                            <span className="text-xs font-semibold">{Meta.label}</span>
                            <span className="text-[10px] text-ivory/50">{Meta.blurb}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div>
                    <label htmlFor="name" className={`${labelCls} text-ivory/80`}>
                      Full name
                    </label>
                    <input id="name" value={form.name} onChange={set("name")} placeholder="Your full name" className={inputCls} />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="city" className={`${labelCls} text-ivory/80`}>
                        City
                      </label>
                      <input id="city" value={form.city} onChange={set("city")} placeholder="City" className={inputCls} />
                    </div>
                    <div>
                      <label htmlFor="country" className={`${labelCls} text-ivory/80`}>
                        Country
                      </label>
                      <input id="country" value={form.country} onChange={set("country")} placeholder="Country" className={inputCls} />
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div>
              <label htmlFor="email" className={`${labelCls} text-ivory/80`}>
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
                value={form.email}
                onChange={set("email")}
                placeholder="you@example.com"
                className={inputCls}
              />
            </div>
            <div>
              <label htmlFor="password" className={`${labelCls} text-ivory/80`}>
                Password
              </label>
              <input
                id="password"
                type="password"
                autoComplete={mode === "signin" ? "current-password" : "new-password"}
                value={form.password}
                onChange={set("password")}
                placeholder="••••••••"
                className={inputCls}
              />
            </div>

            {error && (
              <p role="alert" className="rounded-xl border border-red-400/40 bg-red-500/10 px-4 py-2.5 text-sm text-red-200">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gold-500 py-3 text-sm font-bold text-emerald-950 transition hover:bg-gold-400 hover:shadow-gold-glow"
            >
              {mode === "signin" ? <LogIn className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
              {mode === "signin" ? "Sign In" : "Create Account"}
            </button>
          </form>

          {/* Demo credentials */}
          <div className="mt-7 rounded-2xl border border-ivory/10 bg-emerald-950/40 p-4">
            <p className="mb-3 flex items-center gap-1.5 text-[11px] font-semibold tracking-wide text-ivory/50 uppercase">
              <KeyRound className="h-3.5 w-3.5 text-gold-400" />
              Demo accounts — tap to fill
            </p>
            <div className="grid grid-cols-3 gap-2">
              {DEMO_CREDENTIALS.map((cred) => {
                const Meta = ROLE_META[cred.role];
                return (
                  <button
                    key={cred.role}
                    type="button"
                    onClick={() => quickFill(cred)}
                    className="flex flex-col items-center gap-1 rounded-xl border border-ivory/10 p-2.5 transition hover:border-gold-500/50 hover:bg-ivory/5"
                  >
                    <Meta.icon className="h-4 w-4 text-gold-400" />
                    <span className="text-[11px] font-semibold text-ivory capitalize">{cred.role}</span>
                    <span className="text-[9px] break-all text-ivory/40">{cred.email}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
