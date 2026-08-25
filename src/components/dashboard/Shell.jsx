import { LogOut, Home } from "lucide-react";
import { Logo } from "../ui.jsx";
import { Avatar } from "./bits.jsx";
import { useStore } from "../../lib/store.jsx";

/*
 * Shared dashboard chrome: emerald sidebar (top bar on mobile) with
 * role-specific tabs, user identity, and sign-out.
 */
export default function Shell({ roleLabel, tabs, active, onTab, children }) {
  const { currentUser, logout } = useStore();

  function signOut() {
    logout();
    window.location.hash = "#/";
  }

  return (
    <div className="flex min-h-screen flex-col bg-ivory-dim lg:flex-row">
      {/* Sidebar */}
      <aside className="flex flex-col border-b border-ivory/10 bg-emerald-950 text-ivory lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:border-r lg:border-b-0">
        <div className="flex items-center gap-2.5 px-5 py-5">
          <Logo className="h-9 w-9" />
          <span>
            <span className="block font-serif text-lg leading-none font-semibold tracking-[0.12em]">
              EX-ALERTBOOK
            </span>
            <span className="block font-serif text-[11px] text-gold-400 italic">
              A Glimmer of Hope
            </span>
          </span>
        </div>

        <p className="px-5 pb-2 text-[10px] font-semibold tracking-[0.25em] text-ivory/40 uppercase">
          {roleLabel}
        </p>

        <nav
          aria-label={`${roleLabel} navigation`}
          className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-1 lg:flex-col lg:overflow-visible"
        >
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTab(tab.id)}
              aria-current={active === tab.id ? "page" : undefined}
              className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                active === tab.id
                  ? "bg-gold-500/15 text-gold-300 ring-1 ring-gold-500/40"
                  : "text-ivory/70 hover:bg-ivory/5 hover:text-ivory"
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
              {tab.badge > 0 && (
                <span className="ml-auto rounded-full bg-gold-500 px-1.5 py-0.5 text-[10px] font-bold text-emerald-950">
                  {tab.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="hidden border-t border-ivory/10 p-4 lg:block">
          <div className="mb-3 flex items-center gap-3">
            <Avatar name={currentUser.name} className="h-9 w-9 text-xs" />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{currentUser.name}</p>
              <p className="truncate text-xs text-ivory/50">{currentUser.email}</p>
            </div>
          </div>
          <div className="flex gap-2">
            <a
              href="#/"
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-ivory/15 px-3 py-2 text-xs font-medium text-ivory/80 transition hover:border-gold-500/50 hover:text-ivory"
            >
              <Home className="h-3.5 w-3.5" />
              Site
            </a>
            <button
              type="button"
              onClick={signOut}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-ivory/15 px-3 py-2 text-xs font-medium text-ivory/80 transition hover:border-gold-500/50 hover:text-ivory"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sign out
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-emerald-900/10 bg-ivory px-6 py-4 lg:px-10">
          <div>
            <p className="text-xs font-semibold tracking-wide text-gold-600 uppercase">
              {roleLabel} Dashboard
            </p>
            <h1 className="font-serif text-2xl font-semibold text-emerald-900">
              Welcome, {currentUser.name.split(" ")[0]}
            </h1>
          </div>
          <div className="flex items-center gap-3 lg:hidden">
            <Avatar name={currentUser.name} className="h-9 w-9 text-xs" />
            <button
              type="button"
              onClick={signOut}
              aria-label="Sign out"
              className="rounded-lg border border-emerald-900/15 p-2 text-emerald-900 transition hover:border-gold-500"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </header>
        <main className="p-6 lg:p-10">{children}</main>
      </div>
    </div>
  );
}
