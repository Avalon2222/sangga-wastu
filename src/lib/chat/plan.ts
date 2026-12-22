import { addonCost, addons, areaForBudget, estimate, gradeInfo, grades, kindInfo, kinds, normalize, regionIds, regions } from "../estimate.ts";
import type { AddonId, EstimateInput, Grade, Kind, RegionId } from "../estimate.ts";
import { monthsLabel, number, rupiah, rupiahShort, weeksLabel } from "../format.ts";
import { snapshot } from "../track.ts";
import type { Tracked } from "../track.ts";
import type { Lang } from "../types.ts";

/** Kebutuhan yang terbaca dari obrolan. Bagian yang belum disebut dibiarkan kosong. */
export type Brief = { kind?: Kind; area?: number; floors?: number; grade?: Grade; region?: RegionId; budget?: number };

export type Card = {
  title: string;
  headline: string;
  lines: string[];
  /** 0–100, hanya untuk kartu progres proyek. */
  meter?: number;
  action: { type: "estimate"; input: EstimateInput } | { type: "track"; code: string };
};

/** Cocok sebagai kata utuh, termasuk dengan akhiran -nya, -kah, -lah. */
const has = (text: string, pattern: string) => new RegExp(`(^|[^a-z0-9])(${pattern})(nya|kah|lah)?(?![a-z])`, "i").test(text);

const kindWords: [Kind, string][] = [
  ["renovasi", "renovasi|renov|renovation|renovate|perluasan|rombak|tambah lantai|extension|perbaikan"],
  ["interior", "interior|fit[- ]?out|furnitur|furniture|kitchen set"],
  ["gudang", "gudang|warehouse|pabrik|factory|workshop|industri|industrial"],
  ["kantor", "kantor|office|gedung|menara|tower|hotel"],
  ["ruko", "ruko|shophouse|toko|kafe|cafe|klinik|clinic|retail|restoran|restaurant|kos|kost"],
  ["rumah", "rumah|house|home|hunian|vila|villa"],
];

export function readKind(text: string): Kind | undefined {
  return kindWords.find(([, words]) => has(text, words))?.[0];
}

const numberWords: Record<string, number> = { satu: 1, dua: 2, tiga: 3, empat: 4, lima: 5, enam: 6, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, single: 1 };
const toNumber = (raw: string) => numberWords[raw.toLowerCase()] ?? Number(raw);

/** "1.250" dan "1,250" dibaca seribu dua ratus lima puluh, "7,5" dibaca tujuh setengah. */
function parseAmount(raw: string): number {
  const text = raw.trim();
  if (/^\d{1,3}([.,]\d{3})+$/.test(text)) return Number(text.replace(/[.,]/g, ""));
  return Number(text.replace(",", "."));
}

export function readArea(text: string): number | undefined {
  // "6 x 15", "6 x 15 meter", "6m x 15m", "6 by 15 metres", "6 kali 15".
  const lot = text.match(/(\d{1,3})\s*(?:m|meter|metres?|meters)?\s*(?:x|×|by|kali)\s*(\d{1,3})(?![\d.,]|\s*(?:%|persen|percent|jam|hari|minggu|bulan|tahun|lantai|kamar|orang))/i);
  const square = text.match(/(\d[\d.,]*)\s*(?:m2|m²|m\^2|meter persegi|meter2|sqm|sq\.? ?m|square met(?:er|re)s?)(?![a-z])/i);
  const plain = text.match(/(\d[\d.,]*)\s*(?:meter|metres?|meters)(?![a-z0-9])/i);
  const typed = text.match(/(?:luas(?:nya)?|tipe|type|ukuran)\s*(?:bangunan\s*)?(\d{2,5})(?![\d.,]*\s*(?:juta|jt|miliar|milyar|lantai))/i);
  // Angka bersatuan yang sebenarnya sisi kedua dari "panjang x lebar" tidak dibaca sebagai luas.
  const inLot = (match: RegExpMatchArray | null) => Boolean(match && lot && match.index! >= lot.index! && match.index! < lot.index! + lot[0].length);
  const value =
    square && !inLot(square)
      ? parseAmount(square[1]!)
      : typed
        ? Number(typed[1])
        : lot
          ? Number(lot[1]) * Number(lot[2])
          : plain
            ? parseAmount(plain[1]!)
            : NaN;
  return Number.isFinite(value) && value >= 10 && value <= 50_000 ? Math.round(value) : undefined;
}

export function readFloors(text: string): number | undefined {
  const words = Object.keys(numberWords).join("|");
  const match = text.match(new RegExp(`(?:^|[^\\d.,a-z])(\\d{1,2}|${words})[\\s-]*(?:lantai|lt|tingkat|storey|storeys|story|stories|floors?)(?![a-z])`, "i"));
  if (match) {
    const floors = toNumber(match[1]!);
    return floors >= 1 && floors <= 12 ? floors : undefined;
  }
  if (has(text, "bertingkat|tingkat")) return 2;
  return undefined;
}

