import type { Text } from "./types.ts";

/**
 * Mesin estimasi biaya. Semua angka di sini adalah angka contoh untuk keperluan demo:
 * masuk akal sebagai gambaran, tetapi bukan penawaran.
 */

export const kinds = ["rumah", "ruko", "kantor", "gudang", "renovasi", "interior"] as const;
export type Kind = (typeof kinds)[number];
export const grades = ["standar", "menengah", "premium"] as const;
export type Grade = (typeof grades)[number];

export const kindInfo: Record<Kind, { name: Text; hint: Text; maxFloors: number; minArea: number; maxArea: number; base: Record<Grade, number> }> = {
  rumah: {
    name: { id: "Rumah tinggal", en: "House" },
    hint: { id: "Bangun baru dari pondasi", en: "New build from the foundations" },
    maxFloors: 4,
    minArea: 36,
    maxArea: 2000,
    base: { standar: 5_200_000, menengah: 7_200_000, premium: 10_500_000 },
  },
  ruko: {
    name: { id: "Ruko & retail", en: "Shophouse & retail" },
    hint: { id: "Ruko, kafe, klinik, showroom", en: "Shophouses, cafés, clinics, showrooms" },
    maxFloors: 5,
    minArea: 60,
    maxArea: 3000,
    base: { standar: 4_800_000, menengah: 6_200_000, premium: 8_400_000 },
  },
  kantor: {
    name: { id: "Kantor & gedung", en: "Office & mid-rise" },
    hint: { id: "Gedung bertingkat sampai 12 lantai", en: "Buildings up to 12 storeys" },
    maxFloors: 12,
    minArea: 300,
    maxArea: 20000,
    base: { standar: 7_500_000, menengah: 9_800_000, premium: 13_500_000 },
  },
  gudang: {
    name: { id: "Gudang & pabrik", en: "Warehouse & plant" },
    hint: { id: "Rangka baja bentang lebar", en: "Wide-span steel frames" },
    maxFloors: 1,
    minArea: 200,
    maxArea: 20000,
    base: { standar: 3_400_000, menengah: 4_300_000, premium: 5_600_000 },
  },
  renovasi: {
    name: { id: "Renovasi", en: "Renovation" },
    hint: { id: "Dihitung dari luas yang dikerjakan", en: "Priced on the area being worked on" },
    maxFloors: 3,
    minArea: 20,
    maxArea: 2000,
    base: { standar: 3_200_000, menengah: 4_600_000, premium: 6_800_000 },
  },
  interior: {
    name: { id: "Interior fit-out", en: "Interior fit-out" },
    hint: { id: "Rumah, kantor, F&B, retail", en: "Homes, offices, F&B, retail" },
    maxFloors: 1,
    minArea: 20,
    maxArea: 5000,
    base: { standar: 2_800_000, menengah: 4_500_000, premium: 7_500_000 },
  },
};

export const gradeInfo: Record<Grade, { name: Text; note: Text }> = {
  standar: {
    name: { id: "Standar", en: "Standard" },
    note: { id: "Material lokal bermutu, lantai keramik, kusen aluminium", en: "Quality local materials, ceramic floors, aluminium frames" },
  },
  menengah: {
    name: { id: "Menengah", en: "Mid-range" },
    note: { id: "Granit 60×60, sanitair kelas menengah, plafon berdetail", en: "60×60 granite tiles, mid-range sanitaryware, detailed ceilings" },
  },
  premium: {
    name: { id: "Premium", en: "Premium" },
    note: { id: "Batu alam, kayu solid, sanitair impor, pencahayaan dirancang khusus", en: "Natural stone, solid timber, imported sanitaryware, designed lighting" },
  },
};

export const regions = [
  { id: "jabodetabek", name: { id: "Jabodetabek", en: "Greater Jakarta" }, index: 1 },
  { id: "bandung", name: { id: "Bandung Raya", en: "Greater Bandung" }, index: 0.94 },
  { id: "jateng", name: { id: "Semarang, Yogyakarta, Solo", en: "Semarang, Yogyakarta, Solo" }, index: 0.88 },
  { id: "surabaya", name: { id: "Surabaya Raya", en: "Greater Surabaya" }, index: 0.97 },
  { id: "bali", name: { id: "Bali", en: "Bali" }, index: 1.08 },
  { id: "luar-jawa", name: { id: "Kota besar luar Jawa", en: "Major cities outside Java" }, index: 1.12 },
] as const satisfies readonly { id: string; name: Text; index: number }[];
export type RegionId = (typeof regions)[number]["id"];
export const regionIds = regions.map((region) => region.id) as RegionId[];

