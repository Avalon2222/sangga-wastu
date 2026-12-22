import type { Text } from "./types.ts";

export type Milestone = { name: Text; week: number };
export type Payment = { name: Text; share: number; atProgress: number };
export type LogEntry = { week: number; title: Text; body: Text; tone: "good" | "info" | "warn" };

export type Tracked = {
  code: string;
  projectId: string;
  name: string;
  place: string;
  client: Text;
  contract: number;
  /** Senin minggu pertama, format ISO. */
  start: string;
  weeks: number;
  /** Minggu berjalan saat data contoh ini dibuat. */
  now: number;
  /** Selisih realisasi terhadap rencana (poin persen) pada minggu tertentu. Di antaranya diinterpolasi. */
  drift: [week: number, points: number][];
  manager: string;
  site: string;
  crew: number;
  safeDays: number;
  rainDays: number;
  milestones: Milestone[];
  payments: Payment[];
  log: LogEntry[];
  next: Text[];
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Rencana progres kumulatif (0–100) mengikuti kurva S: lambat di awal, cepat di tengah, melandai di akhir. */
export function planned(week: number, weeks: number): number {
  const t = clamp(week / weeks, 0, 1);
  return Math.round(t * t * (3 - 2 * t) * 1000) / 10;
}

function driftAt(week: number, drift: Tracked["drift"]): number {
  if (!drift.length) return 0;
  let before: [number, number] = [0, 0];
  for (const point of drift) {
    if (week <= point[0]) {
      const span = point[0] - before[0] || 1;
      return before[1] + ((point[1] - before[1]) * (week - before[0])) / span;
    }
    before = point;
  }
  return before[1];
}

/** Realisasi progres kumulatif sampai minggu tertentu. */
export function actual(week: number, project: Tracked): number {
  const value = planned(week, project.weeks) + driftAt(week, project.drift);
  return Math.round(clamp(value, 0, 100) * 10) / 10;
}

export type Health = "ahead" | "on-track" | "watch";

export type Snapshot = {
  week: number;
  plan: number;
  real: number;
  gap: number;
  health: Health;
  /** Perkiraan minggu selesai: jadwal digeser sejauh selisih waktu antara rencana dan realisasi saat ini. */
  forecast: number;
  series: { week: number; plan: number; real: number | null }[];
  milestones: (Milestone & { state: "done" | "now" | "next" })[];
  payments: (Payment & { amount: number; state: "paid" | "due" | "later" })[];
  paid: number;
};

export function snapshot(project: Tracked): Snapshot {
  const week = clamp(project.now, 0, project.weeks);
  const plan = planned(week, project.weeks);
  const real = actual(week, project);
  const gap = Math.round((real - plan) * 10) / 10;
  const health: Health = gap >= 1.5 ? "ahead" : gap <= -2 ? "watch" : "on-track";

  // Minggu saat rencana mencapai realisasi sekarang, dibandingkan dengan minggu berjalan.
  let reach = 0;
  while (reach < project.weeks && planned(reach, project.weeks) < real) reach += 0.25;
  const forecast = clamp(Math.round(project.weeks - (reach - week)), week, project.weeks + 26);

  const series = Array.from({ length: project.weeks + 1 }, (_, index) => ({
    week: index,
    plan: planned(index, project.weeks),
    real: index <= week ? actual(index, project) : null,
  }));

  let nowTaken = false;
  const milestones = project.milestones.map((item) => {
    if (item.week <= week) return { ...item, state: "done" as const };
    if (!nowTaken) {
      nowTaken = true;
      return { ...item, state: "now" as const };
    }
    return { ...item, state: "next" as const };
  });

  let dueTaken = false;
  const payments = project.payments.map((item) => {
    const amount = Math.round((project.contract * item.share) / 100 / 100_000) * 100_000;
    if (real >= item.atProgress) return { ...item, amount, state: "paid" as const };
    if (!dueTaken) {
      dueTaken = true;
      return { ...item, amount, state: "due" as const };
    }
    return { ...item, amount, state: "later" as const };
  });
  const paid = payments.filter((item) => item.state === "paid").reduce((sum, item) => sum + item.share, 0);

  return { week, plan, real, gap, health, forecast, series, milestones, payments, paid };
}

/** Kode pantau ditulis bebas oleh pengunjung: "sw 2417", "SW-2417", "sw2417". */
export function readCode(text: string): string | null {
  const match = text.toUpperCase().match(/\bSW[\s-]?(\d{4})\b/);
  return match ? `SW-${match[1]}` : null;
}
