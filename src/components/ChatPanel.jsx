import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { X, Send, ShieldCheck, Lock, Archive } from "lucide-react";
import { useStore } from "../lib/store.jsx";
import { Avatar } from "./dashboard/bits.jsx";
import { formatTime } from "../lib/img.js";

/*
 * Per-job chat between the user who posted the job and the approved
 * worker. Only unlocked once a request is approved (job.status is
 * "assigned" or later). Rendered as a modal overlay.
 */
export default function ChatPanel({ job, onClose }) {
  const { currentUser, accounts, messages, sendMessage } = useStore();
  const [text, setText] = useState("");
  const scrollRef = useRef(null);

  const thread = messages
    .filter((m) => m.jobId === job.id)
    .sort((a, b) => a.ts - b.ts);

  const otherId = currentUser.id === job.userId ? job.workerId : job.userId;
  const other = accounts.find((a) => a.id === otherId);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight });
  }, [thread.length]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  function submit(e) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    sendMessage(job.id, currentUser.id, trimmed);
    setText("");
  }

  return (
    <div
      className="fixed inset-0 z-[70] flex items-end justify-center bg-emerald-950/60 p-4 backdrop-blur-sm sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={`Chat with ${other?.name ?? "participant"}`}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="flex h-[80vh] w-full max-w-lg flex-col overflow-hidden rounded-3xl border border-gold-500/30 bg-ivory shadow-lift-lg sm:h-[70vh]"
      >
        {/* Header */}
        <div className="flex items-center gap-3 border-b border-emerald-900/10 bg-emerald-950 px-5 py-4 text-ivory">
          {other && <Avatar name={other.name} className="h-10 w-10 text-sm" />}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold">{other?.name}</p>
            <p className="truncate text-xs text-ivory/60">
              {job.service} · {job.cemetery}
            </p>
          </div>
          <span className="hidden items-center gap-1.5 rounded-full border border-gold-500/40 bg-gold-500/10 px-2.5 py-1 text-[10px] font-semibold text-gold-300 sm:flex">
            <Lock className="h-3 w-3" />
            Private &amp; Secure
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close chat"
            className="rounded-lg p-2 text-ivory/70 transition hover:bg-ivory/10 hover:text-ivory"
          >
            <X className="h-4.5 w-4.5" />
          </button>
        </div>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto bg-ivory-dim px-5 py-4">
          <p className="mx-auto flex w-fit items-center gap-1.5 rounded-full bg-emerald-900/5 px-3 py-1.5 text-[11px] text-slate-soft">
            <ShieldCheck className="h-3.5 w-3.5 text-gold-600" />
            This conversation is private to you, {other?.name?.split(" ")[0]}, and
            EX-ALERTBOOK support.
          </p>
          {thread.map((m) => {
            const mine = m.senderId === currentUser.id;
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm shadow-sm ${
                    mine
                      ? "rounded-br-md bg-emerald-900 text-ivory"
                      : "rounded-bl-md border border-emerald-900/10 bg-ivory text-slate-ink"
                  }`}
                >
                  <p className="leading-relaxed">{m.text}</p>
                  <p
                    className={`mt-1 text-right text-[10px] ${
                      mine ? "text-ivory/50" : "text-slate-soft/70"
                    }`}
                  >
                    {formatTime(m.ts)}
                  </p>
                </div>
              </div>
            );
          })}
          {thread.length === 0 && (
            <p className="pt-10 text-center text-sm text-slate-soft">
              No messages yet — say salaam and confirm the details together.
            </p>
          )}
        </div>

        {/* Composer — locked once the job is completed */}
        {job.status === "completed" ? (
          <p className="flex items-center gap-2.5 border-t border-emerald-900/10 bg-ivory-dim px-5 py-4 text-xs leading-relaxed text-slate-soft">
            <Archive className="h-4.5 w-4.5 shrink-0 text-gold-600" />
            This job is completed, so the conversation is closed. The full chat log
            is archived with EX-ALERTBOOK support under Job ID{" "}
            <span className="font-semibold text-emerald-900">{job.id}</span> — quote
            it if you need to raise a complaint.
          </p>
        ) : (
        <form onSubmit={submit} className="flex items-center gap-3 border-t border-emerald-900/10 bg-ivory px-4 py-3">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Write a message…"
            aria-label="Message"
            className="flex-1 rounded-xl border border-emerald-900/15 bg-ivory-dim px-4 py-2.5 text-sm placeholder:text-slate-soft/60 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/25 focus:outline-none"
          />
          <button
            type="submit"
            disabled={!text.trim()}
            aria-label="Send message"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-900 text-gold-400 transition hover:bg-emerald-800 disabled:opacity-40"
          >
            <Send className="h-4.5 w-4.5" />
          </button>
        </form>
        )}
      </motion.div>
    </div>
  );
}