export const addons = [
  { id: "desain", name: { id: "Desain arsitektur & interior", en: "Architecture & interior design" }, note: { id: "5% dari biaya fisik", en: "5% of the build cost" }, for: kinds },
  { id: "izin", name: { id: "Pengurusan PBG & SLF", en: "PBG & SLF permits" }, note: { id: "Gambar, dokumen, pendampingan", en: "Drawings, documents, support" }, for: ["rumah", "ruko", "kantor", "gudang", "renovasi"] },
  { id: "kolam", name: { id: "Kolam renang 3 × 7 m", en: "Swimming pool, 3 × 7 m" }, note: { id: "Termasuk pompa dan filter", en: "Pump and filter included" }, for: ["rumah"] },
  { id: "surya", name: { id: "Panel surya atap 5 kWp", en: "5 kWp rooftop solar" }, note: { id: "On-grid, termasuk inverter", en: "On-grid, inverter included" }, for: ["rumah", "ruko", "kantor", "gudang"] },
  { id: "smart", name: { id: "Smart home & CCTV", en: "Smart home & CCTV" }, note: { id: "Dihitung per m²", en: "Priced per m²" }, for: ["rumah", "ruko", "kantor", "interior", "renovasi"] },
  { id: "lanskap", name: { id: "Lanskap & taman", en: "Landscape & garden" }, note: { id: "Taman, carport, pagar depan", en: "Garden, carport, front fence" }, for: ["rumah", "ruko", "kantor"] },
] as const satisfies readonly { id: string; name: Text; note: Text; for: readonly Kind[] }[];
export type AddonId = (typeof addons)[number]["id"];
export const addonIds = addons.map((addon) => addon.id) as AddonId[];

/** Biaya satu pekerjaan tambahan: sebagian tetap, sebagian mengikuti luas atau biaya fisik. */
export function addonCost(id: AddonId, kind: Kind, area: number, build: number): number {
  switch (id) {
    case "desain":
      return build * 0.05;
    case "izin":
      return kind === "kantor" || kind === "gudang" ? 65_000_000 + area * 9_000 : 28_000_000 + area * 22_000;
    case "kolam":
      return 185_000_000;
    case "surya":
      return 78_000_000;
    case "smart":
      return 24_000_000 + area * 180_000;
    case "lanskap":
      return 35_000_000 + area * 120_000;
  }
}

/** Porsi pekerjaan terhadap biaya fisik. Jumlah tiap baris harus 100. */
const shares: Record<Kind, [string, Text, number][]> = {
  rumah: [
    ["persiapan", { id: "Persiapan & pondasi", en: "Site works & foundations" }, 12],
    ["struktur", { id: "Struktur", en: "Structure" }, 27],
    ["arsitektur", { id: "Dinding, atap, kusen", en: "Walls, roof, frames" }, 24],
    ["mep", { id: "Listrik & plambing", en: "Electrical & plumbing" }, 13],
    ["finishing", { id: "Finishing", en: "Finishes" }, 24],
  ],
  ruko: [
    ["persiapan", { id: "Persiapan & pondasi", en: "Site works & foundations" }, 13],
    ["struktur", { id: "Struktur", en: "Structure" }, 31],
    ["arsitektur", { id: "Dinding, atap, fasad", en: "Walls, roof, facade" }, 23],
    ["mep", { id: "Listrik & plambing", en: "Electrical & plumbing" }, 14],
    ["finishing", { id: "Finishing", en: "Finishes" }, 19],
  ],
  kantor: [
    ["persiapan", { id: "Persiapan & pondasi", en: "Site works & foundations" }, 14],
    ["struktur", { id: "Struktur", en: "Structure" }, 30],
    ["arsitektur", { id: "Fasad & arsitektur", en: "Facade & architecture" }, 21],
    ["mep", { id: "MEP, lift, proteksi kebakaran", en: "MEP, lifts, fire protection" }, 22],
    ["finishing", { id: "Finishing", en: "Finishes" }, 13],
  ],
  gudang: [
    ["persiapan", { id: "Persiapan & pondasi", en: "Site works & foundations" }, 16],
    ["struktur", { id: "Rangka baja", en: "Steel frame" }, 38],
    ["arsitektur", { id: "Atap & dinding", en: "Roof & cladding" }, 22],
    ["mep", { id: "Listrik & utilitas", en: "Power & utilities" }, 12],
    ["finishing", { id: "Lantai & finishing", en: "Floor & finishes" }, 12],
  ],
  renovasi: [
    ["persiapan", { id: "Bongkaran & persiapan", en: "Demolition & prep" }, 11],
    ["struktur", { id: "Perkuatan struktur", en: "Structural strengthening" }, 17],
    ["arsitektur", { id: "Dinding, atap, kusen", en: "Walls, roof, frames" }, 25],
    ["mep", { id: "Listrik & plambing", en: "Electrical & plumbing" }, 16],
    ["finishing", { id: "Finishing", en: "Finishes" }, 31],
  ],
  interior: [
    ["persiapan", { id: "Persiapan & proteksi", en: "Prep & protection" }, 5],
    ["struktur", { id: "Partisi & plafon", en: "Partitions & ceilings" }, 20],
    ["arsitektur", { id: "Furnitur built-in", en: "Built-in joinery" }, 34],
    ["mep", { id: "Listrik, lampu, AC", en: "Power, lighting, AC" }, 19],
    ["finishing", { id: "Lantai & finishing", en: "Flooring & finishes" }, 22],
  ],
};

