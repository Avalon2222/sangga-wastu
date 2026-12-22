import type { Lang } from "./types.ts";

const locale = (lang: Lang) => (lang === "id" ? "id-ID" : "en-US");

export function number(value: number, lang: Lang = "id", digits = 0): string {
  return value.toLocaleString(locale(lang), { maximumFractionDigits: digits, minimumFractionDigits: 0 });
}

/** Rupiah penuh: Rp1.250.000. */
export function rupiah(value: number, lang: Lang = "id"): string {
  return `Rp${number(Math.round(value), lang)}`;
}

/** Rupiah ringkas untuk angka besar: Rp850 juta, Rp1,25 miliar. */
export function rupiahShort(value: number, lang: Lang = "id"): string {
  const abs = Math.abs(value);
  if (abs >= 1e9) return `Rp${number(value / 1e9, lang, 2)} ${lang === "id" ? "miliar" : "billion"}`;
  if (abs >= 1e6) return `Rp${number(value / 1e6, lang, abs >= 1e8 ? 0 : 1)} ${lang === "id" ? "juta" : "million"}`;
  return rupiah(value, lang);
}

export function percent(value: number, lang: Lang = "id", digits = 0): string {
  return `${number(value, lang, digits)}%`;
}

export function weeksLabel(weeks: number, lang: Lang = "id"): string {
  if (lang === "id") return `${weeks} minggu`;
  return `${weeks} ${weeks === 1 ? "week" : "weeks"}`;
}

/** Durasi dalam bulan, dibulatkan ke setengah bulan terdekat. */
export function monthsLabel(weeks: number, lang: Lang = "id"): string {
  const months = Math.max(0.5, Math.round((weeks / 4.345) * 2) / 2);
  if (lang === "id") return `± ${number(months, lang, 1)} bulan`;
  return `≈ ${number(months, lang, 1)} ${months === 1 ? "month" : "months"}`;
}

const monthsId = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agu", "Sep", "Okt", "Nov", "Des"];
const monthsEn = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** Tanggal ISO (2026-12-21) menjadi "21 Des 2026". */
export function shortDate(iso: string, lang: Lang = "id"): string {
  const [year, month, day] = iso.split("-").map(Number) as [number, number, number];
  const name = (lang === "id" ? monthsId : monthsEn)[month - 1]!;
  return lang === "id" ? `${day} ${name} ${year}` : `${name} ${day}, ${year}`;
}

/** Tanggal ISO ditambah sejumlah hari, tanpa terpengaruh zona waktu. */
export function addDays(iso: string, days: number): string {
  const [year, month, day] = iso.split("-").map(Number) as [number, number, number];
  const date = new Date(Date.UTC(year, month - 1, day + days));
  return date.toISOString().slice(0, 10);
}
