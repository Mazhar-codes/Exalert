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
  Search,
  Landmark,
  BadgeDollarSign,
  ShieldBan,
  CalendarClock,
  Flag,
  Ambulance,
  Navigation2,
  PhoneCall,
} from "lucide-react";
import { useStore, ratingOf } from "../lib/store.jsx";
import { LOCATIONS } from "../lib/geo.js";
import Shell from "../components/dashboard/Shell.jsx";
import {
  Avatar,
  StatusBadge,
  RequestBadge,
  StatCard,
  VerifiedMark,
  BlacklistBadge,
  JobExtras,
  Stars,
  inputCls,
} from "../components/dashboard/bits.jsx";
import { formatDate, formatTime, usdPkr } from "../lib/img.js";

const th = "px-4 py-3 text-left text-[11px] font-semibold tracking-wider text-slate-soft uppercase";
const td = "px-4 py-3.5 text-sm text-slate-ink";

function daysBetween(a, b) {
  return Math.max(0, Math.round((b - a) / 86400000));
}

function TableCard({ children }) {
  return (
    <div className="overflow-x-auto rounded-2xl border border-emerald-900/10 bg-ivory shadow-lift">
      <table className="w-full min-w-[720px] border-collapse">{children}</table>
    </div>
  );
}

function SearchBar({ value, onChange, placeholder, date, onDate }) {
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3">
      <div className="relative min-w-64 flex-1">
        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-soft" />
        <input
          type="search"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className={`${inputCls} pl-10`}
        />
      </div>
      {onDate && (
        <label className="flex items-center gap-2 text-xs font-medium text-slate-soft">
          Posted on
          <input
            type="date"
            value={date}
            onChange={(e) => onDate(e.target.value)}
            aria-label="Filter jobs by posted date"
            className={`${inputCls} w-auto`}
          />
          {date && (
            <button
              type="button"
              onClick={() => onDate("")}
              className="rounded-lg border border-emerald-900/15 px-2.5 py-1.5 text-xs transition hover:border-gold-500"
            >
              Clear
            </button>
          )}
        </label>
      )}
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
        <p className="text-xs text-slate-soft">
          {account.email} · <span className="font-mono">{account.id}</span>
        </p>
      </div>
    </div>
  );
}

function matches(query, ...fields) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return fields.some((f) => String(f ?? "").toLowerCase().includes(q));
}