/** Termin pembayaran, sama untuk semua jenis pekerjaan. */
export const terms: { name: Text; when: Text; share: number }[] = [
  { name: { id: "Uang muka", en: "Down payment" }, when: { id: "Saat kontrak ditandatangani", en: "On signing the contract" }, share: 20 },
  { name: { id: "Termin 2", en: "Stage 2" }, when: { id: "Progres fisik 30%", en: "At 30% physical progress" }, share: 30 },
  { name: { id: "Termin 3", en: "Stage 3" }, when: { id: "Progres fisik 65%", en: "At 65% physical progress" }, share: 25 },
  { name: { id: "Termin 4", en: "Stage 4" }, when: { id: "Serah terima pertama", en: "At first handover" }, share: 20 },
  { name: { id: "Retensi", en: "Retention" }, when: { id: "Setelah masa pemeliharaan 6 bulan", en: "After the 6-month maintenance period" }, share: 5 },
];

export type EstimateInput = { kind: Kind; area: number; floors: number; grade: Grade; region: RegionId; addons: AddonId[] };

export type Estimate = {
  input: EstimateInput;
  /** Biaya fisik sebelum pekerjaan tambahan. */
  build: number;
  total: number;
  low: number;
  high: number;
  perM2: number;
  weeks: number;
  breakdown: { id: string; name: Text; share: number; amount: number }[];
  addons: { id: AddonId; name: Text; amount: number }[];
  terms: { name: Text; when: Text; share: number; amount: number }[];
};

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const roundTo = (value: number, step: number) => Math.round(value / step) * step;

/** Rapikan masukan supaya selalu berada di rentang yang didukung. */
export function normalize(input: Partial<EstimateInput>): EstimateInput {
  const kind = kinds.includes(input.kind as Kind) ? (input.kind as Kind) : "rumah";
  const info = kindInfo[kind];
  const area = clamp(Math.round(Number(input.area) || 0) || 150, info.minArea, info.maxArea);
  const floors = clamp(Math.round(Number(input.floors) || 0) || 1, 1, info.maxFloors);
  const grade = grades.includes(input.grade as Grade) ? (input.grade as Grade) : "menengah";
  const region = regionIds.includes(input.region as RegionId) ? (input.region as RegionId) : "jabodetabek";
  const allowed = addons.filter((addon) => (addon.for as readonly Kind[]).includes(kind)).map((addon) => addon.id);
  const picked = Array.isArray(input.addons) ? allowed.filter((id) => (input.addons as string[]).includes(id)) : [];
  return { kind, area, floors, grade, region, addons: picked };
}

