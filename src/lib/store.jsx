import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { PKR_RATE } from "./img.js";

/*
 * Mock data layer for the EX-ALERTBOOK MVP.
 * Everything persists to localStorage so the demo survives reloads and
 * syncs across tabs. When the real backend arrives, this file is the
 * single seam to replace: keep the action signatures, swap the internals
 * for API calls.
 *
 * Money model: balances/budgets stored in USD, displayed as USD + PKR.
 * When a user posts a job the budget moves from their balance into
 * platform escrow; on completion it is released to the worker. Expired
 * jobs refund the user. Blacklist fines flow into platform fines.
 */

const STORE_KEY = "ex-alertbook-store-v5";
const SESSION_KEY = "ex-alertbook-session-v1";

export const FINE_PKR = 5000;
export const FINE_USD = Math.round(FINE_PKR / PKR_RATE); // ≈ $18

/* Platform service fee deducted from the worker's payment on completion */
export const COMMISSION_PCT = 15;

export function commissionOf(budget) {
  return Math.round((budget * COMMISSION_PCT) / 100);
}

export function workerShareOf(budget) {
  return budget - commissionOf(budget);
}

export const SERVICES = [
  "Grave Care & Restoration",
  "Floral & Friday Tributes",
  "Burial Management",
  "Janaza Coordination",
  "Kull Ceremony",
  "Khatam — Food & Prayers",
  "Live Streaming & Virtual Memorial",
];

/* ── Grave (Qabr) selection: cemeteries with sector/block layout ──────── */
export const CEMETERIES = [
  {
    id: "garden-city",
    name: "Garden City Cemetery",
    city: "Karachi",
    sectors: ["Sector A", "Sector B", "Sector C", "Sector D"],
  },
  {
    id: "eternal-rest",
    name: "Eternal Rest Memorial Park",
    city: "Lahore",
    sectors: ["Block 1", "Block 2", "Block 3"],
  },
  {
    id: "hillside",
    name: "Hillside Graveyard",
    city: "Islamabad",
    sectors: ["North Block", "South Block"],
  },
  {
    id: "riverside",
    name: "Riverside Burial Grounds",
    city: "Mirpur, AJK",
    sectors: ["Sector 1", "Sector 2"],
  },
  { id: "other", name: "Other — not listed", city: "", sectors: [] },
];

/* ── Janazah (funeral prayer) booking: seeded mosques by city ─────────── */
export const MOSQUES = [
  { id: "masjid-e-noor-khi", name: "Masjid-e-Noor", city: "Karachi" },
  { id: "jamia-masjid-khi", name: "Jamia Masjid Sultan", city: "Karachi" },
  { id: "badshahi-masjid-lhr", name: "Badshahi Masjid", city: "Lahore" },
  { id: "masjid-al-hidayah-lhr", name: "Masjid Al-Hidayah", city: "Lahore" },
  { id: "faisal-masjid-isb", name: "Faisal Mosque", city: "Islamabad" },
  { id: "masjid-e-ayesha-isb", name: "Masjid-e-Ayesha", city: "Islamabad" },
  { id: "other", name: "Other — not listed", city: "" },
];

/* ── Grave construction & materials add-ons ───────────────────────────── */
export const CONSTRUCTION_OPTIONS = [
  { id: "brick", name: "Brick Covering", price: 40 },
  { id: "marble", name: "Marble Covering", price: 120 },
  { id: "stone", name: "Stone Covering", price: 90 },
  { id: "nameplate", name: "Name Plate / Inscription", price: 25 },
];

/* ── Kafan (shroud) & qabar chadar (grave sheet) options ──────────────── */
export const KAFAN_OPTIONS = [
  { id: "none", name: "Not needed", price: 0 },
  { id: "standard", name: "Standard Cotton Kafan", price: 15 },
  { id: "premium", name: "Premium White Cotton Kafan", price: 30 },
  { id: "embroidered", name: "Embroidered Kafan", price: 50 },
];

export const QABAR_CHADAR_OPTIONS = [
  { id: "none", name: "Not needed", price: 0 },
  { id: "plain-green", name: "Plain Green Chadar", price: 10 },
  { id: "floral-green", name: "Floral Green Chadar", price: 18 },
  { id: "velvet", name: "Velvet Chadar", price: 28 },
];