export default function AdminDashboard() {
  const {
    accounts,
    jobs,
    messages,
    complaints,
    platform,
    transportRequests,
    toggleVerified,
    resolveComplaint,
    updateTransportStatus,
  } = useStore();
  const [tab, setTab] = useState("overview");
  const [expandedJob, setExpandedJob] = useState(null);
  const [expandedWorker, setExpandedWorker] = useState(null);
  const [userQuery, setUserQuery] = useState("");
  const [workerQuery, setWorkerQuery] = useState("");
  const [jobQuery, setJobQuery] = useState("");
  const [jobDate, setJobDate] = useState("");

  const users = useMemo(() => accounts.filter((a) => a.role === "user"), [accounts]);
  const workers = useMemo(() => accounts.filter((a) => a.role === "worker"), [accounts]);

  const jobsByUser = (id) => jobs.filter((j) => j.userId === id);
  const jobsByWorker = (id) => jobs.filter((j) => j.workerId === id);
  const nameOf = (id) => accounts.find((a) => a.id === id)?.name ?? "Unknown";

  const filteredUsers = users.filter((u) =>
    matches(userQuery, u.name, u.email, u.id, u.city, u.country)
  );
  const filteredWorkers = workers.filter((w) =>
    matches(workerQuery, w.name, w.email, w.id, w.city, (w.skills || []).join(" "))
  );
  const filteredJobs = jobs.filter(
    (j) =>
      matches(jobQuery, j.id, j.service, j.cemetery, j.city, nameOf(j.userId), j.workerId && nameOf(j.workerId)) &&
      (!jobDate || new Date(j.createdAt).toISOString().slice(0, 10) === jobDate)
  );

  const openComplaints = complaints.filter((c) => c.status === "open").length;
  const blacklistedCount = workers.filter((w) => w.blacklisted).length;

  function downloadChatLog(job) {
    const thread = messages
      .filter((m) => m.jobId === job.id)
      .sort((a, b) => a.ts - b.ts);
    const lines = [
      "EX-ALERTBOOK — Chat Log",
      `Job ID: ${job.id}`,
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
    a.download = `ex-alertbook-chat-${job.id}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const openTransportRequests = transportRequests.filter((t) => t.status !== "completed").length;

  const tabs = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "users", label: "Users", icon: Users, badge: users.length },
    { id: "workers", label: "Workers", icon: HandHeart, badge: workers.length },
    { id: "jobs", label: "Jobs", icon: Briefcase, badge: jobs.length },
    { id: "transport", label: "Transport Requests", icon: Ambulance, badge: openTransportRequests },
    { id: "complaints", label: "Complaints", icon: Flag, badge: openComplaints },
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
            <h2 className="mb-4 font-serif text-xl font-semibold text-emerald-900">
              Platform finances &amp; safety
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
              <StatCard icon={Landmark} label="Escrow held" value={usdPkr(platform.escrow)} accent />
              <StatCard icon={BadgeDollarSign} label="Commission earned" value={usdPkr(platform.commission)} accent />
              <StatCard icon={BadgeDollarSign} label="Fines collected" value={usdPkr(platform.fines)} />
              <StatCard icon={ShieldBan} label="Blacklisted workers" value={blacklistedCount} />
              <StatCard icon={CalendarClock} label="Expired jobs" value={jobs.filter((j) => j.status === "expired").length} />
              <StatCard icon={Flag} label="Open complaints" value={openComplaints} />
              <StatCard icon={Ambulance} label="Transport requests" value={openTransportRequests} />
            </div>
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
                {jobs.slice(0, 6).map((job) => (
                  <tr key={job.id}>
                    <td className={td}>
                      <p className="font-medium text-emerald-900">{job.service}</p>
                      <p className="text-xs text-slate-soft">
                        <span className="font-mono">{job.id}</span> · {job.cemetery}, {job.city}
                      </p>
                    </td>
                    <td className={td}>{nameOf(job.userId)}</td>
                    <td className={td}>{job.workerId ? nameOf(job.workerId) : "—"}</td>
                    <td className={td}><StatusBadge status={job.status} /></td>
                  </tr>
                ))}
              </tbody>
            </TableCard>
          </div>
        </div>
      )}

      {tab === "users" && (
        <div>
          <SearchBar
            value={userQuery}
            onChange={setUserQuery}
            placeholder="Search users by name, email, ID, or city…"
          />
          <TableCard>
            <thead className="border-b border-emerald-900/10 bg-ivory-dim">
              <tr>
                <th className={th}>User</th>
                <th className={th}>Location</th>
                <th className={th}>Joined</th>
                <th className={th}>Balance</th>
                <th className={th}>Jobs posted</th>
                <th className={th}>Active</th>
                <th className={th}>Completed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-900/5">
              {filteredUsers.map((u) => {
                const theirJobs = jobsByUser(u.id);
                return (
                  <tr key={u.id} className="transition hover:bg-emerald-50/50">
                    <td className={td}><PersonCell account={u} /></td>
                    <td className={td}>{u.city}, {u.country}</td>
                    <td className={td}>{formatDate(u.joined)}</td>
                    <td className={`${td} font-semibold whitespace-nowrap`}>{usdPkr(u.balance)}</td>
                    <td className={`${td} font-semibold`}>{theirJobs.length}</td>
                    <td className={td}>{theirJobs.filter((j) => j.status === "open" || j.status === "assigned").length}</td>
                    <td className={td}>{theirJobs.filter((j) => j.status === "completed").length}</td>
                  </tr>
                );
              })}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan={7} className={`${td} text-center text-slate-soft`}>
                    No users match “{userQuery}”.
                  </td>
                </tr>
              )}
            </tbody>
          </TableCard>
        </div>
      )}

      {tab === "workers" && (
        <div>
          <SearchBar
            value={workerQuery}
            onChange={setWorkerQuery}
            placeholder="Search workers by name, email, ID, city, or skill…"
          />
          <TableCard>
            <thead className="border-b border-emerald-900/10 bg-ivory-dim">
              <tr>
                <th className={th}>Worker</th>
                <th className={th}>Specialty</th>
                <th className={th}>Location</th>
                <th className={th}>Rating</th>
                <th className={th}>Balance</th>
                <th className={th}>Jobs taken</th>
                <th className={th}>Verification</th>
                <th className={th}><span className="sr-only">Expand</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-900/5">
              {filteredWorkers.map((w) => {
                const theirJobs = jobsByWorker(w.id);
                const rating = ratingOf(w);
                const expanded = expandedWorker === w.id;
                return [
                  <tr key={w.id} className="transition hover:bg-emerald-50/50">
                    <td className={td}>
                      <PersonCell account={w} />
                      {w.blacklisted && <div className="mt-1.5 ml-12"><BlacklistBadge /></div>}
                    </td>
                    <td className={td}>{w.serviceType || "—"}</td>
                    <td className={td}>{w.city}, {w.country}</td>
                    <td className={td}>
                      {rating ? (
                        <span className="flex items-center gap-1.5">
                          <Stars value={rating.avg} size="h-3.5 w-3.5" />
                          <span className="text-xs font-semibold">{rating.avg.toFixed(1)}</span>
                        </span>
                      ) : (
                        <span className="text-xs text-slate-soft">—</span>
                      )}
                    </td>
                    <td className={`${td} font-semibold whitespace-nowrap`}>{usdPkr(w.balance)}</td>
                    <td className={td}>
                      {theirJobs.length}
                      <span className="text-xs text-slate-soft"> ({theirJobs.filter((j) => j.status === "completed").length} done)</span>
                    </td>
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
                            <><BadgeCheck className="h-3.5 w-3.5" /> Verified</>
                          ) : (
                            <><ShieldOff className="h-3.5 w-3.5" /> Verify now</>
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
                      <td colSpan={8} className="px-6 py-5">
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
                              <p><span className="text-slate-soft">Service type:</span> <span className="font-medium text-emerald-900">{w.serviceType || "—"}</span></p>
                              <p><span className="text-slate-soft">Job description:</span> <span className="font-medium text-emerald-900">{w.serviceDescription || "—"}</span></p>
                              <p><span className="text-slate-soft">Father's name:</span> <span className="font-medium text-emerald-900">{w.fatherName || "—"}</span></p>
                              <p><span className="text-slate-soft">Date of birth:</span> <span className="font-medium text-emerald-900">{w.dob || "—"}</span></p>
                              <p><span className="text-slate-soft">Address:</span> <span className="font-medium text-emerald-900">{w.address || "—"}</span></p>
                              <p><span className="text-slate-soft">Phone:</span> <span className="font-medium text-emerald-900">{w.phone || "—"}</span></p>
                              <p><span className="text-slate-soft">Bio:</span> <span className="font-medium text-emerald-900">{w.bio || "—"}</span></p>
                              <p><span className="text-slate-soft">Blacklist strikes:</span> <span className="font-medium text-emerald-900">{w.penalties || 0}</span></p>
                              <p><span className="text-slate-soft">Terms accepted:</span> <span className="font-medium text-emerald-900">{w.acceptedTermsAt ? formatDate(w.acceptedTermsAt) : "Not yet"}</span></p>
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
        </div>
      )}

      {tab === "jobs" && (
        <div>
          <SearchBar
            value={jobQuery}
            onChange={setJobQuery}
            placeholder="Search jobs by ID, service, cemetery, city, or person…"
            date={jobDate}
            onDate={setJobDate}
          />
          <TableCard>
            <thead className="border-b border-emerald-900/10 bg-ivory-dim">
              <tr>
                <th className={th}>Job</th>
                <th className={th}>Posted by</th>
                <th className={th}>Worker</th>
                <th className={th}>Budget</th>
                <th className={th}>Deadline</th>
                <th className={th}>Days taken</th>
                <th className={th}>Status</th>
                <th className={th}><span className="sr-only">Expand</span></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-900/5">
              {filteredJobs.map((job) => {
                const expanded = expandedJob === job.id;
                const chatCount = messages.filter((m) => m.jobId === job.id).length;
                return [
                  <tr key={job.id} className="transition hover:bg-emerald-50/50">
                    <td className={td}>
                      <p className="font-medium text-emerald-900">{job.service}</p>
                      <p className="text-xs text-slate-soft">
                        <span className="font-mono">{job.id}</span> · {job.cemetery}, {job.city}
                      </p>
                    </td>
                    <td className={td}>{nameOf(job.userId)}</td>
                    <td className={td}>{job.workerId ? nameOf(job.workerId) : "—"}</td>
                    <td className={`${td} font-semibold whitespace-nowrap`}>
                      {usdPkr(job.budget + (job.addOnsTotal || 0))}
                    </td>
                    <td className={`${td} whitespace-nowrap`}>{job.deadline || "—"}</td>
                    <td className={td}>
                      {job.completedAt
                        ? `${daysBetween(job.acceptedAt ?? job.createdAt, job.completedAt)}d`
                        : "—"}
                    </td>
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
                      <td colSpan={8} className="px-6 py-5">
                        {job.notes && (
                          <p className="mb-4 max-w-2xl text-sm text-slate-soft italic">“{job.notes}”</p>
                        )}
                        <div className="mb-4 max-w-2xl">
                          <JobExtras job={job} />
                        </div>
                        <div className="mb-4 flex flex-wrap gap-x-6 gap-y-1.5 text-xs text-slate-soft">
                          <span>Posted: <strong className="text-emerald-900">{formatDate(job.createdAt)}</strong></span>
                          <span>Accepted: <strong className="text-emerald-900">{job.acceptedAt ? formatDate(job.acceptedAt) : "—"}</strong></span>
                          <span>Completed: <strong className="text-emerald-900">{job.completedAt ? formatDate(job.completedAt) : "—"}</strong></span>
                          <span>Deadline: <strong className="text-emerald-900">{job.deadline || "—"}</strong></span>
                          {job.completedAt && (
                            <span>
                              Took:{" "}
                              <strong className="text-emerald-900">
                                {daysBetween(job.acceptedAt ?? job.createdAt, job.completedAt)} day
                                {daysBetween(job.acceptedAt ?? job.createdAt, job.completedAt) === 1 ? "" : "s"}
                              </strong>
                            </span>
                          )}
                          {job.rating && (
                            <span className="flex items-center gap-1">
                              Family rating: <Stars value={job.rating} size="h-3 w-3" />
                            </span>
                          )}
                        </div>
                        <div className="mb-5 flex flex-wrap items-center gap-3">
                          <span className="flex items-center gap-1.5 text-xs text-slate-soft">
                            <MessageSquareText className="h-4 w-4 text-gold-600" />
                            {chatCount} chat message{chatCount === 1 ? "" : "s"} between family and volunteer
                            {job.status === "completed" && chatCount > 0 && " (chat closed & archived)"}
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
                        <div className="grid gap-5 md:grid-cols-2">
                          <div>
                            <p className="mb-2 text-[11px] font-semibold tracking-wider text-slate-soft uppercase">
                              Worker requests
                            </p>
                            {job.requests.length === 0 ? (
                              <p className="text-xs text-slate-soft">No requests yet.</p>
                            ) : (
                              <ul className="space-y-2">
                                {job.requests.map((r) => (
                                  <li key={r.workerId} className="flex items-center gap-2.5 text-sm">
                                    <Avatar name={nameOf(r.workerId)} className="h-7 w-7 text-[10px]" />
                                    <span className="font-medium text-emerald-900">{nameOf(r.workerId)}</span>
                                    <RequestBadge status={r.status} />
                                  </li>
                                ))}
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
              {filteredJobs.length === 0 && (
                <tr>
                  <td colSpan={8} className={`${td} text-center text-slate-soft`}>
                    No jobs match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </TableCard>
        </div>
      )}

      {tab === "transport" && (
        <div className="space-y-4">
          {transportRequests.length === 0 ? (
            <p className="rounded-2xl border border-emerald-900/10 bg-ivory p-8 text-center text-sm text-slate-soft shadow-lift">
              No transport requests logged yet.
            </p>
          ) : (
            transportRequests.map((t) => {
              const requester = accounts.find((a) => a.id === t.userId);
              const pickup = LOCATIONS.find((l) => l.id === t.pickup);
              const drop = LOCATIONS.find((l) => l.id === t.drop);
              return (
                <article
                  key={t.id}
                  className={`rounded-2xl border p-6 shadow-lift ${
                    t.status === "completed" ? "border-emerald-900/10 bg-ivory opacity-75" : "border-red-200 bg-ivory"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {requester && <Avatar name={requester.name} className="h-9 w-9 text-xs" />}
                      <div>
                        <p className="text-sm font-semibold text-emerald-900">
                          {requester?.name || "Unknown"}{" "}
                          <span className="font-normal text-slate-soft">· {t.contactPhone}</span>
                        </p>
                        <p className="flex items-center gap-1.5 text-xs text-slate-soft">
                          <Navigation2 className="h-3.5 w-3.5 text-gold-600" />
                          {pickup?.label || "Unknown"} → {drop?.label || "Unknown"}
                          {t.distanceKm != null && ` · ${t.distanceKm} km · ~${t.etaMin} min`}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ring-1 ${
                        t.status === "completed"
                          ? "bg-emerald-50 text-emerald-700 ring-emerald-700/30"
                          : t.status === "acknowledged"
                            ? "bg-gold-100 text-gold-600 ring-gold-500/40"
                            : "bg-red-50 text-red-600 ring-red-300"
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  {t.notes && (
                    <p className="mt-3 rounded-xl bg-ivory-dim px-4 py-3 text-sm leading-relaxed text-slate-ink italic">
                      “{t.notes}”
                    </p>
                  )}
                  <p className="mt-3 text-xs text-slate-soft">Logged {formatTime(t.createdAt)}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {t.status === "logged" && (
                      <button
                        type="button"
                        onClick={() => updateTransportStatus(t.id, "acknowledged")}
                        className="flex items-center gap-1.5 rounded-lg bg-gold-500 px-4 py-2 text-xs font-bold text-emerald-950 transition hover:bg-gold-400"
                      >
                        <PhoneCall className="h-3.5 w-3.5" />
                        Mark Acknowledged
                      </button>
                    )}
                    {t.status !== "completed" && (
                      <button
                        type="button"
                        onClick={() => updateTransportStatus(t.id, "completed")}
                        className="flex items-center gap-1.5 rounded-lg bg-emerald-900 px-4 py-2 text-xs font-semibold text-ivory transition hover:bg-emerald-800"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-gold-400" />
                        Mark Completed
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}

      {tab === "complaints" && (
        <div className="space-y-4">
          {complaints.length === 0 ? (
            <p className="rounded-2xl border border-emerald-900/10 bg-ivory p-8 text-center text-sm text-slate-soft shadow-lift">
              No complaints filed — alhamdulillah, everything is running smoothly.
            </p>
          ) : (
            complaints.map((c) => {
              const job = jobs.find((j) => j.id === c.jobId);
              const from = accounts.find((a) => a.id === c.fromId);
              return (
                <article
                  key={c.id}
                  className={`rounded-2xl border p-6 shadow-lift ${
                    c.status === "open" ? "border-red-200 bg-ivory" : "border-emerald-900/10 bg-ivory opacity-75"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {from && <Avatar name={from.name} className="h-9 w-9 text-xs" />}
                      <div>
                        <p className="text-sm font-semibold text-emerald-900">
                          {from?.name}{" "}
                          <span className="font-normal text-slate-soft">
                            ({from?.role === "worker" ? "volunteer" : "family member"})
                          </span>
                        </p>
                        <p className="text-xs text-slate-soft">
                          Job <span className="font-mono">{c.jobId}</span>
                          {job && ` — ${job.service}, ${job.city}`} · {formatTime(c.ts)}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ${
                        c.status === "open"
                          ? "bg-red-50 text-red-600 ring-red-300"
                          : "bg-emerald-50 text-emerald-700 ring-emerald-700/30"
                      }`}
                    >
                      {c.status === "open" ? "Open" : "Resolved"}
                    </span>
                  </div>
                  <p className="mt-3 rounded-xl bg-ivory-dim px-4 py-3 text-sm leading-relaxed text-slate-ink italic">
                    “{c.text}”
                  </p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {job && (
                      <button
                        type="button"
                        onClick={() => downloadChatLog(job)}
                        disabled={messages.filter((m) => m.jobId === job.id).length === 0}
                        className="flex items-center gap-1.5 rounded-lg border border-emerald-900/15 px-4 py-2 text-xs font-semibold text-emerald-900 transition hover:border-gold-500 disabled:cursor-not-allowed disabled:opacity-40"
                      >
                        <Download className="h-3.5 w-3.5 text-gold-600" />
                        Chat Log
                      </button>
                    )}
                    {c.status === "open" && (
                      <button
                        type="button"
                        onClick={() => resolveComplaint(c.id)}
                        className="flex items-center gap-1.5 rounded-lg bg-emerald-900 px-4 py-2 text-xs font-semibold text-ivory transition hover:bg-emerald-800"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-gold-400" />
                        Mark Resolved
                      </button>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}
    </Shell>
  );
}
