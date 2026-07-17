import { useMemo, useState } from "react";
import {
  LayoutDashboard,
  Users,
  HandHeart,
  Briefcase,
  BadgeCheck,
  ShieldOff,
  CheckCircle2,
  ChevronDown,
  Camera,
  Download,
  MessageSquareText,
  IdCard,
  Video,
  Hourglass,
} from "lucide-react";
import { useStore } from "../lib/store.jsx";
import Shell from "../components/dashboard/Shell.jsx";
import {
  Avatar,
  StatusBadge,
  RequestBadge,
  StatCard,
  VerifiedMark,
} from "../components/dashboard/bits.jsx";
import { formatDate, formatTime, usdPkr } from "../lib/img.js";

const th = "px-4 py-3 text-left text-[11px] font-semibold tracking-wider text-slate-soft uppercase";
const td = "px-4 py-3.5 text-sm text-slate-ink";

function TableCard({ children }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-emerald-900/10 bg-ivory shadow-lift">
      <table className="w-full min-w-[640px] border-collapse">{children}</table>
    </div>
  );
}

function PersonCell({ account }) {
  return (
    <div className="flex items-center gap-3">
      <Avatar name={account.name} className="h-9 w-9 text-xs" />
      <div>
        <p className="flex items-center gap-1.5 font-semibold text-emerald-900">
          {account.name} <VerifiedMark verified={account.verified} />
        </p>
        <p className="text-xs text-slate-soft">{account.email}</p>
      </div>
    </div>
  );
}