/* ── Memorial add-on products (flowers, wreaths, etc.) ────────────────── */
export const MEMORIAL_PRODUCTS = [
  { id: "rose-bouquet", name: "Rose Bouquet", price: 12, category: "Flowers" },
  { id: "floral-wreath", name: "Floral Wreath", price: 22, category: "Flowers" },
  { id: "friday-flowers", name: "Weekly Friday Flowers (per visit)", price: 8, category: "Flowers" },
  { id: "quran-booklet", name: "Quran Recitation Booklet (Yaseen/Tabarak set)", price: 6, category: "Prayer" },
  { id: "candles", name: "Memorial Candles (set of 6)", price: 9, category: "Prayer" },
];

/* ── Next-of-kin relation options ─────────────────────────────────────── */
export const RELATIONS = ["Spouse", "Child", "Parent", "Sibling", "Other relative"];

/* ── Worker specialty / service-provider type ─────────────────────────── */
export const SERVICE_PROVIDER_TYPES = [
  "General Volunteer",
  "Ambulance & Transport",
  "Florist",
  "Mason / Construction",
  "Kafan & Shroud Provider",
  "Janazah Coordinator",
];

/* ── Emergency transport: real Pakistani emergency lines ──────────────── */
export const EMERGENCY_NUMBERS = [
  { label: "Edhi Ambulance", number: "115" },
  { label: "Rescue 1122", number: "1122" },
];

export function addOnsTotalOf({ construction = [], kafan, qabarChadar, products = [] } = {}) {
  const constructionSum = construction.reduce((sum, id) => {
    const opt = CONSTRUCTION_OPTIONS.find((o) => o.id === id);
    return sum + (opt ? opt.price : 0);
  }, 0);
  const kafanPrice = KAFAN_OPTIONS.find((o) => o.id === kafan)?.price || 0;
  const chadarPrice = QABAR_CHADAR_OPTIONS.find((o) => o.id === qabarChadar)?.price || 0;
  const productsSum = products.reduce((sum, p) => {
    const item = MEMORIAL_PRODUCTS.find((m) => m.id === p.id);
    return sum + (item ? item.price * (p.qty || 0) : 0);
  }, 0);
  return constructionSum + kafanPrice + chadarPrice + productsSum;
}

export const JOB_STATUS = {
  open: { label: "Open", tone: "gold" },
  assigned: { label: "In Progress", tone: "emerald" },
  completed: { label: "Completed", tone: "slate" },
  expired: { label: "Due Date Passed", tone: "red" },
};

export const DEMO_CREDENTIALS = [
  { role: "admin", email: "admin@ex-alertbook.com", password: "admin123" },
  { role: "user", email: "user@ex-alertbook.com", password: "user123" },
  { role: "worker", email: "worker@ex-alertbook.com", password: "worker123" },
];

export function ratingOf(worker) {
  const entries = [
    ...(worker.ratings || []).map((r) => r.stars),
    ...Array(worker.penalties || 0).fill(1), // each blacklist strike counts as a 1-star
  ];
  if (entries.length === 0) return null;
  return {
    avg: entries.reduce((a, b) => a + b, 0) / entries.length,
    count: entries.length,
  };
}

function svgPhoto(label) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='480' height='320'><rect width='480' height='320' fill='#DCEDE9'/><rect y='225' width='480' height='95' fill='#7FA88F'/><rect x='190' y='95' width='100' height='145' rx='50' fill='#E8E4DA'/><path d='M240 120c-11 13-16 22-16 31a16 16 0 0 0 32 0c0-9-5-18-16-31z' fill='#D4AF37'/><text x='240' y='295' font-family='Georgia,serif' font-size='17' fill='#06211E' text-anchor='middle'>${label}</text></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

function dateStr(ts) {
  return new Date(ts).toISOString().slice(0, 10);
}