export function readGrade(text: string): Grade | undefined {
  if (has(text, "premium|mewah|luxury|high[- ]end|terbaik")) return "premium";
  if (has(text, "menengah|mid|medium|mid[- ]range|sedang")) return "menengah";
  if (has(text, "standar|standard|sederhana|ekonomis|hemat|basic|murah")) return "standar";
  return undefined;
}

const regionWords: [RegionId, string][] = [
  ["bandung", "bandung|cimahi|lembang|sumedang"],
  ["jateng", "semarang|yogya|yogyakarta|jogja|solo|surakarta|magelang|sleman"],
  ["surabaya", "surabaya|sidoarjo|gresik|malang"],
  ["bali", "bali|denpasar|canggu|ubud|seminyak|jimbaran"],
  ["luar-jawa", "medan|makassar|balikpapan|palembang|pekanbaru|batam|samarinda|manado|pontianak|banjarmasin|luar jawa|outside java|ikn|nusantara"],
  ["jabodetabek", "jakarta|jabodetabek|bogor|depok|tangerang|bekasi|bsd|bintaro|serpong|cikarang|karawang|cibubur"],
];

export function readRegion(text: string): RegionId | undefined {
  return regionWords.find(([, words]) => has(text, words))?.[0];
}

export function readBudget(text: string): number | undefined {
  const cue = has(text, "budget|bujet|anggaran|dana|modal|biaya|uang|rp\\.?");
  const match = text.match(/(\d[\d.,]*)\s*(miliar|milyar|billion|bn|juta|jt|million|mio|m)(?![a-z0-9²\^])/i);
  if (!match) return undefined;
  const unit = match[2]!.toLowerCase();
  // "m" sendirian bisa berarti meter, jadi hanya dianggap miliar kalau ada kata anggaran di dekatnya.
  if (unit === "m" && !cue) return undefined;
  const scale = /^(juta|jt|million|mio)$/.test(unit) ? 1e6 : 1e9;
  const value = parseAmount(match[1]!) * scale;
  // Harga satuan ("7 juta per meter") bukan anggaran.
  if (new RegExp(`${match[0]}\\s*(/|per)\\s*(m|meter)`, "i").test(text)) return undefined;
  return value >= 20e6 && value <= 500e9 ? value : undefined;
}

export function readBrief(text: string): Brief {
  const brief: Brief = {};
  const kind = readKind(text);
  const area = readArea(text);
  const floors = readFloors(text);
  const grade = readGrade(text);
  const region = readRegion(text);
  const budget = readBudget(text);
  if (kind) brief.kind = kind;
  if (area) brief.area = area;
  if (floors) brief.floors = floors;
  if (grade) brief.grade = grade;
  if (region) brief.region = region;
  if (budget) brief.budget = budget;
  return brief;
}

/** Rapikan keluaran model bahasa: nilai di luar rentang dibuang, bukan dipaksakan. */
export function cleanBrief(raw: unknown): Brief {
  const brief: Brief = {};
  if (!raw || typeof raw !== "object") return brief;
  const data = raw as Record<string, unknown>;
  if (kinds.includes(data.kind as Kind)) brief.kind = data.kind as Kind;
  const area = Number(data.area);
  if (Number.isFinite(area) && area >= 10 && area <= 50_000) brief.area = Math.round(area);
  const floors = Number(data.floors);
  if (Number.isInteger(floors) && floors >= 1 && floors <= 12) brief.floors = floors;
  if (grades.includes(data.grade as Grade)) brief.grade = data.grade as Grade;
  if (regionIds.includes(data.region as RegionId)) brief.region = data.region as RegionId;
  return brief;
}

export type ReadyBrief = Brief & { kind: Kind; area: number };
export const isReady = (brief: Brief): brief is ReadyBrief => Boolean(brief.kind && brief.area);