/** Pengali biaya per m² karena jumlah lantai: struktur makin berat, alat angkat makin banyak. */
export function floorFactor(kind: Kind, floors: number): number {
  if (kind === "gudang" || kind === "interior") return 1;
  if (kind === "kantor") return 1 + Math.max(0, floors - 2) * 0.022;
  return 1 + Math.max(0, floors - 1) * 0.04;
}

/** Proyek kecil lebih mahal per m², proyek besar sedikit lebih hemat. */
export function scaleFactor(area: number): number {
  return clamp(1.07 - 0.045 * Math.log10(area / 40), 0.93, 1.07);
}

export function durationWeeks(kind: Kind, area: number, floors: number): number {
  const weeks =
    kind === "rumah"
      ? 16 + area * 0.045 + (floors - 1) * 3
      : kind === "ruko"
        ? 14 + area * 0.035 + (floors - 1) * 2.5
        : kind === "kantor"
          ? 20 + area * 0.002 + floors * 1.8
          : kind === "gudang"
            ? 12 + area * 0.0035
            : kind === "renovasi"
              ? 6 + area * 0.045 + (floors - 1) * 1.5
              : 5 + area * 0.022;
  return clamp(Math.round(weeks), 4, 96);
}

export function estimate(raw: Partial<EstimateInput>): Estimate {
  const input = normalize(raw);
  const info = kindInfo[input.kind];
  const region = regions.find((item) => item.id === input.region)!;
  const rate = info.base[input.grade] * region.index * floorFactor(input.kind, input.floors) * scaleFactor(input.area);
  const build = roundTo(rate * input.area, 1_000_000);
  const extras = input.addons.map((id) => {
    const addon = addons.find((item) => item.id === id)!;
    return { id, name: addon.name, amount: roundTo(addonCost(id, input.kind, input.area, build), 500_000) };
  });
  const total = build + extras.reduce((sum, item) => sum + item.amount, 0);
  const breakdown = shares[input.kind].map(([id, name, share]) => ({ id, name, share, amount: roundTo((build * share) / 100, 100_000) }));
  return {
    input,
    build,
    total,
    low: roundTo(total * 0.94, 5_000_000),
    high: roundTo(total * 1.08, 5_000_000),
    perM2: roundTo(build / input.area, 10_000),
    weeks: durationWeeks(input.kind, input.area, input.floors),
    breakdown,
    addons: extras,
    terms: terms.map((term) => ({ ...term, amount: roundTo((total * term.share) / 100, 100_000) })),
  };
}

/** Luas terbesar yang masih masuk anggaran, untuk tiap kelas spesifikasi. */
export function areaForBudget(budget: number, kind: Kind, floors: number, region: RegionId): Record<Grade, number> {
  const result = {} as Record<Grade, number>;
  const info = kindInfo[kind];
  for (const grade of grades) {
    let low = 0;
    let high = info.maxArea;
    // Biaya naik terus terhadap luas, jadi cukup dicari dengan membagi dua.
    for (let step = 0; step < 24; step++) {
      const mid = (low + high) / 2;
      const cost = info.base[grade] * regions.find((item) => item.id === region)!.index * floorFactor(kind, floors) * scaleFactor(Math.max(mid, 1)) * mid;
      if (cost <= budget) low = mid;
      else high = mid;
    }
    const area = Math.floor(low);
    result[grade] = area >= info.minArea ? area : 0;
  }
  return result;
}

/** Parameter URL untuk membuka kalkulator dengan isian tertentu. */
export function toQuery(input: EstimateInput): string {
  const query = new URLSearchParams({ jenis: input.kind, luas: String(input.area), lantai: String(input.floors), spek: input.grade, wilayah: input.region });
  if (input.addons.length) query.set("tambahan", input.addons.join(","));
  return query.toString();
}

export function fromQuery(query: URLSearchParams): Partial<EstimateInput> | null {
  if (!query.has("jenis") && !query.has("luas")) return null;
  return {
    kind: (query.get("jenis") ?? undefined) as Kind | undefined,
    area: Number(query.get("luas")) || undefined,
    floors: Number(query.get("lantai")) || undefined,
    grade: (query.get("spek") ?? undefined) as Grade | undefined,
    region: (query.get("wilayah") ?? undefined) as RegionId | undefined,
    addons: (query.get("tambahan") ?? "").split(",").filter(Boolean) as AddonId[],
  };
}