function buildSeed() {
  const now = Date.now();
  const day = 86400000;
  return {
    accounts: [
      {
        id: "a1",
        role: "admin",
        name: "Mazhar Ali",
        email: "admin@ex-alertbook.com",
        password: "admin123",
        city: "Karachi",
        country: "Pakistan",
        phone: "+92 300 5550101",
        bio: "Platform administrator",
        joined: now - 220 * day,
        verified: true,
        balance: 0,
      },
      {
        id: "u1",
        role: "user",
        name: "Ayesha Rahman",
        email: "user@ex-alertbook.com",
        password: "user123",
        city: "Manchester",
        country: "United Kingdom",
        phone: "+44 7700 900123",
        bio: "Arranging care for my father's resting place in Karachi.",
        joined: now - 90 * day,
        verified: true,
        balance: 500,
      },
      {
        id: "w1",
        role: "worker",
        name: "Bilal Hussain",
        email: "worker@ex-alertbook.com",
        password: "worker123",
        city: "Karachi",
        country: "Pakistan",
        phone: "+92 321 5550188",
        bio: "Volunteer caretaker, 4 years of cemetery restoration experience.",
        skills: ["Grave restoration", "Stone polishing", "Janaza coordination"],
        joined: now - 150 * day,
        verified: true,
        acceptedTermsAt: now - 150 * day,
        balance: 150,
        blacklisted: false,
        penalties: 0,
        ratings: [{ jobId: "past-1", stars: 5 }, { jobId: "past-2", stars: 4 }],
        profileSubmitted: true,
        dob: "1988-04-12",
        fatherName: "Ghulam Hussain",
        address: "House 42, Block C, Gulshan-e-Iqbal, Karachi",
        cnicFront: svgPhoto("CNIC — Front"),
        cnicBack: svgPhoto("CNIC — Back"),
        introVideo: null,
        serviceType: "Mason / Construction",
        serviceDescription:
          "Grave restoration, stone polishing, and marble/brick covering work across Karachi cemeteries.",
      },
      {
        id: "u2",
        role: "user",
        name: "Omar Siddiqui",
        email: "omar.s@example.com",
        password: "demo123",
        city: "Houston",
        country: "United States",
        phone: "+1 713 555 0144",
        bio: "Organizing my grandmother's kull ceremony from abroad.",
        joined: now - 60 * day,
        verified: true,
        balance: 400,
      },
      {
        id: "u3",
        role: "user",
        name: "Fatima Al-Zahra",
        email: "fatima.z@example.com",
        password: "demo123",
        city: "Dubai",
        country: "United Arab Emirates",
        phone: "+971 50 555 0177",
        bio: "Annual khatam arrangements for my mother.",
        joined: now - 200 * day,
        verified: false,
        balance: 200,
      },
      {
        id: "w2",
        role: "worker",
        name: "Imran Shah",
        email: "imran.w@example.com",
        password: "demo123",
        city: "Lahore",
        country: "Pakistan",
        phone: "+92 333 5550122",
        bio: "Volunteer, specializes in floral tributes and food distribution.",
        skills: ["Floral tributes", "Khatam catering", "Photography"],
        joined: now - 110 * day,
        verified: true,
        acceptedTermsAt: now - 110 * day,
        balance: 260, // includes j3 payout of $170 ($200 minus 15% fee)
        blacklisted: false,
        penalties: 0,
        ratings: [{ jobId: "j3", stars: 5 }],
        profileSubmitted: true,
        dob: "1992-09-03",
        fatherName: "Abdul Shah",
        address: "Street 8, Model Town, Lahore",
        cnicFront: svgPhoto("CNIC — Front"),
        cnicBack: svgPhoto("CNIC — Back"),
        introVideo: null,
        serviceType: "Florist",
        serviceDescription:
          "Floral tributes, wreaths, and khatam catering arrangements in Lahore.",
      },
      {
        id: "w3",
        role: "worker",
        name: "Sana Malik",
        email: "sana.w@example.com",
        password: "demo123",
        city: "Islamabad",
        country: "Pakistan",
        phone: "+92 345 5550166",
        bio: "New volunteer, background in event coordination.",
        skills: ["Event coordination", "Live streaming"],
        joined: now - 20 * day,
        verified: false,
        acceptedTermsAt: null,
        balance: 0,
        blacklisted: false,
        penalties: 0,
        ratings: [],
        profileSubmitted: false,
        dob: "",
        fatherName: "",
        address: "",
        cnicFront: null,
        cnicBack: null,
        introVideo: null,
        serviceType: "",
        serviceDescription: "",
      },
    ],
    jobs: [
      {
        id: "j1",
        userId: "u1",
        service: "Grave Care & Restoration",
        cemetery: "Garden City Cemetery",
        city: "Karachi",
        date: dateStr(now + 9 * day),
        deadline: dateStr(now + 12 * day),
        budget: 120,
        notes:
          "Full deep clean and stone polish before my father's death anniversary. Please send before/after photos.",
        status: "open",
        createdAt: now - 2 * day,
        acceptedAt: null,
        completedAt: null,
        workerId: null,
        rating: null,
        overdueProcessed: false,
        photos: [],
        requests: [
          {
            workerId: "w2",
            message:
              "Assalamu alaikum. I have restored 30+ graves in Garden City Cemetery and can complete this with full photo proof.",
            ts: now - day,
            status: "pending",
          },
        ],
      },
      {
        id: "j2",
        userId: "u2",
        service: "Kull Ceremony",
        cemetery: "Eternal Rest Memorial Park",
        city: "Lahore",
        date: dateStr(now + 4 * day),
        deadline: dateStr(now + 6 * day),
        budget: 350,
        notes:
          "Kull ceremony for my grandmother — arrange prayers, food for 40 guests, and livestream for family in the US.",
        status: "assigned",
        createdAt: now - 6 * day,
        acceptedAt: now - 5 * day,
        completedAt: null,
        workerId: "w1",
        rating: null,
        overdueProcessed: false,
        photos: [],
        requests: [
          {
            workerId: "w1",
            message:
              "I can arrange the full kull ceremony including catering and a stable livestream setup.",
            ts: now - 5 * day,
            status: "approved",
          },
          {
            workerId: "w3",
            message: "Available on this date, happy to coordinate.",
            ts: now - 5 * day,
            status: "declined",
          },
        ],
      },
      {
        id: "j3",
        userId: "u3",
        service: "Khatam — Food & Prayers",
        cemetery: "Hillside Graveyard",
        city: "Islamabad",
        date: dateStr(now - 12 * day),
        deadline: dateStr(now - 11 * day),
        budget: 200,
        notes: "Annual khatam with Quran recitation and food for 25 people.",
        status: "completed",
        createdAt: now - 20 * day,
        acceptedAt: now - 18 * day,
        completedAt: now - 12 * day,
        workerId: "w2",
        rating: 5,
        overdueProcessed: false,
        photos: [
          {
            id: "p1",
            dataUrl: svgPhoto("Khatam completed — verified"),
            caption: "Khatam gathering completed, food distributed",
            ts: now - 12 * day,
            workerId: "w2",
          },
        ],
        requests: [
          {
            workerId: "w2",
            message: "I coordinate khatam gatherings every week in Islamabad.",
            ts: now - 18 * day,
            status: "approved",
          },
        ],
      },
    ],
    messages: [
      {
        id: "m1",
        jobId: "j2",
        senderId: "u2",
        text: "Salaam Bilal, thank you for taking this on. Can the livestream start 15 minutes before the prayers?",
        ts: now - 4 * day,
      },
      {
        id: "m2",
        jobId: "j2",
        senderId: "w1",
        text: "Wa alaikum assalam. Of course — I will share the private stream link here an hour before we begin.",
        ts: now - 4 * day + 3600000,
      },
      {
        id: "m3",
        jobId: "j2",
        senderId: "u2",
        text: "Perfect. My family in Houston and Chicago will both join. JazakAllah khair.",
        ts: now - 3 * day,
      },
    ],
    complaints: [
      {
        id: "c1",
        jobId: "j3",
        fromId: "u3",
        text: "The khatam went well overall, but the food was served 40 minutes later than the agreed time. Sharing for the record.",
        ts: now - 11 * day,
        status: "open",
      },
    ],
    platform: {
      escrow: 470, // j1 (120) + j2 (350) held
      fines: 0,
      commission: 30, // 15% of the completed j3 ($200)
    },
    transportRequests: [
      {
        id: "tr1",
        userId: "u2",
        pickup: "services-hospital-lhr",
        drop: "eternal-rest",
        contactPhone: "+1 713 555 0144",
        notes: "Transfer after passing at the hospital, family arriving within the hour.",
        distanceKm: 6.4,
        etaMin: 10,
        status: "acknowledged",
        createdAt: now - 6 * day,
      },
    ],
  };
}

