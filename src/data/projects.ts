import type { Text } from "../lib/types.ts";

export const projectTypes = ["rumah", "komersial", "renovasi", "interior", "industri"] as const;
export type ProjectType = (typeof projectTypes)[number];

export const typeNames: Record<ProjectType, Text> = {
  rumah: { id: "Rumah", en: "Homes" },
  komersial: { id: "Komersial", en: "Commercial" },
  renovasi: { id: "Renovasi", en: "Renovation" },
  interior: { id: "Interior", en: "Interiors" },
  industri: { id: "Industri", en: "Industrial" },
};

export type Project = {
  id: string;
  name: string;
  type: ProjectType;
  city: string;
  /** Luas bangunan dalam m². */
  area: number;
  floors: number;
  weeks: number;
  year: number;
  status: "selesai" | "berjalan";
  client: Text;
  scope: Text;
  note: Text;
  /** Selisih hari terhadap jadwal kontrak. Negatif berarti lebih cepat. */
  schedule: number;
  image?: { src: string; alt: Text; position?: string };
  /** Kode pantau, kalau proyek ini masih berjalan dan punya dasbor contoh. */
  track?: string;
};

export const projects: Project[] = [
  {
    id: "rumah-cipete",
    name: "Rumah Selasar",
    type: "rumah",
    city: "Cipete, Jakarta Selatan",
    area: 420,
    floors: 2,
    weeks: 38,
    year: 2026,
    status: "berjalan",
    client: { id: "Keluarga R.", en: "The R. family" },
    scope: { id: "Desain, struktur, interior, lanskap", en: "Design, structure, interiors, landscape" },
    note: {
      id: "Rumah tropis dua lantai dengan beton ekspos, kisi kayu ulin, dan kolam refleksi. Inilah rumah yang tampil di bagian atas halaman.",
      en: "A two-storey tropical house in exposed concrete with ironwood screens and a reflecting pool. This is the house at the top of the page.",
    },
    schedule: -9,
    image: { src: "/media/hero-l-1440.webp", alt: { id: "Rumah tropis dua lantai saat senja", en: "Two-storey tropical house at dusk" }, position: "50% 46%" },
    track: "SW-2417",
  },
  {
    id: "menara-arunika",
    name: "Menara Arunika",
    type: "komersial",
    city: "TB Simatupang, Jakarta Selatan",
    area: 9600,
    floors: 12,
    weeks: 61,
    year: 2027,
    status: "berjalan",
    client: { id: "PT Arunika Daya Persada", en: "PT Arunika Daya Persada" },
    scope: { id: "Struktur, fasad, MEP, SLF", en: "Structure, facade, MEP, SLF" },
    note: {
      id: "Gedung kantor 12 lantai dengan fasad kaca berkisi terakota. Struktur selesai, pekerjaan fasad dan MEP sedang berjalan.",
      en: "A 12-storey office building with a glass facade and terracotta fins. The structure has topped out; facade and MEP works are under way.",
    },
    schedule: 12,
    image: { src: "/media/tower-l-1440.webp", alt: { id: "Gedung kantor 12 lantai saat senja", en: "Twelve-storey office building at dusk" }, position: "50% 40%" },
    track: "SW-2502",
  },
  {
    id: "renovasi-tebet",
    name: "Rumah Tebet",
    type: "renovasi",
    city: "Tebet, Jakarta Selatan",
    area: 185,
    floors: 2,
    weeks: 16,
    year: 2026,
    status: "berjalan",
    client: { id: "Keluarga S.", en: "The S. family" },
    scope: { id: "Tambah lantai, fasad baru, interior", en: "Added storey, new facade, interiors" },
    note: {
      id: "Rumah 1980-an di lahan 7 × 15 m ditambah satu lantai. Kolom lama diperkuat dengan jaket beton, dan keluarga tetap tinggal di rumah selama pekerjaan.",
      en: "A 1980s house on a 7 × 15 m plot gained a storey. Old columns were strengthened with concrete jackets, and the family stayed in throughout.",
    },
    schedule: 0,
    image: { src: "/media/reno-after-1600.webp", alt: { id: "Rumah dua lantai hasil renovasi di lahan sempit", en: "Renovated two-storey house on a narrow plot" }, position: "50% 55%" },
    track: "SW-2509",
  },
  {
    id: "apartemen-senopati",
    name: "Apartemen Senopati 21A",
    type: "interior",
    city: "Senopati, Jakarta Selatan",
    area: 142,
    floors: 1,
    weeks: 9,
    year: 2026,
    status: "selesai",
    client: { id: "Bapak D.", en: "Mr D." },
    scope: { id: "Interior, furnitur, pencahayaan", en: "Interiors, joinery, lighting" },
    note: {
      id: "Unit tiga kamar dengan panel kayu walnut, marmer, dan pencahayaan tersembunyi. Seluruh furnitur dibuat di workshop sendiri.",
      en: "A three-bedroom unit in walnut panelling and marble with concealed lighting. All joinery came from our own workshop.",
    },
    schedule: -4,
    image: { src: "/media/interior-1440.webp", alt: { id: "Ruang keluarga dengan panel kayu dan jendela besar", en: "Living room with timber panelling and large windows" }, position: "50% 60%" },
  },
  {
    id: "gudang-cikarang",
    name: "Gudang Logistik Lintas Nusa",
    type: "industri",
    city: "Cikarang, Bekasi",
    area: 6400,
    floors: 1,
    weeks: 26,
    year: 2025,
    status: "selesai",
    client: { id: "PT Lintas Nusa Kargo", en: "PT Lintas Nusa Kargo" },
    scope: { id: "Rangka baja, lantai, utilitas", en: "Steel frame, floor, utilities" },
    note: { id: "Bentang bebas 36 m, 12 dock leveller, lantai rata laser dengan beban 5 ton/m².", en: "A 36 m clear span, 12 dock levellers and a laser-levelled floor rated for 5 t/m²." },
    schedule: -6,
  },
  {
    id: "klinik-bintaro",
    name: "Klinik Gigi Saraswati",
    type: "komersial",
    city: "Bintaro, Tangerang Selatan",
    area: 380,
    floors: 3,
    weeks: 30,
    year: 2025,
    status: "selesai",
    client: { id: "drg. Saraswati", en: "Dr Saraswati" },
    scope: { id: "Desain, bangun, interior, izin", en: "Design, build, interiors, permits" },
    note: { id: "Klinik tiga lantai dengan ruang steril, instalasi gas medis, dan dinding berlapis timbal di ruang rontgen.", en: "A three-storey clinic with a sterile room, medical gas lines and lead-lined walls in the X-ray room." },
    schedule: 0,
  },
  {
    id: "rumah-dago",
    name: "Rumah Lereng Dago",
    type: "rumah",
    city: "Dago Atas, Bandung",
    area: 310,
    floors: 3,
    weeks: 36,
    year: 2025,
    status: "selesai",
    client: { id: "Keluarga W.", en: "The W. family" },
    scope: { id: "Desain, struktur, interior", en: "Design, structure, interiors" },
    note: { id: "Rumah di lereng dengan beda tinggi 6 m. Dinding penahan tanah dan pondasi sumuran dikerjakan sebelum musim hujan.", en: "A hillside house across a 6 m level change. Retaining walls and caisson foundations were finished before the rains." },
    schedule: 5,
  },
  {
    id: "kafe-kemang",
    name: "Kafe Teduh",
    type: "interior",
    city: "Kemang, Jakarta Selatan",
    area: 210,
    floors: 2,
    weeks: 8,
    year: 2025,
    status: "selesai",
    client: { id: "PT Teduh Rasa Nusantara", en: "PT Teduh Rasa Nusantara" },
    scope: { id: "Interior, dapur, fasad", en: "Interiors, kitchen, facade" },
    note: { id: "Fit-out kafe dua lantai. Pemasangan dikerjakan malam hari supaya tenant sekitar tidak terganggu.", en: "A two-storey café fit-out, installed at night so neighbouring tenants were not disturbed." },
    schedule: -2,
  },
  {
    id: "ruko-serpong",
    name: "Ruko Gading Serpong (4 unit)",
    type: "komersial",
    city: "Gading Serpong, Tangerang",
    area: 1280,
    floors: 3,
    weeks: 34,
    year: 2024,
    status: "selesai",
    client: { id: "Bapak H.", en: "Mr H." },
    scope: { id: "Struktur, arsitektur, MEP", en: "Structure, architecture, MEP" },
    note: { id: "Empat unit ruko tiga lantai dalam satu kontrak, dengan pondasi tiang pancang mini.", en: "Four three-storey shophouse units under one contract, on mini driven piles." },
    schedule: -3,
  },
  {
    id: "renovasi-menteng",
    name: "Rumah Pusaka Menteng",
    type: "renovasi",
    city: "Menteng, Jakarta Pusat",
    area: 460,
    floors: 2,
    weeks: 28,
    year: 2024,
    status: "selesai",
    client: { id: "Keluarga A.", en: "The A. family" },
    scope: { id: "Restorasi, struktur, interior", en: "Restoration, structure, interiors" },
    note: { id: "Rumah tahun 1930-an. Kusen jati dan tegel lama dipertahankan, sedangkan instalasi listrik dan plambing diganti seluruhnya.", en: "A 1930s house. Original teak frames and cement tiles were kept, while wiring and plumbing were replaced throughout." },
    schedule: 8,
  },
  {
    id: "pabrik-karawang",
    name: "Pabrik Komponen Sinar Baja",
    type: "industri",
    city: "Karawang, Jawa Barat",
    area: 3800,
    floors: 1,
    weeks: 24,
    year: 2024,
    status: "selesai",
    client: { id: "PT Sinar Baja Presisi", en: "PT Sinar Baja Presisi" },
    scope: { id: "Rangka baja, crane, utilitas", en: "Steel frame, crane, utilities" },
    note: { id: "Bangunan produksi dengan overhead crane 10 ton dan kantor mezanin.", en: "A production hall with a 10-tonne overhead crane and a mezzanine office." },
    schedule: 0,
  },
  {
    id: "vila-canggu",
    name: "Vila Pematang",
    type: "rumah",
    city: "Canggu, Bali",
    area: 280,
    floors: 2,
    weeks: 32,
    year: 2024,
    status: "selesai",
    client: { id: "Ibu M.", en: "Ms M." },
    scope: { id: "Desain, bangun, kolam, lanskap", en: "Design, build, pool, landscape" },
    note: { id: "Vila empat kamar di tepi sawah dengan atap sirap, kolam 4 × 12 m, dan panel surya 8 kWp.", en: "A four-bedroom villa by the rice fields with a shingle roof, a 4 × 12 m pool and 8 kWp of solar." },
    schedule: -5,
  },
];

/** Angka ringkas perusahaan. Angka contoh, selaras dengan cerita di halaman. */
export const stats = [
  { value: 186, suffix: "", label: { id: "Proyek selesai", en: "Projects completed" }, note: { id: "sejak 2011", en: "since 2011" } },
  { value: 412, suffix: " rb m²", suffixEn: "k m²", label: { id: "Luas terbangun", en: "Floor area built" }, note: { id: "rumah sampai gedung 12 lantai", en: "from homes to 12-storey buildings" } },
  { value: 92, suffix: "%", label: { id: "Serah terima tepat waktu", en: "Handed over on time" }, note: { id: "3 tahun terakhir", en: "over the last 3 years" } },
  { value: 10, suffix: " thn", suffixEn: " yrs", label: { id: "Garansi struktur", en: "Structural warranty" }, note: { id: "tertulis di kontrak", en: "written into the contract" } },
] as const;
