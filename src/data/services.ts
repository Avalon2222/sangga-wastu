import type { Text } from "../lib/types.ts";
import type { Kind } from "../lib/estimate.ts";

export type Service = {
  id: string;
  /** Jenis pekerjaan di kalkulator estimasi yang paling dekat dengan layanan ini. */
  kind: Kind | null;
  name: Text;
  line: Text;
  body: Text;
  includes: Text[];
  facts: { label: Text; value: Text }[];
};

export const services: Service[] = [
  {
    id: "rumah",
    kind: "rumah",
    name: { id: "Rumah tinggal", en: "Private homes" },
    line: { id: "Bangun baru dari pondasi sampai kunci", en: "New builds from foundations to keys" },
    body: {
      id: "Rumah satu sampai empat lantai dengan kontrak harga tetap. Desain, struktur, dan interior ditangani satu tim sehingga tidak ada pekerjaan yang saling menunggu.",
      en: "Homes of one to four storeys on a fixed-price contract. Design, structure and interiors sit with one team, so no trade waits on another.",
    },
    includes: [
      { id: "Gambar kerja lengkap dan RAB terperinci", en: "Full working drawings and an itemised bill of quantities" },
      { id: "Uji tanah dan perhitungan struktur", en: "Soil test and structural calculations" },
      { id: "Laporan progres mingguan disertai foto", en: "Weekly progress reports with photos" },
      { id: "Garansi struktur 10 tahun", en: "10-year structural warranty" },
    ],
    facts: [
      { label: { id: "Mulai dari", en: "From" }, value: { id: "Rp5,2 juta/m²", en: "Rp5.2 million/m²" } },
      { label: { id: "Durasi umum", en: "Typical duration" }, value: { id: "6–10 bulan", en: "6–10 months" } },
    ],
  },
  {
    id: "renovasi",
    kind: "renovasi",
    name: { id: "Renovasi & perluasan", en: "Renovation & extensions" },
    line: { id: "Rumah lama jadi layak huni lagi", en: "Bringing older homes back to life" },
    body: {
      id: "Tambah lantai, ubah denah, atau perbaikan menyeluruh. Struktur lama diperiksa lebih dulu, lalu pekerjaan dibagi per zona supaya penghuni tetap bisa tinggal di rumah.",
      en: "Extra floors, new layouts or full refurbishment. The existing structure is assessed first, then work is phased by zone so the family can stay in the house.",
    },
    includes: [
      { id: "Audit struktur bangunan lama", en: "Structural audit of the existing building" },
      { id: "Pekerjaan bertahap per zona", en: "Work phased zone by zone" },
      { id: "Proteksi debu dan jam kerja yang disepakati", en: "Dust protection and agreed working hours" },
      { id: "Garansi kebocoran 2 tahun", en: "2-year leak warranty" },
    ],
    facts: [
      { label: { id: "Mulai dari", en: "From" }, value: { id: "Rp3,2 juta/m²", en: "Rp3.2 million/m²" } },
      { label: { id: "Durasi umum", en: "Typical duration" }, value: { id: "2–5 bulan", en: "2–5 months" } },
    ],
  },
  {
    id: "komersial",
    kind: "kantor",
    name: { id: "Kantor & komersial", en: "Offices & commercial" },
    line: { id: "Ruko, kantor, sampai gedung 12 lantai", en: "Shophouses, offices and buildings up to 12 storeys" },
    body: {
      id: "Gedung kantor, ruko, klinik, dan hotel butik. Jadwal disusun dengan metode jalur kritis, dan tiap pengecoran disertai uji mutu beton dari laboratorium independen.",
      en: "Office buildings, shophouses, clinics and boutique hotels. Schedules follow the critical path method, and every pour comes with concrete tests from an independent lab.",
    },
    includes: [
      { id: "Manajemen K3 dan petugas keselamatan di lokasi", en: "Site safety management with a dedicated officer" },
      { id: "Koordinasi MEP, lift, dan proteksi kebakaran", en: "Coordination of MEP, lifts and fire protection" },
      { id: "Kurva S dan laporan biaya bulanan", en: "S-curve and monthly cost reports" },
      { id: "Pendampingan SLF sampai terbit", en: "Support through to the occupancy certificate (SLF)" },
    ],
    facts: [
      { label: { id: "Mulai dari", en: "From" }, value: { id: "Rp4,8 juta/m²", en: "Rp4.8 million/m²" } },
      { label: { id: "Durasi umum", en: "Typical duration" }, value: { id: "8–16 bulan", en: "8–16 months" } },
    ],
  },
  {
    id: "interior",
    kind: "interior",
    name: { id: "Interior fit-out", en: "Interior fit-out" },
    line: { id: "Workshop furnitur milik sendiri", en: "Joinery from our own workshop" },
    body: {
      id: "Interior rumah, kantor, restoran, dan retail. Furnitur built-in dibuat di workshop kami di Cikarang, jadi mutu dan jadwalnya tidak bergantung pada pihak ketiga.",
      en: "Interiors for homes, offices, restaurants and retail. Built-in joinery is made in our Cikarang workshop, so quality and timing do not depend on third parties.",
    },
    includes: [
      { id: "Gambar 3D dan contoh material sebelum produksi", en: "3D views and material samples before production" },
      { id: "Furnitur built-in dan loose furniture", en: "Built-in and loose furniture" },
      { id: "Pencahayaan, AC, dan instalasi listrik", en: "Lighting, air conditioning and electrical works" },
      { id: "Pemasangan di luar jam operasional", en: "Installation outside trading hours" },
    ],
    facts: [
      { label: { id: "Mulai dari", en: "From" }, value: { id: "Rp2,8 juta/m²", en: "Rp2.8 million/m²" } },
      { label: { id: "Durasi umum", en: "Typical duration" }, value: { id: "5–12 minggu", en: "5–12 weeks" } },
    ],
  },
  {
    id: "industri",
    kind: "gudang",
    name: { id: "Gudang & industri", en: "Warehouses & industrial" },
    line: { id: "Rangka baja bentang lebar", en: "Wide-span steel frames" },
    body: {
      id: "Gudang logistik, pabrik ringan, dan workshop. Rangka baja difabrikasi di luar lokasi sehingga pemasangan di lapangan berjalan cepat dan rapi.",
      en: "Logistics warehouses, light manufacturing and workshops. Steel is fabricated off site, which keeps erection fast and tidy.",
    },
    includes: [
      { id: "Lantai beton floor hardener rata laser", en: "Laser-levelled concrete floors with hardener" },
      { id: "Rangka baja bentang sampai 40 m", en: "Steel frames spanning up to 40 m" },
      { id: "Dock leveller, hidran, dan panel listrik", en: "Dock levellers, hydrants and power panels" },
      { id: "Pengurusan izin kawasan industri", en: "Industrial estate permits" },
    ],
    facts: [
      { label: { id: "Mulai dari", en: "From" }, value: { id: "Rp3,4 juta/m²", en: "Rp3.4 million/m²" } },
      { label: { id: "Durasi umum", en: "Typical duration" }, value: { id: "4–7 bulan", en: "4–7 months" } },
    ],
  },
  {
    id: "izin",
    kind: null,
    name: { id: "Perizinan & manajemen konstruksi", en: "Permits & construction management" },
    line: { id: "PBG, SLF, dan pengawasan independen", en: "PBG, SLF and independent supervision" },
    body: {
      id: "Sudah punya kontraktor sendiri? Kami bisa mengurus PBG dan SLF, atau menjadi pengawas yang mewakili pemilik: memeriksa mutu, volume, dan tagihan.",
      en: "Already have a builder? We can handle the PBG and SLF permits, or act as the owner's representative: checking quality, quantities and invoices.",
    },
    includes: [
      { id: "Gambar dan dokumen teknis untuk PBG", en: "Drawings and technical documents for the PBG" },
      { id: "Pemeriksaan kelaikan fungsi untuk SLF", en: "Fitness-for-use inspection for the SLF" },
      { id: "Pengawasan mutu dan volume pekerjaan", en: "Quality and quantity supervision" },
      { id: "Verifikasi tagihan kontraktor", en: "Verification of contractor invoices" },
    ],
    facts: [
      { label: { id: "Biaya", en: "Fee" }, value: { id: "Mulai Rp28 juta", en: "From Rp28 million" } },
      { label: { id: "PBG terbit", en: "PBG issued in" }, value: { id: "6–10 minggu", en: "6–10 weeks" } },
    ],
  },
];