function endOfDay(dateString) {
  return new Date(`${dateString}T23:59:59`).getTime();
}

/*
 * Deadline sweep (idempotent):
 * - open jobs past deadline → expired, budget refunded from escrow
 * - assigned jobs past deadline → worker blacklisted + 1-star penalty
 */
function sweep(s) {
  const now = Date.now();
  let accounts = s.accounts;
  const platform = { ...s.platform };
  let changed = false;

  const jobs = s.jobs.map((j) => {
    if (!j.deadline) return j;
    if (j.status === "open" && now > endOfDay(j.deadline)) {
      changed = true;
      const refund = j.budget + (j.addOnsTotal || 0);
      platform.escrow -= refund;
      accounts = accounts.map((a) =>
        a.id === j.userId ? { ...a, balance: a.balance + refund } : a
      );
      return { ...j, status: "expired" };
    }
    if (j.status === "assigned" && now > endOfDay(j.deadline) && !j.overdueProcessed) {
      changed = true;
      accounts = accounts.map((a) =>
        a.id === j.workerId
          ? { ...a, blacklisted: true, penalties: (a.penalties || 0) + 1 }
          : a
      );
      return { ...j, overdueProcessed: true };
    }
    return j;
  });

  return changed ? { ...s, accounts, jobs, platform } : s;
}