export function estimateCard(brief: ReadyBrief, lang: Lang): Card {
  const id = lang === "id";
  const input = normalize({ kind: brief.kind, area: brief.area, floors: brief.floors ?? (brief.kind === "rumah" && brief.area > 120 ? 2 : 1), grade: brief.grade, region: brief.region, addons: [] });
  const result = estimate(input);
  const region = regions.find((item) => item.id === input.region)!;
  const floors = kindInfo[input.kind].maxFloors > 1 ? `, ${input.floors} ${id ? "lantai" : input.floors === 1 ? "storey" : "storeys"}` : "";
  const lines = [
    `${id ? "Spesifikasi" : "Specification"}: ${gradeInfo[input.grade].name[lang]} · ${region.name[lang]}`,
    `${id ? "Biaya fisik" : "Build cost"}: ± ${rupiahShort(result.perM2, lang)}/m²`,
    `${id ? "Durasi" : "Duration"}: ${weeksLabel(result.weeks, lang)} (${monthsLabel(result.weeks, lang)})`,
  ];
  if (brief.budget) {
    const fits = brief.budget >= result.low;
    lines.push(
      fits
        ? id
          ? `Anggaran ${rupiahShort(brief.budget, lang)} cukup untuk rentang ini.`
          : `A budget of ${rupiahShort(brief.budget, lang)} covers this range.`
        : id
          ? `Anggaran ${rupiahShort(brief.budget, lang)} masih di bawah rentang ini.`
          : `A budget of ${rupiahShort(brief.budget, lang)} falls short of this range.`,
    );
  }
  return {
    title: `${kindInfo[input.kind].name[lang]} ${number(input.area, lang)} m²${floors}`,
    headline: `${rupiahShort(result.low, lang)} – ${rupiahShort(result.high, lang)}`,
    lines,
    action: { type: "estimate", input },
  };
}

/** Luas yang terjangkau untuk tiap kelas spesifikasi, sebagai baris teks. */
export function budgetLines(budget: number, kind: Kind, floors: number, region: RegionId, lang: Lang): string[] {
  const fit = areaForBudget(budget, kind, floors, region);
  return grades.map((grade) => {
    const area = fit[grade];
    const name = gradeInfo[grade].name[lang];
    if (!area) return `${name}: ${lang === "id" ? "belum cukup untuk luas minimum" : "below the minimum size"}`;
    return `${name}: ${lang === "id" ? "sampai" : "up to"} ± ${number(area, lang)} m²`;
  });
}

export function trackCard(project: Tracked, lang: Lang): Card {
  const id = lang === "id";
  const view = snapshot(project);
  const health = {
    ahead: id ? "lebih cepat dari rencana" : "ahead of plan",
    "on-track": id ? "sesuai rencana" : "on plan",
    watch: id ? "di belakang rencana, rencana percepatan berjalan" : "behind plan, recovery plan in place",
  }[view.health];
  const next = view.milestones.find((item) => item.state === "now");
  const due = view.payments.find((item) => item.state === "due");
  const lines = [
    `${id ? "Minggu" : "Week"} ${view.week}/${project.weeks} · ${id ? "rencana" : "plan"} ${number(view.plan, lang, 1)}%`,
    `${id ? "Status" : "Status"}: ${health} (${view.gap > 0 ? "+" : ""}${number(view.gap, lang, 1)} ${id ? "poin" : "pts"})`,
  ];
  if (next) lines.push(`${id ? "Tonggak berikutnya" : "Next milestone"}: ${next.name[lang]} (${id ? "minggu" : "week"} ${next.week})`);
  if (due) lines.push(`${id ? "Termin berikutnya" : "Next payment"}: ${due.name[lang]} · ${rupiahShort(due.amount, lang)}`);
  return {
    title: `${project.code} · ${project.name}`,
    headline: `${number(view.real, lang, 1)}% ${id ? "progres fisik" : "physical progress"}`,
    lines,
    meter: view.real,
    action: { type: "track", code: project.code },
  };
}

/** Semua nominal yang muncul di sebuah kartu, untuk memeriksa jawaban model. */
export const cardText = (card: Card) => [card.title, card.headline, ...card.lines].join(" ");

export const addonNames = (lang: Lang) => addons.map((addon) => addon.name[lang]).join(", ");

/** Tarif satu pekerjaan tambahan dalam kalimat, dibaca dari rumus yang sama dengan kalkulator. */
function addonRate(id: AddonId, lang: Lang, kind: Kind = "rumah"): string {
  const fixed = addonCost(id, kind, 0, 0);
  const perM2 = addonCost(id, kind, 1, 0) - fixed;
  const share = addonCost(id, kind, 0, 100) - fixed;
  if (share) return lang === "id" ? `${share}% dari biaya fisik` : `${share}% of the build cost`;
  return perM2 ? `${rupiahShort(fixed, lang)} + ${rupiah(perM2, lang)}/m²` : rupiahShort(fixed, lang);
}

/** Daftar harga pekerjaan tambahan, satu baris per pekerjaan. */
export function addonLines(lang: Lang, only?: readonly AddonId[]): string[] {
  return addons
    .filter((addon) => !only?.length || only.includes(addon.id))
    .map((addon) => {
      const office = addon.id === "izin" ? ` (${lang === "id" ? "kantor dan gudang" : "offices and warehouses"}: ${addonRate("izin", lang, "kantor")})` : "";
      const note = addon.id === "desain" || addon.id === "smart" ? "" : ` ${addon.note[lang]}.`;
      return `• ${addon.name[lang]}: ${addonRate(addon.id, lang)}${office}.${note}`;
    });
}