export default function AdminDashboard() {
  const { accounts, jobs, messages, toggleVerified } = useStore();
  const [tab, setTab] = useState("overview");
  const [expandedJob, setExpandedJob] = useState(null);
  const [expandedWorker, setExpandedWorker] = useState(null);

  const users = useMemo(() => accounts.filter((a) => a.role === "user"), [accounts]);
  const workers = useMemo(() => accounts.filter((a) => a.role === "worker"), [accounts]);

  const jobsByUser = (id) => jobs.filter((j) => j.userId === id);
  const jobsByWorker = (id) => jobs.filter((j) => j.workerId === id);

  function downloadChatLog(job) {
    const thread = messages
      .filter((m) => m.jobId === job.id)
      .sort((a, b) => a.ts - b.ts);
    const nameOf = (id) => accounts.find((a) => a.id === id)?.name ?? "Unknown";
    const lines = [
      "XEVENTS — Chat Log",
      `Job: ${job.service} at ${job.cemetery}, ${job.city} (${job.date})`,
      `Family member: ${nameOf(job.userId)}`,
      `Volunteer: ${job.workerId ? nameOf(job.workerId) : "Not assigned"}`,
      `Exported: ${new Date().toLocaleString("en-GB")}`,
      "".padEnd(60, "-"),
      ...thread.map((m) => `[${formatTime(m.ts)}] ${nameOf(m.senderId)}: ${m.text}`),
    ];
    const blob = new Blob([lines.join("\r\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `xevents-chat-${job.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const tabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "users", label: "Users", icon: Users, badge: users.length },
    { id: "workers", label: "Workers", icon: HandHeart, badge: workers.length },
    { id: "jobs", label: "Jobs", icon: Briefcase, badge: jobs.length },
  ];

  return (
    <Shell roleLabel="Admin" tabs={tabs} active={tab} onTab={setTab}>
      {tab === "overview" && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard icon={Users} label="Registered users" value={users.length} accent />
            <StatCard icon={HandHeart} label="Volunteer workers" value={workers.length} />
            <StatCard icon={Briefcase} label="Open jobs" value={jobs.filter((j) => j.status === "open").length} />
            <StatCard icon={CheckCircle2} label="Completed jobs" value={jobs.filter((j) => j.status === "completed").length} />
          </div>

          <div>
            <h2 className="mb-4 font-serif text-xl font-semibold text-emerald-900">Recent activity</h2>
            <TableCard>
              <thead className="border-b border-emerald-900/10 bg-ivory-dim">
                <tr>
                  <th className={th}>Job</th>
                  <th className={th}>Posted by</th>
                  <th className={th}>Assigned worker</th>
                  <th className={th}>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-emerald-900/5">
                {jobs.slice(0, 6).map((job) => {
                  const poster = accounts.find((a) => a.id === job.userId);
                  const worker = accounts.find((a) => a.id === job.workerId);
                  return (
                    <tr key={job.id}>
                      <td className={td}>
                        <p className="font-medium text-emerald-900">{job.service}</p>
                        <p className="text-xs text-slate-soft">{job.cemetery}, {job.city}</p>
                      </td>
                      <td className={td}>{poster?.name ?? "—"}</td>
                      <td className={td}>{worker?.name ?? "—"}</td>
                      <td className={td}><StatusBadge status={job.status} /></td>
                    </tr>
                  );
                })}
              </tbody>
            </TableCard>
          </div>
        </div>
      )}

      {tab === "users" && (
        <TableCard>
          <thead className="border-b border-emerald-900/10 bg-ivory-dim">
            <tr>
              <th className={th}>User</th>
              <th className={th}>Location</th>
              <th className={th}>Joined</th>
              <th className={th}>Jobs posted</th>
              <th className={th}>Active</th>
              <th className={th}>Completed</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-emerald-900/5">
            {users.map((u) => {
              const theirJobs = jobsByUser(u.id);
              return (
                <tr key={u.id} className="transition hover:bg-emerald-50/50">
                  <td className={td}><PersonCell account={u} /></td>
                  <td className={td}>{u.city}, {u.country}</td>
                  <td className={td}>{formatDate(u.joined)}</td>
                  <td className={`${td} font-semibold`}>{theirJobs.length}</td>
                  <td className={td}>{theirJobs.filter((j) => j.status !== "completed").length}</td>
                  <td className={td}>{theirJobs.filter((j) => j.status === "completed").length}</td>
                </tr>
              );
            })}
          </tbody>
        </TableCard>
      )}

      {tab === "workers" && (
        <TableCard>
          <thead className="border-b border-emerald-900/10 bg-ivory-dim">
            <tr>
              <th className={th}>Worker</th>
              <th className={th}>Location</th>
              <th className={th}>Skills</th>
              <th className={th}>Jobs taken</th>
              <th className={th}>Completed</th>
              <th className={th}>Verification</th>
              <th className={th}><span className="sr-only">Expand</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-emerald-900/5">
            {workers.map((w) => {
              const theirJobs = jobsByWorker(w.id);
              const expanded = expandedWorker === w.id;
              return [
                <tr key={w.id} className="transition hover:bg-emerald-50/50">
                  <td className={td}><PersonCell account={w} /></td>
                  <td className={td}>{w.city}, {w.country}</td>
                  <td className={`${td} max-w-52`}>
                    <span className="text-xs text-slate-soft">{(w.skills || []).join(" · ") || "—"}</span>
                  </td>
                  <td className={`${td} font-semibold`}>{theirJobs.length}</td>
                  <td className={td}>{theirJobs.filter((j) => j.status === "completed").length}</td>
                  <td className={td}>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => toggleVerified(w.id)}
                        className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ring-1 transition ${
                          w.verified
                            ? "bg-emerald-50 text-emerald-700 ring-emerald-700/30 hover:bg-emerald-100"
                            : "bg-gold-100 text-gold-600 ring-gold-500/40 hover:bg-gold-300/40"
                        }`}
                      >
                        {w.verified ? (
                          <>
                            <BadgeCheck className="h-3.5 w-3.5" /> Verified
                          </>
                        ) : (
                          <>
                            <ShieldOff className="h-3.5 w-3.5" /> Verify now
                          </>
                        )}
                      </button>
                      {!w.verified && w.profileSubmitted && (
                        <span className="flex items-center gap-1 rounded-full bg-gold-100 px-2 py-0.5 text-[10px] font-semibold text-gold-600 ring-1 ring-gold-500/40">
                          <Hourglass className="h-3 w-3" />
                          Awaiting review
                        </span>
                      )}
                    </div>
                  </td>
                  <td className={td}>
                    <button
                      type="button"
                      onClick={() => setExpandedWorker(expanded ? null : w.id)}
                      aria-expanded={expanded}
                      aria-label={`${expanded ? "Collapse" : "Expand"} profile documents for ${w.name}`}
                      className="rounded-lg border border-emerald-900/15 p-1.5 text-emerald-900 transition hover:border-gold-500"
                    >
                      <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
                    </button>
                  </td>
                </tr>,
                expanded && (
                  <tr key={`${w.id}-detail`} className="bg-ivory-dim/60">
                    <td colSpan={7} className="px-6 py-5">
                      {!w.profileSubmitted ? (
                        <p className="text-sm text-slate-soft">
                          This volunteer has not submitted their verification profile yet.
                        </p>
                      ) : (
                        <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr]">
                          <div className="space-y-2.5 text-sm">
                            <p className="mb-1 text-[11px] font-semibold tracking-wider text-slate-soft uppercase">
                              Identity details
                            </p>
                            <p><span className="text-slate-soft">Father's name:</span> <span className="font-medium text-emerald-900">{w.fatherName || "—"}</span></p>
                            <p><span className="text-slate-soft">Date of birth:</span> <span className="font-medium text-emerald-900">{w.dob || "—"}</span></p>
                            <p><span className="text-slate-soft">Address:</span> <span className="font-medium text-emerald-900">{w.address || "—"}</span></p>
                            <p><span className="text-slate-soft">Phone:</span> <span className="font-medium text-emerald-900">{w.phone || "—"}</span></p>
                            <p><span className="text-slate-soft">Bio:</span> <span className="font-medium text-emerald-900">{w.bio || "—"}</span></p>
                          </div>
                          <div className="space-y-4">
                            <div>
                              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-soft uppercase">
                                <IdCard className="h-3.5 w-3.5" />
                                CNIC documents
                              </p>
                              <div className="grid max-w-md grid-cols-2 gap-3">
                                {w.cnicFront ? (
                                  <img src={w.cnicFront} alt={`${w.name} CNIC front`} className="aspect-[8/5] w-full rounded-lg border border-emerald-900/10 object-cover" />
                                ) : (
                                  <p className="flex aspect-[8/5] items-center justify-center rounded-lg border border-dashed border-emerald-900/20 text-xs text-slate-soft">Front missing</p>
                                )}
                                {w.cnicBack ? (
                                  <img src={w.cnicBack} alt={`${w.name} CNIC back`} className="aspect-[8/5] w-full rounded-lg border border-emerald-900/10 object-cover" />
                                ) : (
                                  <p className="flex aspect-[8/5] items-center justify-center rounded-lg border border-dashed border-emerald-900/20 text-xs text-slate-soft">Back missing</p>
                                )}
                              </div>
                            </div>
                            <div>
                              <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-soft uppercase">
                                <Video className="h-3.5 w-3.5" />
                                Video introduction
                              </p>
                              {w.introVideo ? (
                                <video src={w.introVideo} controls playsInline className="aspect-video w-full max-w-md rounded-lg border border-emerald-900/10 bg-slate-ink object-contain" />
                              ) : (
                                <p className="text-xs text-slate-soft">No video submitted.</p>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                ),
              ];
            })}
          </tbody>
        </TableCard>
      )}

      {tab === "jobs" && (
        <TableCard>
          <thead className="border-b border-emerald-900/10 bg-ivory-dim">
            <tr>
              <th className={th}>Job</th>
              <th className={th}>Posted by</th>
              <th className={th}>Worker</th>
              <th className={th}>Budget</th>
              <th className={th}>Requests</th>
              <th className={th}>Status</th>
              <th className={th}><span className="sr-only">Expand</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-emerald-900/5">
            {jobs.map((job) => {
              const poster = accounts.find((a) => a.id === job.userId);
              const worker = accounts.find((a) => a.id === job.workerId);
              const expanded = expandedJob === job.id;
              return [
                <tr key={job.id} className="transition hover:bg-emerald-50/50">
                  <td className={td}>
                    <p className="font-medium text-emerald-900">{job.service}</p>
                    <p className="text-xs text-slate-soft">{job.cemetery}, {job.city} · {job.date}</p>
                  </td>
                  <td className={td}>{poster?.name ?? "—"}</td>
                  <td className={td}>{worker?.name ?? "—"}</td>
                  <td className={`${td} font-semibold whitespace-nowrap`}>{usdPkr(job.budget)}</td>
                  <td className={td}>{job.requests.length}</td>
                  <td className={td}><StatusBadge status={job.status} /></td>
                  <td className={td}>
                    <button
                      type="button"
                      onClick={() => setExpandedJob(expanded ? null : job.id)}
                      aria-expanded={expanded}
                      aria-label={`${expanded ? "Collapse" : "Expand"} details for ${job.service}`}
                      className="rounded-lg border border-emerald-900/15 p-1.5 text-emerald-900 transition hover:border-gold-500"
                    >
                      <ChevronDown className={`h-4 w-4 transition-transform ${expanded ? "rotate-180" : ""}`} />
                    </button>
                  </td>
                </tr>,
                expanded && (
                  <tr key={`${job.id}-detail`} className="bg-ivory-dim/60">
                    <td colSpan={7} className="px-6 py-5">
                      {job.notes && (
                        <p className="mb-4 max-w-2xl text-sm text-slate-soft italic">“{job.notes}”</p>
                      )}
                      {(() => {
                        const chatCount = messages.filter((m) => m.jobId === job.id).length;
                        return (
                          <div className="mb-5 flex flex-wrap items-center gap-3">
                            <span className="flex items-center gap-1.5 text-xs text-slate-soft">
                              <MessageSquareText className="h-4 w-4 text-gold-600" />
                              {chatCount} chat message{chatCount === 1 ? "" : "s"} between family and volunteer
                            </span>
                            <button
                              type="button"
                              onClick={() => downloadChatLog(job)}
                              disabled={chatCount === 0}
                              className="flex items-center gap-1.5 rounded-lg bg-emerald-900 px-3.5 py-2 text-xs font-semibold text-ivory transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-40"
                            >
                              <Download className="h-3.5 w-3.5 text-gold-400" />
                              Download Chat Log
                            </button>
                          </div>
                        );
                      })()}
                      <div className="grid gap-5 md:grid-cols-2">
                        <div>
                          <p className="mb-2 text-[11px] font-semibold tracking-wider text-slate-soft uppercase">
                            Worker requests
                          </p>
                          {job.requests.length === 0 ? (
                            <p className="text-xs text-slate-soft">No requests yet.</p>
                          ) : (
                            <ul className="space-y-2">
                              {job.requests.map((r) => {
                                const w = accounts.find((a) => a.id === r.workerId);
                                return (
                                  <li key={r.workerId} className="flex items-center gap-2.5 text-sm">
                                    <Avatar name={w?.name ?? "?"} className="h-7 w-7 text-[10px]" />
                                    <span className="font-medium text-emerald-900">{w?.name}</span>
                                    <RequestBadge status={r.status} />
                                  </li>
                                );
                              })}
                            </ul>
                          )}
                        </div>
                        <div>
                          <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold tracking-wider text-slate-soft uppercase">
                            <Camera className="h-3.5 w-3.5" />
                            Photo proof ({job.photos.length})
                          </p>
                          {job.photos.length === 0 ? (
                            <p className="text-xs text-slate-soft">No photos uploaded yet.</p>
                          ) : (
                            <div className="grid max-w-sm grid-cols-3 gap-2">
                              {job.photos.map((p) => (
                                <img
                                  key={p.id}
                                  src={p.dataUrl}
                                  alt={p.caption || "Job photo"}
                                  className="aspect-[4/3] w-full rounded-lg border border-emerald-900/10 object-cover"
                                />
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                  </tr>
                ),
              ];
            })}
          </tbody>
        </TableCard>
      )}
    </Shell>
  );
}