const StoreCtx = createContext(null);

export function useStore() {
  return useContext(StoreCtx);
}

let idCounter = 0;
function uid(prefix) {
  idCounter += 1;
  return `${prefix}${Date.now().toString(36)}${idCounter}`;
}

export function StoreProvider({ children }) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(STORE_KEY);
      if (raw) return sweep(JSON.parse(raw));
    } catch {
      /* corrupted store — reseed */
    }
    return sweep(buildSeed());
  });

  const [session, setSession] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem(SESSION_KEY));
    } catch {
      return null;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch {
      /* quota exceeded — keep in-memory state */
    }
  }, [state]);

  useEffect(() => {
    if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    else localStorage.removeItem(SESSION_KEY);
  }, [session]);

  /* Sync store across open tabs so user/worker/admin windows stay live */
  useEffect(() => {
    function onStorage(e) {
      if (e.key === STORE_KEY && e.newValue) {
        try {
          setState(JSON.parse(e.newValue));
        } catch {
          /* ignore malformed cross-tab payload */
        }
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  /* Re-run the deadline sweep once a minute so expiry happens live */
  useEffect(() => {
    const t = setInterval(() => setState((s) => sweep(s)), 60000);
    return () => clearInterval(t);
  }, []);

  const value = useMemo(() => {
    const currentUser =
      session && state.accounts.find((a) => a.id === session.id);

    return {
      accounts: state.accounts,
      jobs: state.jobs,
      messages: state.messages,
      complaints: state.complaints,
      platform: state.platform,
      transportRequests: state.transportRequests,
      currentUser: currentUser || null,

      login(email, password) {
        const account = state.accounts.find(
          (a) =>
            a.email.toLowerCase() === email.trim().toLowerCase() &&
            a.password === password
        );
        if (!account) return { ok: false, error: "Invalid email or password." };
        setSession({ id: account.id });
        return { ok: true, account };
      },

      signup({ name, email, password, role, city, country }) {
        const exists = state.accounts.some(
          (a) => a.email.toLowerCase() === email.trim().toLowerCase()
        );
        if (exists)
          return { ok: false, error: "An account with this email already exists." };
        const account = {
          id: uid("acc"),
          role,
          name: name.trim(),
          email: email.trim(),
          password,
          city: city.trim(),
          country: country.trim(),
          phone: "",
          bio: "",
          joined: Date.now(),
          verified: false,
          balance: 0,
          ...(role === "worker"
            ? {
                skills: [],
                blacklisted: false,
                penalties: 0,
                ratings: [],
                acceptedTermsAt: null,
                profileSubmitted: false,
                dob: "",
                fatherName: "",
                address: "",
                cnicFront: null,
                cnicBack: null,
                introVideo: null,
                serviceType: "",
                serviceDescription: "",
              }
            : {}),
        };
        setState((s) => ({ ...s, accounts: [...s.accounts, account] }));
        setSession({ id: account.id });
        return { ok: true, account };
      },

      logout() {
        setSession(null);
      },

      /* Demo top-up: real payments arrive with the backend */
      addFunds(accountId, amountUsd) {
        setState((s) => ({
          ...s,
          accounts: s.accounts.map((a) =>
            a.id === accountId ? { ...a, balance: a.balance + amountUsd } : a
          ),
        }));
      },

      postJob(userId, data) {
        const budget = Number(data.budget) || 0;
        const user = state.accounts.find((a) => a.id === userId);
        if (budget <= 0)
          return { ok: false, error: "Please set a budget for this job." };
        if (!data.consent)
          return {
            ok: false,
            error:
              "Please confirm the consent checkbox to collect and store these details.",
          };
        const addOnsTotal = addOnsTotalOf(data);
        const total = budget + addOnsTotal;
        if (user.balance < total)
          return {
            ok: false,
            error: `Insufficient balance. This job needs $${total} held in escrow (budget $${budget} + add-ons $${addOnsTotal}), but your balance is $${user.balance}. Please add funds first.`,
          };
        const job = {
          id: uid("job"),
          userId,
          ...data,
          budget,
          addOnsTotal,
          status: "open",
          createdAt: Date.now(),
          acceptedAt: null,
          completedAt: null,
          workerId: null,
          rating: null,
          overdueProcessed: false,
          photos: [],
          requests: [],
        };
        setState((s) => ({
          ...s,
          jobs: [job, ...s.jobs],
          accounts: s.accounts.map((a) =>
            a.id === userId ? { ...a, balance: a.balance - total } : a
          ),
          platform: { ...s.platform, escrow: s.platform.escrow + total },
        }));
        return { ok: true, job };
      },

      requestJob(jobId, workerId, message) {
        setState((s) => ({
          ...s,
          jobs: s.jobs.map((j) =>
            j.id === jobId && !j.requests.some((r) => r.workerId === workerId)
              ? {
                  ...j,
                  requests: [
                    ...j.requests,
                    { workerId, message, ts: Date.now(), status: "pending" },
                  ],
                }
              : j
          ),
        }));
      },

      approveRequest(jobId, workerId) {
        setState((s) => ({
          ...s,
          jobs: s.jobs.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  status: "assigned",
                  workerId,
                  acceptedAt: Date.now(),
                  requests: j.requests.map((r) => ({
                    ...r,
                    status: r.workerId === workerId ? "approved" : "declined",
                  })),
                }
              : j
          ),
        }));
      },

      declineRequest(jobId, workerId) {
        setState((s) => ({
          ...s,
          jobs: s.jobs.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  requests: j.requests.map((r) =>
                    r.workerId === workerId ? { ...r, status: "declined" } : r
                  ),
                }
              : j
          ),
        }));
      },

      /*
       * Completion releases escrow: the worker receives the budget minus
       * the platform's service fee; the fee lands in platform commission.
       */
      completeJob(jobId) {
        setState((s) => {
          const job = s.jobs.find((j) => j.id === jobId);
          if (!job || job.status !== "assigned") return s;
          const fee = commissionOf(job.budget);
          const held = job.budget + (job.addOnsTotal || 0);
          return {
            ...s,
            jobs: s.jobs.map((j) =>
              j.id === jobId
                ? { ...j, status: "completed", completedAt: Date.now() }
                : j
            ),
            accounts: s.accounts.map((a) =>
              a.id === job.workerId
                ? { ...a, balance: a.balance + (job.budget - fee) }
                : a
            ),
            platform: {
              ...s.platform,
              escrow: s.platform.escrow - held,
              commission: s.platform.commission + fee,
            },
          };
        });
      },

      rateWorker(jobId, stars) {
        setState((s) => {
          const job = s.jobs.find((j) => j.id === jobId);
          if (!job || !job.workerId || job.rating) return s;
          return {
            ...s,
            jobs: s.jobs.map((j) => (j.id === jobId ? { ...j, rating: stars } : j)),
            accounts: s.accounts.map((a) =>
              a.id === job.workerId
                ? { ...a, ratings: [...(a.ratings || []), { jobId, stars }] }
                : a
            ),
          };
        });
      },

      /* Blacklisted workers pay a ₨5,000 fine from balance to unlock */
      payFine(workerId) {
        const worker = state.accounts.find((a) => a.id === workerId);
        if (!worker?.blacklisted)
          return { ok: false, error: "This account is not blacklisted." };
        if (worker.balance < FINE_USD)
          return {
            ok: false,
            error: `Insufficient balance. The fine is ₨${FINE_PKR.toLocaleString()} (≈ $${FINE_USD}), but your balance is $${worker.balance}. Please add funds first.`,
          };
        setState((s) => ({
          ...s,
          accounts: s.accounts.map((a) =>
            a.id === workerId
              ? { ...a, balance: a.balance - FINE_USD, blacklisted: false }
              : a
          ),
          platform: { ...s.platform, fines: s.platform.fines + FINE_USD },
        }));
        return { ok: true };
      },

      fileComplaint(jobId, fromId, text) {
        setState((s) => ({
          ...s,
          complaints: [
            {
              id: uid("cmp"),
              jobId,
              fromId,
              text,
              ts: Date.now(),
              status: "open",
            },
            ...s.complaints,
          ],
        }));
      },

      resolveComplaint(complaintId) {
        setState((s) => ({
          ...s,
          complaints: s.complaints.map((c) =>
            c.id === complaintId ? { ...c, status: "resolved" } : c
          ),
        }));
      },

      removePhoto(jobId, photoId) {
        setState((s) => ({
          ...s,
          jobs: s.jobs.map((j) =>
            j.id === jobId
              ? { ...j, photos: j.photos.filter((p) => p.id !== photoId) }
              : j
          ),
        }));
      },

      addPhoto(jobId, workerId, dataUrl, caption) {
        setState((s) => ({
          ...s,
          jobs: s.jobs.map((j) =>
            j.id === jobId
              ? {
                  ...j,
                  photos: [
                    ...j.photos,
                    { id: uid("ph"), dataUrl, caption, ts: Date.now(), workerId },
                  ],
                }
              : j
          ),
        }));
      },

      /* Chat is closed once a job is completed — its log stays archived for admin */
      sendMessage(jobId, senderId, text) {
        const job = state.jobs.find((j) => j.id === jobId);
        if (!job || job.status === "completed") return null;
        const msg = { id: uid("msg"), jobId, senderId, text, ts: Date.now() };
        setState((s) => ({ ...s, messages: [...s.messages, msg] }));
        return msg;
      },

      updateProfile(accountId, fields) {
        setState((s) => ({
          ...s,
          accounts: s.accounts.map((a) =>
            a.id === accountId ? { ...a, ...fields, profileSubmitted: true } : a
          ),
        }));
      },

      toggleVerified(accountId) {
        setState((s) => ({
          ...s,
          accounts: s.accounts.map((a) =>
            a.id === accountId ? { ...a, verified: !a.verified } : a
          ),
        }));
      },

      /*
       * Emergency transport is a free logging/coordination feature — no
       * escrow, no payment. Families call 115/1122 directly; this just
       * gives the admin team a record of who needs a transfer, where.
       */
      logTransportRequest(userId, data) {
        const record = {
          id: uid("tr"),
          userId,
          ...data,
          status: "logged",
          createdAt: Date.now(),
        };
        setState((s) => ({
          ...s,
          transportRequests: [record, ...s.transportRequests],
        }));
        return { ok: true, record };
      },

      updateTransportStatus(id, status) {
        setState((s) => ({
          ...s,
          transportRequests: s.transportRequests.map((t) =>
            t.id === id ? { ...t, status } : t
          ),
        }));
      },
    };
  }, [state, session]);

  return <StoreCtx.Provider value={value}>{children}</StoreCtx.Provider>;
}
